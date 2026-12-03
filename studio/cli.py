"""Command line for the studio layer: `python -m studio <command>`."""
from __future__ import annotations

import argparse
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parent


def _validate(args: argparse.Namespace) -> int:
    from studio.validate import validate_studio

    errors = validate_studio(Path(args.root))
    for e in errors:
        print(f"ERROR  {e}")
    print("OK" if not errors else f"{len(errors)} error(s)")
    return 0 if not errors else 1


def _media(args: argparse.Namespace) -> int:
    from studio import media

    if args.media_cmd == "put":
        for f in args.files:
            print(f"{media.put(Path(f))}  {f}")
        return 0
    if args.media_cmd == "verify":
        problems = media.verify()
        for p in problems:
            print(f"DAMAGED  {p}")
        print("OK" if not problems else f"{len(problems)} damaged file(s)")
        return 0 if not problems else 1
    media.materialize(args.ref, Path(args.dest))
    print(f"copied {args.ref} -> {args.dest}")
    return 0


def _lock(args: argparse.Namespace) -> int:
    from studio.lock import LockError, resolve_lock, verify_lock

    if args.lock_cmd == "resolve":
        try:
            lock = resolve_lock(STUDIO_ROOT, Path(args.project), args.channel, args.format,
                                args.refs, reason=args.reason, allow_dirty=args.allow_dirty)
        except LockError as e:
            print(f"ERROR  {e}")
            return 1
        print(f"wrote lock revision {lock['revision']} with {len(lock['pins'])} pin(s)")
        return 0
    if args.lock_cmd == "release-check":
        from studio.lock import release_blockers

        blockers = release_blockers(STUDIO_ROOT, Path(args.project))
        for b in blockers:
            print(f"BLOCKED  {b}")
        print("OK to release" if not blockers else f"{len(blockers)} blocker(s)")
        return 0 if not blockers else 1
    problems = verify_lock(STUDIO_ROOT, Path(args.project))
    for p in problems:
        print(f"ERROR  {p}")
    print("OK" if not problems else f"{len(problems)} problem(s)")
    return 0 if not problems else 1


def _event(args: argparse.Namespace) -> int:
    """Owner-only: record an approval, deprecation, revocation or rejection."""
    import json
    from datetime import datetime, timezone

    import yaml

    from studio import library as lib

    path = lib.package_path(STUDIO_ROOT, args.ref)
    if not path.exists():
        print(f"ERROR  no package for {args.ref}")
        return 1
    digest = lib.content_digest(yaml.safe_load(path.read_text(encoding="utf-8")))
    ev = {"event": args.event, "subject": args.ref, "content_digest": digest,
          "at": datetime.now(timezone.utc).isoformat(), "by": "owner", "statement": args.statement}
    channel = lib.parse_ref(args.ref)["channel"]
    out = STUDIO_ROOT / "events" / f"{channel}.jsonl"
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "a", encoding="utf-8") as f:
        f.write(json.dumps(ev) + "\n")
    print(f"{args.event}: {args.ref} ({digest})")
    return 0


def _repair(args: argparse.Namespace) -> int:
    from studio.repair import repair_decision_log

    r = repair_decision_log(Path(args.project))
    print(f"kept {r['kept']} decision(s); moved {len(r['moved'])} to studio/editorial_decisions.json: {r['moved']}")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m studio")
    sub = ap.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validate", help="check every channel, route and package")
    v.add_argument("--root", default=str(STUDIO_ROOT), help="studio folder (default: this repo's)")
    v.set_defaults(func=_validate)
    m = sub.add_parser("media", help="content-addressed media store (STUDIO_MEDIA_DIR, default ~/studio-data/media)")
    msub = m.add_subparsers(dest="media_cmd", required=True)
    mp = msub.add_parser("put", help="store files, print their refs")
    mp.add_argument("files", nargs="+")
    msub.add_parser("verify", help="re-hash every stored file")
    mm = msub.add_parser("materialize", help="copy a stored file into a project")
    mm.add_argument("ref")
    mm.add_argument("dest")
    m.set_defaults(func=_media)
    lk = sub.add_parser("lock", help="pin the exact library versions an episode uses")
    lsub = lk.add_subparsers(dest="lock_cmd", required=True)
    lr = lsub.add_parser("resolve", help="write a new lock revision")
    lr.add_argument("project", help="project folder")
    lr.add_argument("--channel", required=True)
    lr.add_argument("--format", required=True, choices=["short", "long"])
    lr.add_argument("--reason", help="required for every revision after the first")
    lr.add_argument("--allow-dirty", action="store_true", help="drafts only: allow uncommitted changes")
    lr.add_argument("refs", nargs="*", help="library refs, e.g. goodseed:voice:narrator-jon@1")
    lv = lsub.add_parser("verify", help="check a lock against the library now")
    lv.add_argument("project")
    lc = lsub.add_parser("release-check", help="list what blocks publishing this episode (rights, revocations)")
    lc.add_argument("project")
    lk.set_defaults(func=_lock)
    ev = sub.add_parser("event", help="OWNER ONLY: approve, deprecate, revoke or reject a package")
    ev.add_argument("event", choices=["approved", "deprecated", "revoked", "rejected_review"])
    ev.add_argument("ref")
    ev.add_argument("--statement", required=True, help="why, in one sentence")
    ev.set_defaults(func=_event)
    rp = sub.add_parser("repair-decision-log", help="move invalid decision categories to studio/editorial_decisions.json")
    rp.add_argument("project", help="project folder (the original is archived first)")
    rp.set_defaults(func=_repair)
    args = ap.parse_args(argv)
    return args.func(args)
