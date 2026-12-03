"""Tests for the project-wide writer lock (roadmap M3b, review finding F08).

Only one session may change a project at a time. Reading stays free.
"""
from __future__ import annotations

import json
import subprocess
import sys
import textwrap
import time
from pathlib import Path

import pytest

import lib.checkpoint as cp
from lib.project_lock import ProjectLockTimeout, project_writer_lock

REPO = Path(__file__).resolve().parents[2]


def _hold_lock_in_other_process(pipeline_dir: Path, project_id: str, seconds: float):
    """Start a separate Python process that holds the lock, and wait until it has it."""
    ready = pipeline_dir / f"{project_id}.ready"
    code = textwrap.dedent(f"""
        import sys, time, pathlib
        sys.path.insert(0, {str(REPO)!r})
        from lib.project_lock import project_writer_lock
        with project_writer_lock(pathlib.Path({str(pipeline_dir)!r}), {project_id!r}):
            pathlib.Path({str(ready)!r}).write_text("x")
            time.sleep({seconds})
    """)
    proc = subprocess.Popen([sys.executable, "-c", code])
    for _ in range(200):
        if ready.exists():
            return proc
        time.sleep(0.05)
    proc.kill()
    raise RuntimeError("helper process never took the lock")


def test_second_writer_times_out_while_first_holds_lock(tmp_path):
    proc = _hold_lock_in_other_process(tmp_path, "film", 3)
    try:
        with pytest.raises(ProjectLockTimeout):
            with project_writer_lock(tmp_path, "film", timeout=0.3):
                pass
    finally:
        proc.kill()
        proc.wait()


def test_second_writer_waits_then_gets_lock(tmp_path):
    proc = _hold_lock_in_other_process(tmp_path, "film", 0.8)
    start = time.monotonic()
    with project_writer_lock(tmp_path, "film", timeout=20):
        waited = time.monotonic() - start
    proc.wait()
    assert waited > 0.3


def test_lock_is_freed_when_holder_is_killed(tmp_path):
    proc = _hold_lock_in_other_process(tmp_path, "film", 60)
    proc.kill()
    proc.wait()
    with project_writer_lock(tmp_path, "film", timeout=2):
        pass


def test_other_projects_are_not_blocked(tmp_path):
    proc = _hold_lock_in_other_process(tmp_path, "film", 3)
    try:
        with project_writer_lock(tmp_path, "other", timeout=0.3):
            pass
    finally:
        proc.kill()
        proc.wait()


def test_same_thread_can_nest_the_lock(tmp_path):
    with project_writer_lock(tmp_path, "film", timeout=1):
        with project_writer_lock(tmp_path, "film", timeout=1):
            pass


def _decision_log(decision_id):
    return {
        "version": "1.0", "project_id": "film",
        "decisions": [{
            "decision_id": decision_id, "stage": "research",
            "category": "provider_selection", "subject": "narration",
            "options_considered": [{"option_id": "local", "label": "Local", "score": 1,
                                    "reason": "No external call needed"}],
            "selected": "local", "reason": "Local fixture",
        }],
    }


def test_write_checkpoint_waits_for_lock_held_elsewhere(tmp_path, monkeypatch):
    monkeypatch.setattr(cp, "WRITER_LOCK_TIMEOUT", 0.3)
    proc = _hold_lock_in_other_process(tmp_path, "film", 3)
    try:
        with pytest.raises(ProjectLockTimeout):
            cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})
    finally:
        proc.kill()
        proc.wait()


def test_decision_log_survives_a_crash_during_write(tmp_path, monkeypatch):
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress",
                        {"decision_log": _decision_log("d1")})
    log = tmp_path / "film" / "decision_log.json"
    before = log.read_text()

    real_dump = json.dump

    def crash_after_partial_write(obj, f, **kw):
        if isinstance(obj, dict) and "decisions" in obj and len(obj["decisions"]) > 1:
            f.write('{"version": "1.0", "deci')
            raise OSError("disk full")
        return real_dump(obj, f, **kw)

    monkeypatch.setattr(cp.json, "dump", crash_after_partial_write)
    with pytest.raises(OSError):
        cp.write_checkpoint(tmp_path, "film", "research", "in_progress",
                            {"decision_log": _decision_log("d2")})
    assert log.read_text() == before
    json.loads(log.read_text())


