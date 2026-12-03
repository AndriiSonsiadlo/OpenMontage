"""M5: the studio-animation pipeline is the stock animation pipeline with
only the intended differences (drift test, finding F06 and C1)."""
from __future__ import annotations

import copy
from pathlib import Path

import yaml

from lib.delivery_promise import PromiseType, classify_from_brief
from lib.pipeline_loader import load_pipeline

REPO = Path(__file__).resolve().parents[2]


def _stock():
    return yaml.safe_load((REPO / "pipeline_defs/animation.yaml").read_text())


def _studio():
    return yaml.safe_load((REPO / "pipeline_defs/studio-animation.yaml").read_text())


def test_manifest_loads_and_validates():
    assert load_pipeline("studio-animation")["name"] == "studio-animation"


def test_only_intended_differences_from_stock():
    stock, studio = _stock(), _studio()
    expected = copy.deepcopy(stock)
    expected["name"] = "studio-animation"
    expected["description"] = studio["description"]
    expected["metadata"] = {**(stock.get("metadata") or {}), "delivery_promise_default": "motion_led",
                            "studio": studio["metadata"]["studio"],
                            "preview_gate": {"stage": "compose", "approved_in": "edit", "bind_inputs": True}}
    expected["required_skills"] = stock["required_skills"] + ["pipelines/studio-animation/edit-director"]
    for st in expected["stages"]:
        if st["name"] == "edit":
            st["human_approval_default"] = True
            st["skill"] = "pipelines/studio-animation/edit-director"
            st["success_criteria"] = st["success_criteria"] + [
                "A half-size preview render exists and its file digest is recorded in the edit checkpoint"]
    assert studio == expected, "studio-animation drifted from pipeline_defs/animation.yaml; update both on purpose"


def test_edit_stage_needs_owner_approval():
    edit = next(s for s in _studio()["stages"] if s["name"] == "edit")
    assert edit["human_approval_default"] is True


def test_studio_animation_is_motion_led():
    assert classify_from_brief("studio-animation", {}).promise_type == PromiseType.MOTION_LED


def test_edit_wrapper_skill_exists_and_points_at_stock_director():
    text = (REPO / "skills/pipelines/studio-animation/edit-director.md").read_text()
    assert "skills/pipelines/animation/edit-director.md" in text
