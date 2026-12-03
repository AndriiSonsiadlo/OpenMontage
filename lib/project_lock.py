"""Project-wide writer lock (roadmap M3b, review finding F08).

Only one session may change a project at a time. Reading needs no lock.

How it works:
- The lock is a file, `<pipeline_dir>/<project_id>/.writer.lock`.
- It uses the operating system's own file lock (`fcntl.flock` on Linux and
  macOS, `msvcrt.locking` on Windows). The system frees the lock when the
  holding process ends, even if it crashes or is killed, so no stale lock is
  left behind.
- A second writer waits, checking again every 50 ms, until the timeout.
  Then it raises ProjectLockTimeout.
- The same thread may take the lock again while holding it (nesting), so
  a function that holds the lock can call write_checkpoint safely.
"""
from __future__ import annotations

import os
import sys
import threading
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

LOCK_FILENAME = ".writer.lock"

# Locks this thread already holds: path -> nesting depth.
_held = threading.local()


class ProjectLockTimeout(TimeoutError):
    """Another session is changing this project; the wait timed out."""


def _depths() -> dict[str, int]:
    if not hasattr(_held, "depths"):
        _held.depths = {}
    return _held.depths


def _try_lock(fd: int) -> bool:
    if sys.platform == "win32":
        import msvcrt

        try:
            os.lseek(fd, 0, os.SEEK_SET)
            msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
            return True
        except OSError:
            return False
    import fcntl

    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return True
    except BlockingIOError:
        return False


def _unlock(fd: int) -> None:
    if sys.platform == "win32":
        import msvcrt

        os.lseek(fd, 0, os.SEEK_SET)
        msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
        return
    import fcntl

    fcntl.flock(fd, fcntl.LOCK_UN)


@contextmanager
def project_writer_lock(
    pipeline_dir: Path, project_id: str, timeout: float = 600.0
) -> Iterator[None]:
    """Hold the writer lock for one project while the block runs."""
    lock_path = Path(pipeline_dir) / project_id / LOCK_FILENAME
    key = str(lock_path.resolve())
    depths = _depths()

    if depths.get(key, 0) > 0:
        depths[key] += 1
        try:
            yield
        finally:
            depths[key] -= 1
        return

    lock_path.parent.mkdir(parents=True, exist_ok=True)
    fd = os.open(str(lock_path), os.O_RDWR | os.O_CREAT, 0o644)
    try:
        deadline = time.monotonic() + timeout
        while not _try_lock(fd):
            if time.monotonic() >= deadline:
                raise ProjectLockTimeout(
                    f"Another session is changing project '{project_id}' "
                    f"(lock: {lock_path}); waited {timeout:.1f}s."
                )
            time.sleep(0.05)
        depths[key] = 1
        try:
            yield
        finally:
            depths.pop(key, None)
            _unlock(fd)
    finally:
        os.close(fd)


# ---------------------------------------------------------------------------
# Stage lease and revision (doc 11 s.10, F08)
#
# The flock above protects one write. A stage, though, runs as many tool
# calls, and each call is a new, short-lived process. So the lease cannot
# depend on a process staying alive. Instead it EXPIRES:
# - `<project>/.stage.lease` holds: session_id, lease_id, stage,
#   expires_at, and a history of takeovers.
# - A session takes the lease and gets a new lease_id every time.
# - While the lease has not expired, only that session_id + lease_id can
#   write. Any other caller gets ProjectBusy; an old lease_id gets LeaseLost.
# - Each successful checkpoint write by the holder renews it (default
#   30 minutes). Long renders call renew_stage_lease.
# - After expiry, another session may take over. Before expiry, only a
#   forced takeover with a reason. Both are recorded in the history.
# - With no live lease, writes without ids work as before, so stock
#   pipelines are unchanged.
# - `<project>/.revision` counts checkpoint writes. A writer can pass the
#   revision its work was based on; if someone wrote since, StaleWriter.
# Design agreed with ChatGPT: research/_consult/out/m3b-lease.md.
# ---------------------------------------------------------------------------
import json
import uuid
from datetime import datetime, timezone

LEASE_FILENAME = ".stage.lease"
REVISION_FILENAME = ".revision"
DEFAULT_TTL_SECONDS = 30 * 60


class ProjectBusy(RuntimeError):
    """Another session holds this project's stage lease."""


class LeaseLost(RuntimeError):
    """This caller's lease expired or was replaced; stop and re-acquire."""


class StaleWriter(RuntimeError):
    """The project changed since this writer's work was based on it."""


def _now() -> float:
    return time.time()


def _lease_file(pipeline_dir: Path, project_id: str) -> Path:
    return Path(pipeline_dir) / project_id / LEASE_FILENAME