# ---------------------------------------------------------------------------
# Stage lease: holds the project for a whole stage, across many tool calls
# and processes (doc 11 s.10, F08).
# ---------------------------------------------------------------------------
import os

from lib.project_lock import (
    ProjectBusy,
    StaleWriter,
    acquire_stage_lease,
    current_revision,
    release_stage_lease,
)


def test_second_session_cannot_start_same_project(tmp_path):
    acquire_stage_lease(tmp_path, "film", "script", holder="session-A")
    with pytest.raises(ProjectBusy):
        acquire_stage_lease(tmp_path, "film", "script", holder="session-B")


def test_same_session_can_renew_its_lease(tmp_path):
    acquire_stage_lease(tmp_path, "film", "script", holder="session-A")
    acquire_stage_lease(tmp_path, "film", "script", holder="session-A")


def test_released_lease_lets_next_session_in(tmp_path):
    acquire_stage_lease(tmp_path, "film", "script", holder="session-A")
    release_stage_lease(tmp_path, "film", holder="session-A")
    acquire_stage_lease(tmp_path, "film", "script", holder="session-B")


def test_lease_of_a_dead_process_is_taken_over(tmp_path):
    proc = subprocess.Popen([sys.executable, "-c", "pass"])
    proc.wait()  # this pid is now dead
    acquire_stage_lease(tmp_path, "film", "script", holder="session-A", pid=proc.pid)
    acquire_stage_lease(tmp_path, "film", "script", holder="session-B")


def test_write_checkpoint_refuses_while_other_session_holds_lease(tmp_path, monkeypatch):
    acquire_stage_lease(tmp_path, "film", "research", holder="session-A")
    monkeypatch.setenv("OPENMONTAGE_SESSION_ID", "session-B")
    with pytest.raises(ProjectBusy):
        cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})


def test_write_checkpoint_works_for_lease_holder(tmp_path, monkeypatch):
    acquire_stage_lease(tmp_path, "film", "research", holder="session-A")
    monkeypatch.setenv("OPENMONTAGE_SESSION_ID", "session-A")
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})


def test_stale_writer_fails_revision_check(tmp_path):
    seen = current_revision(tmp_path, "film")
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})
    with pytest.raises(StaleWriter):
        cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                            expected_revision=seen)


def test_writer_with_current_revision_succeeds(tmp_path):
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})
    seen = current_revision(tmp_path, "film")
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                        expected_revision=seen)
    assert current_revision(tmp_path, "film") == seen + 1


def test_kill_after_output_before_checkpoint_recovers(tmp_path, monkeypatch):
    """Session A takes the lease, writes its output, and is killed before the
    checkpoint. Session B must be able to take over and finish the stage."""
    code = textwrap.dedent(f"""
        import sys, os, pathlib
        sys.path.insert(0, {str(REPO)!r})
        from lib.project_lock import acquire_stage_lease
        acquire_stage_lease(pathlib.Path({str(tmp_path)!r}), "film", "research", holder="session-A")
        out = pathlib.Path({str(tmp_path)!r}) / "film" / "artifacts" / "research.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text("{{}}")
        os.kill(os.getpid(), 9)  # dies before writing the checkpoint
    """)
    subprocess.run([sys.executable, "-c", code])
    assert (tmp_path / "film" / "artifacts" / "research.json").exists()

    acquire_stage_lease(tmp_path, "film", "research", holder="session-B")
    monkeypatch.setenv("OPENMONTAGE_SESSION_ID", "session-B")
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})
    assert cp.read_checkpoint(tmp_path, "film", "research")["status"] == "in_progress"
    assert cp.read_lease(tmp_path, "film")["took_over_from"]["holder"] == "session-A"
