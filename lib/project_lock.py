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
