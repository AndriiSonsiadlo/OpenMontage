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