def read_lease(pipeline_dir: Path, project_id: str) -> dict | None:
    try:
        return json.loads(_lease_file(pipeline_dir, project_id).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _live(lease: dict | None) -> bool:
    return bool(lease) and float(lease.get("expires_at", 0)) > _now()


def _write_lease(pipeline_dir: Path, project_id: str, lease: dict) -> None:
    path = _lease_file(pipeline_dir, project_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(lease, indent=2), encoding="utf-8")
    os.replace(tmp, path)


def acquire_stage_lease(
    pipeline_dir: Path,
    project_id: str,
    stage: str,
    session_id: str,
    *,
    ttl_seconds: float = DEFAULT_TTL_SECONDS,
    force: bool = False,
    reason: str | None = None,
) -> dict:
    """Take the project for one session for a stage. Returns the lease;
    pass its lease_id on every later write."""
    if force and not reason:
        raise ValueError("a forced takeover needs a reason")
    with project_writer_lock(pipeline_dir, project_id, timeout=30):
        old = read_lease(pipeline_dir, project_id)
        if _live(old) and old.get("session_id") != session_id and not force:
            raise ProjectBusy(
                f"Project '{project_id}' is held by session '{old.get('session_id')}' "
                f"(stage {old.get('stage')}) until {datetime.fromtimestamp(old['expires_at'], timezone.utc).isoformat()}. "
                "Wait, work read-only, or force a takeover with a reason."
            )
        history = list((old or {}).get("history", []))
        if old and old.get("session_id") != session_id:
            history.append({
                "from": old.get("session_id"), "to": session_id,
                "at": datetime.now(timezone.utc).isoformat(),
                "forced": bool(force and _live(old)), "reason": reason or "lease expired",
            })
        lease = {
            "session_id": session_id,
            "lease_id": uuid.uuid4().hex,
            "stage": stage,
            "ttl_seconds": ttl_seconds,
            "acquired_at": _now(),
            "expires_at": _now() + ttl_seconds,
            "history": history,
        }
        _write_lease(pipeline_dir, project_id, lease)
        return lease


def _check_holder(lease: dict | None, session_id: str | None, lease_id: str | None, project_id: str) -> None:
    """Call under project_writer_lock. Raises if this caller may not write."""
    if session_id is None and lease_id is None:
        if _live(lease):
            raise ProjectBusy(
                f"Project '{project_id}' is held by session '{lease.get('session_id')}'; "
                "pass session_id and lease_id to write."
            )
        return
    if not lease or lease.get("session_id") != session_id or lease.get("lease_id") != lease_id:
        raise LeaseLost(f"Your lease on '{project_id}' was replaced; take the lease again.")
    if not _live(lease):
        raise LeaseLost(f"Your lease on '{project_id}' expired; take the lease again.")


def renew_stage_lease(pipeline_dir: Path, project_id: str, session_id: str, lease_id: str) -> dict:
    with project_writer_lock(pipeline_dir, project_id, timeout=30):
        lease = read_lease(pipeline_dir, project_id)
        _check_holder(lease, session_id, lease_id, project_id)
        lease["expires_at"] = _now() + float(lease.get("ttl_seconds", DEFAULT_TTL_SECONDS))
        _write_lease(pipeline_dir, project_id, lease)
        return lease


def release_stage_lease(pipeline_dir: Path, project_id: str, session_id: str, lease_id: str) -> None:
    """Give the project back. An old lease_id releases nothing."""
    with project_writer_lock(pipeline_dir, project_id, timeout=30):
        lease = read_lease(pipeline_dir, project_id)
        if lease and lease.get("session_id") == session_id and lease.get("lease_id") == lease_id:
            lease["expires_at"] = 0
            _write_lease(pipeline_dir, project_id, lease)


def check_write_allowed(pipeline_dir: Path, project_id: str,
                        session_id: str | None = None, lease_id: str | None = None) -> None:
    """Raise unless this caller may write now. Call under project_writer_lock."""
    _check_holder(read_lease(pipeline_dir, project_id), session_id, lease_id, project_id)


def touch_lease(pipeline_dir: Path, project_id: str, session_id: str | None, lease_id: str | None) -> None:
    """Renew the holder's lease after a successful write. Call under the lock."""
    if session_id is None:
        return
    lease = read_lease(pipeline_dir, project_id)
    if lease and lease.get("lease_id") == lease_id:
        lease["expires_at"] = _now() + float(lease.get("ttl_seconds", DEFAULT_TTL_SECONDS))
        _write_lease(pipeline_dir, project_id, lease)


def current_revision(pipeline_dir: Path, project_id: str) -> int:
    path = Path(pipeline_dir) / project_id / REVISION_FILENAME
    try:
        return int(path.read_text(encoding="ascii").strip())
    except (OSError, ValueError):
        return 0


def check_revision(pipeline_dir: Path, project_id: str, expected: int | None) -> None:
    """Raise StaleWriter if the project moved past `expected`. Call under the lock."""
    now = current_revision(pipeline_dir, project_id)
    if expected is not None and expected != now:
        raise StaleWriter(
            f"Project '{project_id}' changed since your work started "
            f"(you based it on revision {expected}, it is now {now}). Re-read and redo."
        )


def bump_revision(pipeline_dir: Path, project_id: str) -> int:
    """Add one to the revision. Call under the lock, after a successful write."""
    now = current_revision(pipeline_dir, project_id)
    path = Path(pipeline_dir) / project_id / REVISION_FILENAME
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(str(now + 1), encoding="ascii")
    os.replace(tmp, path)
    return now + 1
