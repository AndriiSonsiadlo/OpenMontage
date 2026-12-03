"""M5 acceptance: a dry run on the fixture channel through the real
checkpoint writer and the studio-animation pipeline.

Proves:
- compose refuses to finish without an approved preview digest;
- a preview changed after approval is refused;
- an approval of an earlier stage does not carry over to changed work
  (compose stays blocked until the new preview is approved);
- another session cannot write while this session holds the lease.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

from lib.checkpoint import CheckpointValidationError, init_project, write_checkpoint
from lib.project_lock import ProjectBusy, acquire_stage_lease
from tests.contracts.test_phase0_contracts import sample_artifact

P = "studio-animation"
STAGES_BEFORE_EDIT = [
    ("research", {"research_brief": sample_artifact("research_brief")}),
    ("proposal", {"proposal_packet": sample_artifact("proposal_packet")}),
    ("script", {"script": sample_artifact("script")}),
    ("scene_plan", {"scene_plan": sample_artifact("scene_plan")}),
    ("assets", {"asset_manifest": sample_artifact("asset_manifest")}),
]


def _final_review(path: str) -> dict:
    return {"version": "1.0", "output_path": path, "status": "pass", "checks": {
        "technical_probe": {}, "visual_spotcheck": {"frames_sampled": 4}, "audio_spotcheck": {},
        "promise_preservation": {}, "subtitle_check": {}}}


def _sha(p: Path) -> str:
    return "sha256:" + hashlib.sha256(p.read_bytes()).hexdigest()


@pytest.fixture
def episode(tmp_path):
    proj = Path(init_project("zz-fixture-dry", title="Dry run", pipeline_type=P,
                             pipeline_dir=tmp_path, series="zz-fixture"))
    proj = proj if proj.is_dir() else proj.parent
    lease = acquire_stage_lease(tmp_path, "zz-fixture-dry", "all", session_id="S1")
    ids = {"session_id": "S1", "lease_id": lease["lease_id"]}
    for stage, arts in STAGES_BEFORE_EDIT:
        approve = stage != "research"
        write_checkpoint(tmp_path, "zz-fixture-dry", stage, "completed", arts,
                         pipeline_type=P, human_approved=approve, **ids)
    (proj / "renders").mkdir(exist_ok=True)
    return tmp_path, proj, ids


def _edit_decisions() -> dict:
    return {**sample_artifact("edit_decisions"), "render_runtime": "remotion"}


def _edit(tmp_path, ids, approved, meta):
    write_checkpoint(tmp_path, "zz-fixture-dry", "edit", "completed" if approved else "awaiting_human",
                     {"edit_decisions": _edit_decisions()},
                     pipeline_type=P, human_approved=approved, metadata=meta, **ids)


def _compose(tmp_path, ids, proj):
    out = proj / "renders" / "final.mp4"
    out.write_bytes(b"final")
    write_checkpoint(tmp_path, "zz-fixture-dry", "compose", "completed",
                     {"render_report": sample_artifact("render_report"),
                      "final_review": _final_review(str(out))},
                     pipeline_type=P, **ids)


def test_compose_refused_without_preview_digest(episode):
    tmp_path, proj, ids = episode
    _edit(tmp_path, ids, approved=True, meta={})
    with pytest.raises(CheckpointValidationError, match="PREVIEW GATE"):
        _compose(tmp_path, ids, proj)


def test_compose_succeeds_with_approved_preview(episode):
    tmp_path, proj, ids = episode
    prev = proj / "renders" / "preview_edit.mp4"
    prev.write_bytes(b"preview v1")
    _edit(tmp_path, ids, approved=True,
          meta={"preview_path": "renders/preview_edit.mp4", "preview_digest": _sha(prev)})
    _compose(tmp_path, ids, proj)


def test_changed_preview_after_approval_is_refused(episode):
    tmp_path, proj, ids = episode
    prev = proj / "renders" / "preview_edit.mp4"
    prev.write_bytes(b"preview v1")
    _edit(tmp_path, ids, approved=True,
          meta={"preview_path": "renders/preview_edit.mp4", "preview_digest": _sha(prev)})
    prev.write_bytes(b"preview v2, keyframes changed")
    with pytest.raises(CheckpointValidationError, match="changed after approval"):
        _compose(tmp_path, ids, proj)


def test_new_edit_awaiting_approval_blocks_compose(episode):
    """Earlier approvals do not authorize changed work: a re-done edit that
    is not yet approved blocks compose, even though the old one was."""
    tmp_path, proj, ids = episode
    prev = proj / "renders" / "preview_edit.mp4"
    prev.write_bytes(b"preview v1")
    meta = {"preview_path": "renders/preview_edit.mp4", "preview_digest": _sha(prev)}
    _edit(tmp_path, ids, approved=True, meta=meta)
    prev.write_bytes(b"preview v2")
    _edit(tmp_path, ids, approved=False,
          meta={"preview_path": "renders/preview_edit.mp4", "preview_digest": _sha(prev)})
    with pytest.raises(CheckpointValidationError):
        _compose(tmp_path, ids, proj)


def test_other_session_cannot_write_during_the_run(episode):
    tmp_path, proj, ids = episode
    with pytest.raises(ProjectBusy):
        write_checkpoint(tmp_path, "zz-fixture-dry", "edit", "in_progress", {}, pipeline_type=P)
