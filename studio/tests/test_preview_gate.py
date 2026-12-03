"""M5: compose cannot start without an approved preview whose fingerprint
matches the file on disk (studio-animation only)."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

from lib.checkpoint import CheckpointValidationError, _enforce_preview_gate, preview_inputs_digest


def _edit_checkpoint(tmp_path: Path, approved=True, digest=None, preview=b"video"):
    proj = tmp_path / "ep"
    (proj / "renders").mkdir(parents=True)
    (proj / "renders" / "preview_edit.mp4").write_bytes(preview)
    meta = {}
    if digest is not False:
        meta = {"preview_path": "renders/preview_edit.mp4",
                "preview_digest": digest or "sha256:" + hashlib.sha256(preview).hexdigest(),
                "preview_inputs_digest": preview_inputs_digest(tmp_path, "ep")}
    (proj / "checkpoint_edit.json").write_text(json.dumps(
        {"stage": "edit", "status": "completed", "human_approved": approved, "metadata": meta}))
    return proj


def test_compose_allowed_with_matching_preview(tmp_path):
    _edit_checkpoint(tmp_path)
    _enforce_preview_gate(tmp_path, "ep", "studio-animation", "compose", "completed")


def test_compose_refused_without_preview_digest(tmp_path):
    _edit_checkpoint(tmp_path, digest=False)
    with pytest.raises(CheckpointValidationError, match="preview"):
        _enforce_preview_gate(tmp_path, "ep", "studio-animation", "compose", "completed")


def test_compose_refused_when_preview_changed_after_approval(tmp_path):
    proj = _edit_checkpoint(tmp_path)
    (proj / "renders" / "preview_edit.mp4").write_bytes(b"different video")
    with pytest.raises(CheckpointValidationError, match="changed"):
        _enforce_preview_gate(tmp_path, "ep", "studio-animation", "compose", "completed")


def test_compose_refused_when_edit_not_approved(tmp_path):
    _edit_checkpoint(tmp_path, approved=False)
    with pytest.raises(CheckpointValidationError, match="approv"):
        _enforce_preview_gate(tmp_path, "ep", "studio-animation", "compose", "completed")


def test_stock_animation_pipeline_is_unchanged(tmp_path):
    _edit_checkpoint(tmp_path, digest=False)
    _enforce_preview_gate(tmp_path, "ep", "animation", "compose", "completed")


def test_in_progress_compose_is_not_gated(tmp_path):
    _edit_checkpoint(tmp_path, digest=False)
    _enforce_preview_gate(tmp_path, "ep", "studio-animation", "compose", "in_progress")
