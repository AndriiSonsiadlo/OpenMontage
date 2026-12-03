"""Continuity check between adjacent shots (finding F07).

Reads the project's `studio/continuity.json`:
  {"shots": {"order": [shot ids...],
             "<shot>": {"location", "light", "screen_direction",
                        "characters": {"<id>": {"wardrobe", "props": {"<prop>": "left|right|none"}}},
                        "intended_changes": ["<character> wardrobe", "light", ...]}}}
and `studio/takes.jsonl` (one JSON per take, with shot_id and model_reported).

For each pair of adjacent shots it reports, unless listed in the second
shot's intended_changes: a different location, light or screen direction;
a character's wardrobe change; a prop moving to the other hand; and a
change of model between the two shots (always reported).
The read-only continuity reviewer agent adds judgement on top of this.
"""
from __future__ import annotations

import json
from pathlib import Path


def _models_by_shot(project_dir: Path) -> dict[str, set[str]]:
    out: dict[str, set[str]] = {}
    path = project_dir / "studio" / "takes.jsonl"
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.strip():
                t = json.loads(line)
                if t.get("shot_id") and t.get("model_reported"):
                    out.setdefault(t["shot_id"], set()).add(t["model_reported"])
    return out


def check_continuity(project_dir: Path) -> list[dict]:
    project_dir = Path(project_dir)
    data = json.loads((project_dir / "studio" / "continuity.json").read_text(encoding="utf-8"))
    shots = data.get("shots") or {}
    order = shots.get("order") or []
    models = _models_by_shot(project_dir)
    findings: list[dict] = []

    def add(a, b, kind, detail, severity="MAJOR"):
        findings.append({"shots": [a, b], "kind": kind, "detail": detail, "severity": severity})

    for a, b in zip(order, order[1:]):
        A, B = shots.get(a) or {}, shots.get(b) or {}
        intended = set(B.get("intended_changes") or [])
        for key in ("location", "light", "screen_direction"):
            if key in A and key in B and A[key] != B[key] and key not in intended:
                add(a, b, key, f"{key} changes from {A[key]!r} to {B[key]!r}")
        for cid, ca in (A.get("characters") or {}).items():
            cb = (B.get("characters") or {}).get(cid)
            if not cb:
                continue
            if ca.get("wardrobe") != cb.get("wardrobe") and f"{cid} wardrobe" not in intended:
                add(a, b, "wardrobe", f"{cid}: wardrobe {ca.get('wardrobe')!r} -> {cb.get('wardrobe')!r}")
            for prop, hand in (ca.get("props") or {}).items():
                hb = (cb.get("props") or {}).get(prop)
                if hb is not None and hb != hand and f"{cid} {prop}" not in intended:
                    add(a, b, "prop_hand", f"{cid}: {prop} moves from {hand} hand to {hb} hand")
        ma, mb = models.get(a, set()), models.get(b, set())
        if ma and mb and ma != mb:
            add(a, b, "model_switch", f"model changes from {sorted(ma)} to {sorted(mb)}")
    return findings
