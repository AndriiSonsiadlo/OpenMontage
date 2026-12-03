"""Repair a project's decision log so it passes the standard format check.

Some pilot decisions used categories the standard format does not allow
(for example "ending" or "transitions"). The repair:
1. Keeps the original file untouched in studio/archive/.
2. Moves the entries with unknown categories to
   studio/editorial_decisions.json (spec: episode-manifest-spec.md).
3. Leaves decision_log.json with only valid entries.
Running it again changes nothing.
"""
from __future__ import annotations

import json
import os
import shutil
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent


def _allowed_categories() -> set[str]:
    schema = json.loads((REPO / "schemas/artifacts/decision_log.schema.json").read_text(encoding="utf-8"))

    def find(o):
        if isinstance(o, dict):
            if "category" in (o.get("properties") or {}):
                return set(o["properties"]["category"].get("enum", []))
            for v in o.values():
                r = find(v)
                if r:
                    return r
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r:
                    return r
        return None

    return find(schema) or set()


def _write(path: Path, data: dict) -> None:
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, indent=2), encoding="utf-8")
    os.replace(tmp, path)


def _repair_decision_log_unlocked(project_dir: Path) -> dict:
    project_dir = Path(project_dir)
    log_path = project_dir / "decision_log.json"
    log = json.loads(log_path.read_text(encoding="utf-8"))
    allowed = _allowed_categories()
    keep = [d for d in log.get("decisions", []) if d.get("category") in allowed]
    move = [d for d in log.get("decisions", []) if d.get("category") not in allowed]
    if not move:
        return {"moved": [], "kept": len(keep)}

    archive = project_dir / "studio" / "archive"
    archive.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    shutil.copy2(log_path, archive / f"decision_log.original-{stamp}.json")

    side_path = project_dir / "studio" / "editorial_decisions.json"
    side = (json.loads(side_path.read_text(encoding="utf-8")) if side_path.exists()
            else {"version": "1.0", "project_id": log.get("project_id"), "decisions": []})
    have = {d.get("decision_id") for d in side["decisions"]}
    side["decisions"] += [d for d in move if d.get("decision_id") not in have]
    _write(side_path, side)

    log["decisions"] = keep
    _write(log_path, log)
    return {"moved": [d.get("decision_id") for d in move], "kept": len(keep)}


def repair_decision_log(project_dir: Path, session_id: str | None = None,
                        lease_id: str | None = None) -> dict:
    """Repair the decision log (see _repair_decision_log_unlocked) under the
    project's write lock, respecting another session's stage lease (M3b)."""
    from lib.project_lock import check_write_allowed, project_writer_lock

    project_dir = Path(project_dir)
    with project_writer_lock(project_dir.parent, project_dir.name, timeout=60):
        check_write_allowed(project_dir.parent, project_dir.name, session_id, lease_id)
        return _repair_decision_log_unlocked(project_dir)
