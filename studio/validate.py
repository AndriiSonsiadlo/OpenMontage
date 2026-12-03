"""Check the studio data: channels and the paid-route table.

Each check returns plain-text error messages. An empty list means valid.
Rules come from research/specs/channel-config-spec.md.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import jsonschema
import yaml

REPO = Path(__file__).resolve().parent.parent
SCHEMAS = Path(__file__).resolve().parent / "schemas"
SECRET_KEY = re.compile(r"(key|token|secret|password)", re.IGNORECASE)


def _schema(name: str) -> dict:
    return json.loads((SCHEMAS / f"{name}.schema.json").read_text(encoding="utf-8"))


def _schema_errors(data: Any, name: str, where: str) -> list[str]:
    validator = jsonschema.Draft202012Validator(_schema(name))
    out = []
    for err in sorted(validator.iter_errors(data), key=lambda e: list(e.path)):
        path = "/".join(str(p) for p in err.path) or "(top)"
        out.append(f"{where}: {path}: {err.message}")
    return out


def _secret_keys(data: Any, path: str = "") -> list[str]:
    found = []
    if isinstance(data, dict):
        for k, v in data.items():
            here = f"{path}/{k}" if path else str(k)
            if SECRET_KEY.search(str(k)):
                found.append(here)
            found += _secret_keys(v, here)
    elif isinstance(data, list):
        for i, v in enumerate(data):
            found += _secret_keys(v, f"{path}/{i}")
    return found


def _load_yaml(path: Path, errors: list[str]) -> Any:
    try:
        return yaml.safe_load(path.read_text(encoding="utf-8"))
    except (OSError, yaml.YAMLError) as e:
        errors.append(f"{path}: cannot read: {e}")
        return None


def load_routes(root: Path, errors: list[str]) -> dict:
    path = root / "routes.yaml"
    if not path.exists():
        errors.append(f"{path}: missing")
        return {}
    data = _load_yaml(path, errors)
    if data is None:
        return {}
    errors += _schema_errors(data, "routes", "routes.yaml")
    return (data or {}).get("routes") or {}


def validate_channel(folder: Path, routes: dict) -> list[str]:
    errors: list[str] = []
    path = folder / "channel.yaml"
    where = f"channels/{folder.name}/channel.yaml"
    if not path.exists():
        return [f"{where}: missing"]
    data = _load_yaml(path, errors)
    if not isinstance(data, dict):
        return errors or [f"{where}: must be a mapping"]

    schema_errs = _schema_errors(data, "channel", where)
    errors += schema_errs

    for key in _secret_keys(data):
        errors.append(f"{where}: {key}: looks like a secret; secrets never go in channel files")

    if data.get("id") != folder.name:
        errors.append(f"{where}: id '{data.get('id')}' must equal the folder name '{folder.name}'")

    for doc_key, doc_name in (data.get("docs") or {}).items():
        if not (folder / doc_name).exists():
            errors.append(f"{where}: docs/{doc_key}: file '{doc_name}' not found in the channel folder")

    for fmt, spec in (data.get("formats") or {}).items():
        for wf in (spec or {}).get("workflows") or []:
            if not (REPO / "pipeline_defs" / f"{wf}.yaml").exists():
                errors.append(f"{where}: formats/{fmt}: workflow '{wf}' not found in pipeline_defs/")

    playbook = data.get("playbook")
    if playbook:
        try:
            from styles.playbook_loader import load_playbook

            load_playbook(playbook)
        except Exception as e:  # missing file or schema failure
            errors.append(f"{where}: playbook '{playbook}' does not load: {e}")

    from studio.library import check_default_refs

    errors += check_default_refs(folder.parent.parent, folder.name, data.get("defaults") or {}, where)

    kit = (data.get("kit") or {}).get("path")
    if kit and not (REPO / kit).exists():
        errors.append(f"{where}: kit/path '{kit}' not found")

    for i, r in enumerate(data.get("generation_routes") or []):
        rid = r.get("route_id")
        if rid not in routes:
            errors.append(f"{where}: generation_routes/{i}: route '{rid}' is not in studio/routes.yaml")
            continue
        own = r.get("ceiling_usd_per_call")
        top = routes[rid].get("ceiling_usd_per_call")
        if own is not None and top is not None and own > top:
            errors.append(
                f"{where}: generation_routes/{i}: ceiling {own} is above the studio ceiling {top}; "
                "a channel may only narrow a route"
            )
    return errors


def validate_studio(root: Path) -> list[str]:
    """Check everything under one studio folder. Returns all error messages."""
    root = Path(root)
    errors: list[str] = []
    routes = load_routes(root, errors)
    channels = root / "channels"
    if not channels.is_dir():
        return errors + [f"{channels}: missing"]
    for folder in sorted(p for p in channels.iterdir() if p.is_dir()):
        errors += validate_channel(folder, routes)

    from studio.library import validate_packages

    errors += validate_packages(root, _schema_errors)
    return errors
