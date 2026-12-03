"""M5: continuity check between adjacent shots (finding F07).
The negative fixture must produce BOTH findings: a prop that changes hands
and a model switch between adjacent shots."""
from __future__ import annotations

import json
from pathlib import Path

from studio.continuity import check_continuity


def _project(tmp_path: Path, shots: dict, takes: list) -> Path:
    p = tmp_path / "ep"
    (p / "studio").mkdir(parents=True)
    (p / "studio" / "continuity.json").write_text(json.dumps({"shots": shots}))
    (p / "studio" / "takes.jsonl").write_text("\n".join(json.dumps(t) for t in takes))
    return p


GOOD = {
    "order": ["s1", "s2"],
    "s1": {"location": "estate", "light": "golden", "characters": {"father": {"wardrobe": "default", "props": {"goblet": "right"}}}},
    "s2": {"location": "estate", "light": "golden", "characters": {"father": {"wardrobe": "default", "props": {"goblet": "right"}}}},
}
TAKES_SAME = [{"asset_id": "a1", "shot_id": "s1", "model_reported": "kit@7aff63f"},
              {"asset_id": "a2", "shot_id": "s2", "model_reported": "kit@7aff63f"}]


def test_clean_shots_have_no_findings(tmp_path):
    assert check_continuity(_project(tmp_path, GOOD, TAKES_SAME)) == []


def test_negative_fixture_reports_prop_hand_and_model_switch(tmp_path):
    shots = json.loads(json.dumps(GOOD))
    shots["s2"]["characters"]["father"]["props"]["goblet"] = "left"
    takes = [TAKES_SAME[0], dict(TAKES_SAME[1], model_reported="kling-3")]
    findings = check_continuity(_project(tmp_path, shots, takes))
    kinds = sorted(f["kind"] for f in findings)
    assert kinds == ["model_switch", "prop_hand"]


def test_intended_change_is_not_a_finding(tmp_path):
    shots = json.loads(json.dumps(GOOD))
    shots["s2"]["characters"]["father"]["wardrobe"] = "robe"
    shots["s2"]["intended_changes"] = ["father wardrobe"]
    assert check_continuity(_project(tmp_path, shots, TAKES_SAME)) == []


def test_unintended_wardrobe_and_light_change_are_findings(tmp_path):
    shots = json.loads(json.dumps(GOOD))
    shots["s2"]["characters"]["father"]["wardrobe"] = "robe"
    shots["s2"]["light"] = "night"
    kinds = sorted(f["kind"] for f in check_continuity(_project(tmp_path, shots, TAKES_SAME)))
    assert kinds == ["light", "wardrobe"]
