"""M4 slice 4: the episode lock records exactly which versions an episode uses."""
from __future__ import annotations

import json
import shutil
from pathlib import Path

import pytest
import yaml

from studio import library as lib
from studio.lock import LockError, resolve_lock, verify_lock

REPO = Path(__file__).resolve().parents[2]

PKG = {
    "schema_version": "1", "ref": "zz-fixture:character:hero@1", "identity_change": False,
    "summary": "A test hero.", "design": {"id": "hero"}, "media": [],
    "rights": {"source": "owned", "license": "owner", "commercial_use": True},
    "provenance": {"project_id": "test"},
}


@pytest.fixture
def studio(tmp_path: Path) -> Path:
    root = tmp_path / "studio"
    shutil.copytree(REPO / "studio" / "channels", root / "channels")
    shutil.copy(REPO / "studio" / "routes.yaml", root / "routes.yaml")
    shutil.copytree(REPO / "studio" / "events", root / "events")
    p = root / "channels/zz-fixture/library/character/hero/1/package.yaml"
    p.parent.mkdir(parents=True)
    p.write_text(yaml.safe_dump(PKG))
    return root


def _approve(studio: Path, ref=PKG["ref"], event="approved"):
    with open(studio / "events" / "zz-fixture.jsonl", "a") as f:
        f.write(json.dumps({"event": event, "subject": ref, "content_digest": lib.content_digest(PKG),
                            "at": "2026-12-03T00:00:00Z", "by": "owner", "statement": "t"}) + "\n")


def test_resolve_pins_exact_digest(studio, tmp_path):
    _approve(studio)
    lock = resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    assert lock["pins"] == [{"ref": PKG["ref"], "content_digest": lib.content_digest(PKG)}]
    assert lock["revision"] == 1 and lock["channel_id"] == "zz-fixture"
    assert (tmp_path / "proj" / "studio" / "episode.lock.json").exists()
    assert verify_lock(studio, tmp_path / "proj") == []


def test_cannot_pin_a_candidate(studio, tmp_path):
    with pytest.raises(LockError, match="candidate"):
        resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)


def test_cannot_pin_another_channel(studio, tmp_path):
    with pytest.raises(LockError, match="another channel"):
        resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", ["goodseed:character:x@1"], allow_dirty=True)


def test_unknown_format_fails(studio, tmp_path):
    _approve(studio)
    with pytest.raises(LockError, match="format"):
        resolve_lock(studio, tmp_path / "proj", "zz-fixture", "long", [PKG["ref"]], allow_dirty=True)


def test_deprecation_keeps_old_lock_valid(studio, tmp_path):
    _approve(studio)
    resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    _approve(studio, event="deprecated")
    assert verify_lock(studio, tmp_path / "proj") == []
    with pytest.raises(LockError, match="deprecated"):
        resolve_lock(studio, tmp_path / "proj2", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)


def test_revocation_blocks_old_lock(studio, tmp_path):
    _approve(studio)
    resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    _approve(studio, event="revoked")
    assert any("revoked" in e for e in verify_lock(studio, tmp_path / "proj"))


def test_changed_package_breaks_lock(studio, tmp_path):
    _approve(studio)
    resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    p = studio / "channels/zz-fixture/library/character/hero/1/package.yaml"
    p.write_text(yaml.safe_dump(dict(PKG, summary="edited")))
    assert any("changed" in e for e in verify_lock(studio, tmp_path / "proj"))


def test_second_resolve_archives_previous_revision(studio, tmp_path):
    _approve(studio)
    resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    lock2 = resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True,
                         reason="re-pin for test")
    assert lock2["revision"] == 2 and lock2["previous_lock_digest"].startswith("sha256:")
    assert (tmp_path / "proj" / "studio" / "locks" / "r1.json").exists()


def test_later_revision_needs_a_reason(studio, tmp_path):
    _approve(studio)
    resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    with pytest.raises(LockError, match="reason"):
        resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)


def test_lock_respects_another_sessions_lease(studio, tmp_path):
    from lib.project_lock import ProjectBusy, acquire_stage_lease

    _approve(studio)
    acquire_stage_lease(tmp_path, "proj", "proposal", session_id="A")
    with pytest.raises(ProjectBusy):
        resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)


def test_pending_rights_block_release_but_not_lock(studio, tmp_path):
    """A package can be approved as a creative baseline while its commercial
    rights are still being checked. The episode may use it, but release
    must fail until the rights are cleared (fails closed)."""
    from studio.lock import release_blockers

    pkg = dict(PKG, rights=dict(PKG["rights"], commercial_clearance="pending",
                                clearance_needed=["owner statement on the style pack"]))
    p = studio / "channels/zz-fixture/library/character/hero/1/package.yaml"
    p.write_text(yaml.safe_dump(pkg))
    with open(studio / "events" / "zz-fixture.jsonl", "a") as f:
        f.write(json.dumps({"event": "approved", "subject": PKG["ref"], "content_digest": lib.content_digest(pkg),
                            "at": "2026-12-03T00:00:00Z", "by": "owner", "statement": "t"}) + "\n")
    resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    assert verify_lock(studio, tmp_path / "proj") == []
    blockers = release_blockers(studio, tmp_path / "proj")
    assert len(blockers) == 1 and "owner statement" in blockers[0]


def test_missing_clearance_counts_as_pending(studio, tmp_path):
    from studio.lock import release_blockers

    _approve(studio)  # PKG has no commercial_clearance field
    resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    assert release_blockers(studio, tmp_path / "proj") != []


def test_lock_records_pipeline_and_its_fingerprint(studio, tmp_path):
    _approve(studio)
    lock = resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    assert lock["workflow"]["pipeline"] == "animation"
    assert lock["workflow"]["manifest_digest"].startswith("sha256:")


def test_lock_matches_its_schema(studio, tmp_path):
    import jsonschema

    _approve(studio)
    lock = resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    schema = json.loads((REPO / "studio/schemas/episode_lock.schema.json").read_text())
    jsonschema.Draft202012Validator(schema).validate(lock)


def test_dirty_repo_is_refused_unless_allowed(studio, tmp_path, monkeypatch):
    import studio.lock as lk

    _approve(studio)
    monkeypatch.setattr(lk, "_repo_dirty", lambda: True)
    with pytest.raises(LockError, match="uncommitted"):
        resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]])
    lock = resolve_lock(studio, tmp_path / "proj", "zz-fixture", "short", [PKG["ref"]], allow_dirty=True)
    assert lock["repo"]["dirty"] is True
