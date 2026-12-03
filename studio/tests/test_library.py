"""M4 slice 3: library packages, their content fingerprint, and owner events."""
from __future__ import annotations

import json
import shutil
from pathlib import Path

import pytest
import yaml

from studio import library as lib
from studio.validate import validate_studio

REPO = Path(__file__).resolve().parents[2]


@pytest.fixture
def studio(tmp_path: Path) -> Path:
    root = tmp_path / "studio"
    shutil.copytree(REPO / "studio" / "channels", root / "channels")
    shutil.copy(REPO / "studio" / "routes.yaml", root / "routes.yaml")
    shutil.copytree(REPO / "studio" / "events", root / "events")
    return root


PKG = {
    "schema_version": "1",
    "ref": "zz-fixture:character:hero@1",
    "identity_change": False,
    "summary": "A test hero.",
    "design": {"id": "hero", "display_name": "Hero", "palette": ["#ffcc00"]},
    "media": [],
    "rights": {"source": "owned", "license": "owner", "commercial_use": True},
    "provenance": {"project_id": "test"},
}


def _write_pkg(studio: Path, data: dict) -> Path:
    channel, kind, rest = data["ref"].split(":")
    name, ver = rest.split("@")
    p = studio / "channels" / channel / "library" / kind / name / ver / "package.yaml"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(yaml.safe_dump(data))
    return p


def _event(studio: Path, channel: str, **e):
    with open(studio / "events" / f"{channel}.jsonl", "a") as f:
        f.write(json.dumps({"at": "2026-12-03T00:00:00Z", "by": "owner", "statement": "t", **e}) + "\n")


def test_valid_package_passes(studio):
    _write_pkg(studio, PKG)
    assert validate_studio(studio) == []


def test_ref_must_match_folder(studio):
    p = _write_pkg(studio, PKG)
    data = dict(PKG, ref="zz-fixture:character:other@1")
    p.write_text(yaml.safe_dump(data))
    assert any("folder" in e for e in validate_studio(studio))


def test_state_field_is_not_allowed_in_package(studio):
    _write_pkg(studio, dict(PKG, state="approved"))
    assert any("state" in e for e in validate_studio(studio))


def test_digest_ignores_key_order_but_not_content(studio):
    a = lib.content_digest(PKG)
    b = lib.content_digest(dict(reversed(list(PKG.items()))))
    c = lib.content_digest(dict(PKG, summary="changed"))
    assert a == b != c


def test_new_package_is_a_candidate(studio):
    _write_pkg(studio, PKG)
    assert lib.package_state(studio, PKG["ref"]) == "candidate"


def test_owner_event_approves_matching_content(studio):
    _write_pkg(studio, PKG)
    _event(studio, "zz-fixture", event="approved", subject=PKG["ref"], content_digest=lib.content_digest(PKG))
    assert lib.package_state(studio, PKG["ref"]) == "approved"


def test_editing_an_approved_package_is_an_error(studio):
    p = _write_pkg(studio, PKG)
    _event(studio, "zz-fixture", event="approved", subject=PKG["ref"], content_digest=lib.content_digest(PKG))
    p.write_text(yaml.safe_dump(dict(PKG, summary="sneaky edit")))
    assert any("changed after approval" in e for e in validate_studio(studio))


def test_deprecated_then_revoked(studio):
    _write_pkg(studio, PKG)
    d = lib.content_digest(PKG)
    _event(studio, "zz-fixture", event="approved", subject=PKG["ref"], content_digest=d)
    _event(studio, "zz-fixture", event="deprecated", subject=PKG["ref"], content_digest=d)
    assert lib.package_state(studio, PKG["ref"]) == "deprecated"
    _event(studio, "zz-fixture", event="revoked", subject=PKG["ref"], content_digest=d)
    assert lib.package_state(studio, PKG["ref"]) == "revoked"


def test_channel_default_must_be_approved(studio):
    _write_pkg(studio, PKG)
    ch = studio / "channels" / "zz-fixture" / "channel.yaml"
    data = yaml.safe_load(ch.read_text())
    data["defaults"] = {"library": [PKG["ref"]]}
    ch.write_text(yaml.safe_dump(data))
    assert any("not approved" in e for e in validate_studio(studio))
    _event(studio, "zz-fixture", event="approved", subject=PKG["ref"], content_digest=lib.content_digest(PKG))
    assert validate_studio(studio) == []


def test_media_ref_must_be_in_store(studio, tmp_path, monkeypatch):
    monkeypatch.setenv("STUDIO_MEDIA_DIR", str(tmp_path / "media"))
    pkg = dict(PKG, media=[{"role": "golden_frame", "ref": "media://sha256:" + "a" * 64, "mime": "image/png"}])
    _write_pkg(studio, pkg)
    assert any("media store" in e for e in validate_studio(studio))


def test_digest_method_is_frozen():
    """Changing how the fingerprint is computed would break every approval
    and every episode lock. This value must never change."""
    assert lib.content_digest({"ref": "x:character:a@1", "n": 1.0, "s": "é", "list": [2, 1]}) == \
        "sha256:29fac0585004019ad0fcb4bd9ea0aff58e460e3c3c736142561607509afac18b"


def test_pending_clearance_must_say_what_is_missing(studio):
    pkg = dict(PKG, rights=dict(PKG["rights"], commercial_clearance="pending"))
    _write_pkg(studio, pkg)
    assert validate_studio(studio) != []
