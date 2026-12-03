"""M4 slice 6: repair a decision log whose entries use unknown categories."""
from __future__ import annotations

import json
from pathlib import Path

from schemas.artifacts import validate_artifact
from studio.repair import repair_decision_log


def _log(tmp_path: Path) -> Path:
    good = {"decision_id": "d1", "stage": "proposal", "category": "voice_selection", "subject": "Narrator",
            "options_considered": [{"option_id": "jon", "label": "Jon", "score": 1, "reason": "warm"}],
            "selected": "jon", "reason": "owner pick"}
    bad = dict(good, decision_id="d2", category="ending", subject="Ending")
    p = tmp_path / "proj" / "decision_log.json"
    p.parent.mkdir()
    p.write_text(json.dumps({"version": "1.0", "project_id": "proj", "decisions": [good, bad]}))
    return p


def test_repair_moves_unknown_categories_out(tmp_path):
    p = _log(tmp_path)
    original = p.read_text()
    report = repair_decision_log(p.parent)
    fixed = json.loads(p.read_text())
    validate_artifact("decision_log", fixed)
    assert [d["decision_id"] for d in fixed["decisions"]] == ["d1"]
    side = json.loads((p.parent / "studio" / "editorial_decisions.json").read_text())
    assert [d["decision_id"] for d in side["decisions"]] == ["d2"]
    archived = list((p.parent / "studio" / "archive").glob("decision_log.original*.json"))
    assert len(archived) == 1 and archived[0].read_text() == original
    assert report["moved"] == ["d2"]


def test_repair_twice_changes_nothing(tmp_path):
    p = _log(tmp_path)
    repair_decision_log(p.parent)
    after_first = p.read_text()
    report = repair_decision_log(p.parent)
    assert report["moved"] == [] and p.read_text() == after_first
    assert len(list((p.parent / "studio" / "archive").glob("*"))) == 1
