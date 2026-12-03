"""M3c: a pipeline not in the built-in list takes its default video type
from `metadata.delivery_promise_default` in its own manifest (finding C1)."""
from __future__ import annotations

import shutil
from pathlib import Path

import yaml

import lib.delivery_promise as dp
from lib.delivery_promise import PromiseType, classify_from_brief

DEFS = Path(__file__).resolve().parents[2] / "pipeline_defs"


def _custom_pipeline(tmp_path: Path, name: str, default: str | None) -> Path:
    data = yaml.safe_load((DEFS / "animation.yaml").read_text())
    data["name"] = name
    data.pop("metadata", None)
    if default:
        data["metadata"] = {"delivery_promise_default": default}
    (tmp_path / f"{name}.yaml").write_text(yaml.safe_dump(data))
    return tmp_path


def test_unknown_pipeline_reads_default_from_manifest(tmp_path, monkeypatch):
    monkeypatch.setattr(dp, "PIPELINE_DEFS_DIR", _custom_pipeline(tmp_path, "my-anim", "motion_led"))
    assert classify_from_brief("my-anim", {}).promise_type == PromiseType.MOTION_LED


def test_unknown_pipeline_without_default_stays_hybrid(tmp_path, monkeypatch):
    monkeypatch.setattr(dp, "PIPELINE_DEFS_DIR", _custom_pipeline(tmp_path, "my-anim", None))
    assert classify_from_brief("my-anim", {}).promise_type == PromiseType.HYBRID


def test_missing_manifest_stays_hybrid(tmp_path, monkeypatch):
    monkeypatch.setattr(dp, "PIPELINE_DEFS_DIR", tmp_path)
    assert classify_from_brief("nothing-here", {}).promise_type == PromiseType.HYBRID


def test_stock_pipelines_are_unchanged():
    assert classify_from_brief("animation", {}).promise_type == PromiseType.MOTION_LED
    assert classify_from_brief("animated-explainer", {}).promise_type == PromiseType.DATA_EXPLAINER
