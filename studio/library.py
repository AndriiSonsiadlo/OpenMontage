"""Library packages: reusable assets (characters, voices, places, ...).

Each version lives at
  studio/channels/<channel>/library/<kind>/<name>/<version>/package.yaml
(or studio/shared/library/...). Its ref is `<channel>:<kind>:<name>@<version>`.

State is NOT stored in the package. It comes from the owner's event file
studio/events/<channel>.jsonl:
- no event              -> candidate
- "approved"            -> approved
- later "deprecated"    -> deprecated (old pins still work, no new use)
- "revoked" at any time -> revoked (blocks all use)
Each event names the exact content fingerprint it approved. If the package
is edited afterwards, its fingerprint no longer matches and the checker
reports it.

Spec: research/specs/library-package-spec.md.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Any

import yaml

REF_RE = re.compile(
    r"^(?P<channel>[a-z][a-z0-9-]{1,31}|shared):(?P<kind>[a-z]+):(?P<name>[a-z0-9][a-z0-9-]*)@(?P<version>[1-9][0-9]*)$"
)


def parse_ref(ref: str) -> dict[str, str]:
    m = REF_RE.match(ref or "")
    if not m:
        raise ValueError(f"not a library ref: {ref!r}")
    return m.groupdict()


def package_path(studio: Path, ref: str) -> Path:
    r = parse_ref(ref)
    base = Path(studio) / ("shared" if r["channel"] == "shared" else f"channels/{r['channel']}")
    return base / "library" / r["kind"] / r["name"] / r["version"] / "package.yaml"


def content_digest(package: dict[str, Any]) -> str:
    """Fingerprint of a package's content, as `sha256:<hex>`.

    Key order and YAML formatting do not matter: the data is written as
    JSON with sorted keys and no extra spaces, then hashed. The sorted list
    of its media fingerprints is part of the data, so new media means a new
    fingerprint.
    """
    media = sorted(m.get("ref", "") for m in package.get("media") or [])
    body = json.dumps({"package": package, "media": media}, sort_keys=True,
                      separators=(",", ":"), ensure_ascii=False)
    return "sha256:" + hashlib.sha256(body.encode("utf-8")).hexdigest()


def read_events(studio: Path, channel: str) -> list[dict[str, Any]]:
    path = Path(studio) / "events" / f"{channel}.jsonl"
    if not path.exists():
        return []
    events = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            events.append(json.loads(line))
    return events


def package_state(studio: Path, ref: str) -> str:
    """candidate, approved, deprecated or revoked (from owner events)."""
    channel = parse_ref(ref)["channel"]
    state = "candidate"
    for e in read_events(studio, channel):
        if e.get("subject") != ref:
            continue
        if e.get("event") == "revoked":
            return "revoked"
        if e.get("event") == "approved":
            state = "approved"
        elif e.get("event") == "deprecated" and state == "approved":
            state = "deprecated"
    return state


def approved_digest(studio: Path, ref: str) -> str | None:
    """The fingerprint the owner approved for this ref, if any."""
    channel = parse_ref(ref)["channel"]
    found = None
    for e in read_events(studio, channel):
        if e.get("subject") == ref and e.get("event") == "approved":
            found = e.get("content_digest")
    return found


def iter_packages(studio: Path):
    studio = Path(studio)
    roots = [studio / "shared" / "library"] + sorted((studio / "channels").glob("*/library"))
    for root in roots:
        if root.is_dir():
            yield from sorted(root.glob("*/*/*/package.yaml"))


def expected_ref(studio: Path, path: Path) -> str:
    """The ref a package file must have, worked out from its folder."""
    rel = path.relative_to(studio).parts
    if rel[0] == "shared":
        channel, kind, name, ver = "shared", rel[2], rel[3], rel[4]
    else:
        channel, kind, name, ver = rel[1], rel[3], rel[4], rel[5]
    return f"{channel}:{kind}:{name}@{ver}"


def validate_packages(studio: Path, schema_errors) -> list[str]:
    """Check every package. `schema_errors(data, name, where)` comes from validate.py."""
    from studio.media import MediaError, ref_path

    studio = Path(studio)
    errors: list[str] = []
    for path in iter_packages(studio):
        where = str(path.relative_to(studio))
        try:
            data = yaml.safe_load(path.read_text(encoding="utf-8"))
        except yaml.YAMLError as e:
            errors.append(f"{where}: cannot read: {e}")
            continue
        if not isinstance(data, dict):
            errors.append(f"{where}: must be a mapping")
            continue
        errors += schema_errors(data, "library_package", where)
        want = expected_ref(studio, path)
        if data.get("ref") != want:
            errors.append(f"{where}: ref '{data.get('ref')}' does not match its folder (expected '{want}')")
            continue
        approved = approved_digest(studio, want)
        if approved and approved != content_digest(data):
            errors.append(
                f"{where}: changed after approval (approved {approved}, now {content_digest(data)}); "
                "make a new version instead"
            )
        for m in data.get("media") or []:
            try:
                ref_path(m.get("ref", ""))
            except MediaError:
                errors.append(f"{where}: media {m.get('ref')} is not in the media store")
    for events_file in sorted((studio / "events").glob("*.jsonl")) if (studio / "events").is_dir() else []:
        for i, line in enumerate(events_file.read_text(encoding="utf-8").splitlines(), 1):
            if not line.strip():
                continue
            try:
                ev = json.loads(line)
            except ValueError as e:
                errors.append(f"events/{events_file.name}:{i}: not JSON: {e}")
                continue
            errors += schema_errors(ev, "event", f"events/{events_file.name}:{i}")
    return errors


def check_default_refs(studio: Path, channel_id: str, defaults: dict, where: str) -> list[str]:
    """Channel defaults may only point at approved packages of this channel or shared."""
    errors = []
    for group, refs in (defaults or {}).items():
        for ref in refs or []:
            try:
                r = parse_ref(ref)
            except ValueError as e:
                errors.append(f"{where}: defaults/{group}: {e}")
                continue
            if r["channel"] not in (channel_id, "shared"):
                errors.append(f"{where}: defaults/{group}: '{ref}' belongs to another channel")
                continue
            if not package_path(studio, ref).exists():
                errors.append(f"{where}: defaults/{group}: '{ref}' has no package file")
                continue
            state = package_state(studio, ref)
            if state != "approved":
                errors.append(f"{where}: defaults/{group}: '{ref}' is {state}, not approved")
    return errors
