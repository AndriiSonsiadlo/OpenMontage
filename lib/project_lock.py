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
# calls, often in separate processes. The lease marks the project as taken
# by one session for the whole stage:
# - `<project>/.stage.lease` (JSON): holder, pid, host, stage, time.
# - A different session cannot take it while the holding process is alive
#   (ProjectBusy). If that process is dead, the next session takes over, so
#   a killed session never locks the project forever.
# - write_checkpoint refuses to write while another session holds the lease.
#   Sessions name themselves with the OPENMONTAGE_SESSION_ID env variable.
#   With no lease present, writes work as before.
# - `<project>/.revision` counts checkpoint writes. A writer that read
#   revision N can pass expected_revision=N; if someone wrote in between,
#   the write fails with StaleWriter instead of silently replacing theirs.
# ---------------------------------------------------------------------------
import json
import socket
from datetime import datetime, timezone

LEASE_FILENAME = ".stage.lease"
REVISION_FILENAME = ".revision"
SESSION_ENV = "OPENMONTAGE_SESSION_ID"


class ProjectBusy(RuntimeError):
    """Another live session holds this project's stage lease."""


class StaleWriter(RuntimeError):
    """The project changed since this writer last read it."""


def _pid_alive(pid: int) -> bool:
    if pid <= 0:
        return False
    if sys.platform == "win32":
        import ctypes

        handle = ctypes.windll.kernel32.OpenProcess(0x1000, False, pid)
        if not handle:
            return False
        ctypes.windll.kernel32.CloseHandle(handle)
        return True
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    # A zombie (dead but not yet reaped) still answers kill(0); treat it as dead.
    try:
        with open(f"/proc/{pid}/stat", encoding="ascii") as f:
            return f.read().split(") ", 1)[1][:1] != "Z"
    except (OSError, IndexError):
        return True


def read_lease(pipeline_dir: Path, project_id: str) -> dict | None:
    path = Path(pipeline_dir) / project_id / LEASE_FILENAME
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _lease_is_live(lease: dict | None) -> bool:
    if not lease:
        return False
    if lease.get("host") != socket.gethostname():
        return True  # cannot check a process on another machine; assume live
    return _pid_alive(int(lease.get("pid", 0)))


def acquire_stage_lease(
    pipeline_dir: Path, project_id: str, stage: str, holder: str, pid: int | None = None
) -> dict:
    """Take (or renew) the project for one session for a whole stage."""
    with project_writer_lock(pipeline_dir, project_id, timeout=30):
        lease = read_lease(pipeline_dir, project_id)
        if lease and lease.get("holder") != holder and _lease_is_live(lease):
            raise ProjectBusy(
                f"Project '{project_id}' is being changed by session "
                f"'{lease.get('holder')}' (stage {lease.get('stage')}, pid {lease.get('pid')}). "
                "Wait for it, or open the project read-only."
            )
        new = {
            "holder": holder,
            "pid": pid if pid is not None else os.getpid(),
            "host": socket.gethostname(),
            "stage": stage,
            "acquired_at": datetime.now(timezone.utc).isoformat(),
        }
        if lease and lease.get("holder") != holder:
            new["took_over_from"] = lease
        path = Path(pipeline_dir) / project_id / LEASE_FILENAME
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(new, indent=2), encoding="utf-8")
        os.replace(tmp, path)
        return new


def release_stage_lease(pipeline_dir: Path, project_id: str, holder: str) -> None:
    with project_writer_lock(pipeline_dir, project_id, timeout=30):
        lease = read_lease(pipeline_dir, project_id)
        if lease and lease.get("holder") == holder:
            (Path(pipeline_dir) / project_id / LEASE_FILENAME).unlink(missing_ok=True)


def check_write_allowed(pipeline_dir: Path, project_id: str) -> None:
    """Raise ProjectBusy if another live session holds the stage lease."""
    lease = read_lease(pipeline_dir, project_id)
    if not lease or not _lease_is_live(lease):
        return
    me = os.environ.get(SESSION_ENV)
    if lease.get("holder") != me:
        raise ProjectBusy(
            f"Project '{project_id}' is held by session '{lease.get('holder')}' "
            f"(stage {lease.get('stage')}); this session is '{me}'."
        )


def current_revision(pipeline_dir: Path, project_id: str) -> int:
    path = Path(pipeline_dir) / project_id / REVISION_FILENAME
    try:
        return int(path.read_text(encoding="ascii").strip())
    except (OSError, ValueError):
        return 0


def bump_revision(pipeline_dir: Path, project_id: str, expected: int | None) -> int:
    """Check the expected revision and add one. Call under project_writer_lock."""
    now = current_revision(pipeline_dir, project_id)
    if expected is not None and expected != now:
        raise StaleWriter(
            f"Project '{project_id}' changed since you read it "
            f"(you saw revision {expected}, it is now {now}). Re-read and try again."
        )
    path = Path(pipeline_dir) / project_id / REVISION_FILENAME
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(str(now + 1), encoding="ascii")
    os.replace(tmp, path)
    return now + 1
