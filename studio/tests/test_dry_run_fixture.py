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
    _approve_edit_with_inputs(tmp_path, proj, ids)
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


# --- Gap 1 from the ChatGPT M5 review: the approval must cover the inputs
# the preview was made from (edit decisions and asset files), not just the
# preview file itself.
from lib.checkpoint import preview_inputs_digest


def _approve_edit_with_inputs(tmp_path, proj, ids):
    (proj / "assets").mkdir(exist_ok=True)
    (proj / "assets" / "clip.mp4").write_bytes(b"keyframe v1")
    prev = proj / "renders" / "preview_edit.mp4"
    prev.write_bytes(b"preview v1")
    # The edit checkpoint is written first, so the inputs fingerprint can
    # read the edit decisions it stores; then it is approved with the
    # fingerprint, as the wrapper skill does.
    _edit(tmp_path, ids, approved=False, meta={})
    meta = {"preview_path": "renders/preview_edit.mp4", "preview_digest": _sha(prev),
            "preview_inputs_digest": preview_inputs_digest(tmp_path, "zz-fixture-dry")}
    _edit(tmp_path, ids, approved=True, meta=meta)


def test_changed_keyframe_after_approval_is_refused(episode):
    """Script and edit approved, preview untouched; a keyframe used by
    compose changes. Compose must refuse until a new preview is approved."""
    tmp_path, proj, ids = episode
    _approve_edit_with_inputs(tmp_path, proj, ids)
    (proj / "assets" / "clip.mp4").write_bytes(b"keyframe v2 (changed after approval)")
    with pytest.raises(CheckpointValidationError, match="inputs changed"):
        _compose(tmp_path, ids, proj)


def test_unchanged_inputs_pass(episode):
    tmp_path, proj, ids = episode
    _approve_edit_with_inputs(tmp_path, proj, ids)
    _compose(tmp_path, ids, proj)


def test_missing_inputs_digest_is_refused_for_studio_pipeline(episode):
    tmp_path, proj, ids = episode
    prev = proj / "renders" / "preview_edit.mp4"
    prev.write_bytes(b"preview v1")
    _edit(tmp_path, ids, approved=True,
          meta={"preview_path": "renders/preview_edit.mp4", "preview_digest": _sha(prev)})
    with pytest.raises(CheckpointValidationError, match="preview_inputs_digest"):
        _compose(tmp_path, ids, proj)


# --- Gap 2 from the ChatGPT M5 review: the real render tool must refuse
# BEFORE any render starts, not only the checkpoint writer.
from tools.video.video_compose import VideoCompose


def _render_via_tool(proj, monkeypatch, out_name="final.mp4"):
    tool = VideoCompose()
    started = []
    monkeypatch.setattr(tool, "_render_via_atelier", lambda i, e: started.append(i) or
                        __import__("tools.base_tool", fromlist=["ToolResult"]).ToolResult(success=True))
    result = tool.execute({
        "operation": "render",
        "output_path": str(proj / "renders" / out_name),
        "edit_decisions": {**_edit_decisions(), "composition_mode": "atelier",
                           "bespoke": {"entry": "x.tsx", "composition_id": "X"}},
    })
    return result, started


def test_tool_refuses_final_render_without_approved_preview(episode, monkeypatch):
    tmp_path, proj, ids = episode
    _edit(tmp_path, ids, approved=False, meta={})
    result, started = _render_via_tool(proj, monkeypatch)
    assert not result.success and "PREVIEW GATE" in result.error
    assert started == []


def test_tool_refuses_final_render_after_keyframe_change(episode, monkeypatch):
    tmp_path, proj, ids = episode
    _approve_edit_with_inputs(tmp_path, proj, ids)
    (proj / "assets" / "clip.mp4").write_bytes(b"changed keyframe")
    result, started = _render_via_tool(proj, monkeypatch)
    assert not result.success and started == []


def test_tool_renders_when_preview_approved_and_unchanged(episode, monkeypatch):
    tmp_path, proj, ids = episode
    _approve_edit_with_inputs(tmp_path, proj, ids)
    result, started = _render_via_tool(proj, monkeypatch)
    assert result.success and len(started) == 1


def test_tool_allows_the_preview_render_itself(episode, monkeypatch):
    tmp_path, proj, ids = episode
    _edit(tmp_path, ids, approved=False, meta={})
    result, started = _render_via_tool(proj, monkeypatch, out_name="preview_edit.mp4")
    assert result.success and len(started) == 1
