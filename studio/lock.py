"""Episode lock: the exact versions one episode uses.

Written when the owner approves an episode's plan. Stored in the project at
`studio/episode.lock.json`. Older versions are kept as
`studio/locks/r<N>.json`.

Why: a later change to the library (a new character version, a revoked
voice) must never silently change an episode that is already in progress.

Rules (research/specs/episode-manifest-spec.md and library-package-spec.md):
- Only approved packages from this channel or `shared` can be pinned.
- A deprecated package can stay in an old lock, but cannot be newly pinned.
- A revoked package blocks the lock, old or new.
- If a pinned package's content changes, the lock no longer verifies.
- Every revision after the first needs a reason.
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import yaml

from studio import library as lib

REPO = Path(__file__).resolve().parent.parent


class LockError(RuntimeError):
    """The lock cannot be written: a pin is not allowed."""


def _sha(data: bytes) -> str:
    return "sha256:" + hashlib.sha256(data).hexdigest()


def _file_digest(path: Path) -> str | None:
    return _sha(path.read_bytes()) if path.exists() else None


def _git(*args: str) -> str:
    try:
        return subprocess.run(["git", *args], cwd=REPO, capture_output=True,
                              text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return ""


def _repo_dirty() -> bool:
    """True if the repo has uncommitted changes (ignoring untracked files)."""
    return bool(_git("status", "--porcelain", "--untracked-files=no"))


def lock_path(project_dir: Path) -> Path:
    return Path(project_dir) / "studio" / "episode.lock.json"


def read_lock(project_dir: Path) -> dict[str, Any] | None:
    p = lock_path(project_dir)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def _load_package(studio: Path, ref: str) -> dict:
    path = lib.package_path(studio, ref)
    if not path.exists():
        raise LockError(f"'{ref}' has no package file ({path})")
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def _resolve_lock_unlocked(
    studio: Path,
    project_dir: Path,
    channel_id: str,
    fmt: str,
    refs: list[str],
    *,
    project_id: str | None = None,
    reason: str | None = None,
    allow_dirty: bool = False,
) -> dict[str, Any]:
    """Pin `refs` for an episode and write the lock. Returns the new lock.

    Refuses when the repo has uncommitted changes, because the lock must
    point at code that really exists in a commit. `allow_dirty=True` is for
    tests and drafts only; the lock then records `dirty: true`.
    """
    studio, project_dir = Path(studio), Path(project_dir)
    channel_file = studio / "channels" / channel_id / "channel.yaml"
    if not channel_file.exists():
        raise LockError(f"no channel '{channel_id}'")
    channel = yaml.safe_load(channel_file.read_text(encoding="utf-8"))
    if fmt not in (channel.get("formats") or {}):
        raise LockError(f"channel '{channel_id}' has no format '{fmt}'")
    dirty = _repo_dirty()
    if dirty and not allow_dirty:
        raise LockError("the repo has uncommitted changes; commit them first so the lock points at real code")
    workflow = (channel["formats"][fmt].get("workflows") or [None])[0]
    manifest = REPO / "pipeline_defs" / f"{workflow}.yaml"

    pins = []
    for ref in refs:
        r = lib.parse_ref(ref)
        if r["channel"] not in (channel_id, "shared"):
            raise LockError(f"'{ref}' belongs to another channel")
        state = lib.package_state(studio, ref)
        if state != "approved":
            raise LockError(f"'{ref}' is {state}; only approved packages can be pinned")
        pkg = _load_package(studio, ref)
        digest = lib.content_digest(pkg)
        if digest != lib.approved_digest(studio, ref):
            raise LockError(f"'{ref}' changed after approval; it cannot be pinned")
        pins.append({"ref": ref, "content_digest": digest})

    previous = read_lock(project_dir)
    revision = (previous or {}).get("revision", 0) + 1
    if previous and not reason:
        raise LockError("a new lock revision needs a reason")

    playbook = channel.get("playbook")
    playbook_file = next((p for p in (REPO / "styles" / "custom" / f"{playbook}.yaml",
                                      REPO / "styles" / f"{playbook}.yaml") if p.exists()), None)
    kit = (channel.get("kit") or {}).get("path")
    lock = {
        "schema_version": "1",
        "project_id": project_id or project_dir.name,
        "channel_id": channel_id,
        "format": fmt,
        "revision": revision,
        "previous_lock_digest": _file_digest(lock_path(project_dir)) if previous else None,
        "workflow": {"pipeline": workflow, "manifest_digest": _file_digest(manifest)},
        "repo": {"commit": _git("rev-parse", "HEAD"), "dirty": dirty},
        "channel_yaml_digest": _file_digest(channel_file),
        "playbook": {"name": playbook, "digest": _file_digest(playbook_file) if playbook_file else None},
        "kit": {"path": kit, "commit": _git("rev-parse", "HEAD")} if kit else None,
        "pins": pins,
        "budget_envelope_usd": channel["formats"][fmt].get("budget_envelope_usd"),
        "reason": reason,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    out = lock_path(project_dir)
    out.parent.mkdir(parents=True, exist_ok=True)
    if previous:
        archive = out.parent / "locks" / f"r{previous['revision']}.json"
        archive.parent.mkdir(parents=True, exist_ok=True)
        archive.write_text(out.read_text(encoding="utf-8"), encoding="utf-8")
    tmp = out.with_suffix(".tmp")
    tmp.write_text(json.dumps(lock, indent=2), encoding="utf-8")
    os.replace(tmp, out)
    return lock


def verify_lock(studio: Path, project_dir: Path) -> list[str]:
    """Check a project's lock against the library now. Returns problems."""
    lock = read_lock(project_dir)
    if lock is None:
        return [f"{lock_path(project_dir)}: no lock"]
    problems = []
    for pin in lock.get("pins", []):
        ref = pin["ref"]
        state = lib.package_state(studio, ref)
        if state == "revoked":
            problems.append(f"{ref}: revoked by the owner; this episode cannot use it")
            continue
        if state not in ("approved", "deprecated"):
            problems.append(f"{ref}: is {state}")
        try:
            now = lib.content_digest(_load_package(studio, ref))
        except LockError as e:
            problems.append(str(e))
            continue
        if now != pin["content_digest"]:
            problems.append(f"{ref}: package changed since the lock was written")
    return problems


