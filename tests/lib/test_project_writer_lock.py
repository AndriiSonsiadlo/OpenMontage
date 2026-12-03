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
# Stage lease: holds the project for a whole stage, across many short tool
# calls (doc 11 s.10, F08). Design agreed with ChatGPT (_consult/out/m3b-lease.md).
# ---------------------------------------------------------------------------
from lib.project_lock import (
    LeaseLost,
    ProjectBusy,
    StaleWriter,
    acquire_stage_lease,
    current_revision,
    read_lease,
    release_stage_lease,
    renew_stage_lease,
)


def _expire(tmp_path, project="film"):
    p = tmp_path / project / ".stage.lease"
    data = json.loads(p.read_text())
    data["expires_at"] = 0
    p.write_text(json.dumps(data))


def test_lease_survives_after_the_taking_process_exits(tmp_path):
    """The bug ChatGPT and the advisor found: a lease taken by a short tool
    call must still block another session after that call has exited."""
    code = textwrap.dedent(f"""
        import sys, pathlib
        sys.path.insert(0, {str(REPO)!r})
        from lib.project_lock import acquire_stage_lease
        acquire_stage_lease(pathlib.Path({str(tmp_path)!r}), "film", "script", session_id="A")
    """)
    subprocess.run([sys.executable, "-c", code], check=True)
    with pytest.raises(ProjectBusy):
        acquire_stage_lease(tmp_path, "film", "script", session_id="B")


def test_expired_lease_can_be_taken(tmp_path):
    acquire_stage_lease(tmp_path, "film", "script", session_id="A")
    _expire(tmp_path)
    lease = acquire_stage_lease(tmp_path, "film", "script", session_id="B")
    assert lease["session_id"] == "B" and lease["history"][-1]["from"] == "A"


def test_forced_takeover_needs_a_reason_and_is_recorded(tmp_path):
    acquire_stage_lease(tmp_path, "film", "script", session_id="A")
    with pytest.raises(ValueError):
        acquire_stage_lease(tmp_path, "film", "script", session_id="B", force=True)
    lease = acquire_stage_lease(tmp_path, "film", "script", session_id="B", force=True,
                                reason="session A crashed")
    assert lease["history"][-1]["forced"] is True


def test_every_acquisition_gets_a_new_lease_id(tmp_path):
    a = acquire_stage_lease(tmp_path, "film", "script", session_id="A")
    b = acquire_stage_lease(tmp_path, "film", "script", session_id="A")
    assert a["lease_id"] != b["lease_id"]


def test_old_lease_id_cannot_write_or_release(tmp_path):
    old = acquire_stage_lease(tmp_path, "film", "research", session_id="A")
    new = acquire_stage_lease(tmp_path, "film", "research", session_id="A")
    with pytest.raises(LeaseLost):
        cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                            session_id="A", lease_id=old["lease_id"])
    release_stage_lease(tmp_path, "film", session_id="A", lease_id=old["lease_id"])
    assert read_lease(tmp_path, "film")["lease_id"] == new["lease_id"]


def test_write_without_ids_is_refused_while_a_lease_is_live(tmp_path):
    acquire_stage_lease(tmp_path, "film", "research", session_id="A")
    with pytest.raises(ProjectBusy):
        cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})


def test_write_without_ids_works_when_no_lease(tmp_path):
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})


def test_holder_write_renews_the_lease(tmp_path):
    lease = acquire_stage_lease(tmp_path, "film", "research", session_id="A", ttl_seconds=60)
    time.sleep(0.05)
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                        session_id="A", lease_id=lease["lease_id"])
    assert read_lease(tmp_path, "film")["expires_at"] > lease["expires_at"]


def test_expired_holder_cannot_write(tmp_path):
    lease = acquire_stage_lease(tmp_path, "film", "research", session_id="A")
    _expire(tmp_path)
    with pytest.raises(LeaseLost):
        cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                            session_id="A", lease_id=lease["lease_id"])


def test_renew_extends_expiry(tmp_path):
    lease = acquire_stage_lease(tmp_path, "film", "render", session_id="A", ttl_seconds=60)
    time.sleep(0.05)
    renewed = renew_stage_lease(tmp_path, "film", session_id="A", lease_id=lease["lease_id"])
    assert renewed["expires_at"] > lease["expires_at"]


def test_stale_writer_fails_revision_check(tmp_path):
    seen = current_revision(tmp_path, "film")
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})
    with pytest.raises(StaleWriter):
        cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                            expected_revision=seen)


def test_failed_write_does_not_use_up_a_revision(tmp_path):
    seen = current_revision(tmp_path, "film")
    with pytest.raises(Exception):
        cp.write_checkpoint(tmp_path, "film", "research", "completed", {},
                            expected_revision=seen)  # invalid: missing research_brief
    assert current_revision(tmp_path, "film") == seen


def test_writer_with_current_revision_succeeds(tmp_path):
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {})
    seen = current_revision(tmp_path, "film")
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                        expected_revision=seen)
    assert current_revision(tmp_path, "film") == seen + 1


def test_kill_after_output_before_checkpoint_recovers(tmp_path):
    """Session A writes its output and is killed before the checkpoint.
    After its lease expires, session B takes over and finishes the stage."""
    code = textwrap.dedent(f"""
        import os, sys, pathlib
        sys.path.insert(0, {str(REPO)!r})
        from lib.project_lock import acquire_stage_lease
        acquire_stage_lease(pathlib.Path({str(tmp_path)!r}), "film", "research", session_id="A")
        out = pathlib.Path({str(tmp_path)!r}) / "film" / "artifacts" / "research.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text("{{}}")
        os.kill(os.getpid(), 9)
    """)
    subprocess.run([sys.executable, "-c", code])
    with pytest.raises(ProjectBusy):
        acquire_stage_lease(tmp_path, "film", "research", session_id="B")
    _expire(tmp_path)
    lease = acquire_stage_lease(tmp_path, "film", "research", session_id="B")
    cp.write_checkpoint(tmp_path, "film", "research", "in_progress", {},
                        session_id="B", lease_id=lease["lease_id"])
    assert cp.read_checkpoint(tmp_path, "film", "research")["status"] == "in_progress"