def resolve_lock(studio: Path, project_dir: Path, *args: Any, session_id: str | None = None,
                 lease_id: str | None = None, **kwargs: Any) -> dict[str, Any]:
    """Pin `refs` for an episode and write the lock (see _resolve_lock_unlocked).

    Holds the project's write lock, and respects another session's stage
    lease, like a checkpoint write (M3b)."""
    from lib.project_lock import check_write_allowed, project_writer_lock

    project_dir = Path(project_dir)
    with project_writer_lock(project_dir.parent, project_dir.name, timeout=60):
        check_write_allowed(project_dir.parent, project_dir.name, session_id, lease_id)
        return _resolve_lock_unlocked(studio, project_dir, *args, **kwargs)


def release_blockers(studio: Path, project_dir: Path) -> list[str]:
    """Reasons this episode may NOT be published yet. Empty list = no blockers.

    A package can be approved as a creative baseline while its commercial
    rights are still being checked. Using it in an episode is fine, but
    publishing is blocked until its rights say `commercial_clearance:
    cleared`. A missing field counts as pending (fails closed).
    Problems from verify_lock (revoked or changed packages) also block.
    """
    blockers = list(verify_lock(studio, project_dir))
    for pin in (read_lock(project_dir) or {}).get("pins", []):
        try:
            rights = _load_package(studio, pin["ref"]).get("rights") or {}
        except LockError as e:
            blockers.append(str(e))
            continue
        if rights.get("commercial_clearance") != "cleared":
            needed = "; ".join(rights.get("clearance_needed") or ["no clearance recorded"])
            blockers.append(f"{pin['ref']}: commercial rights not cleared ({needed})")
    return blockers
