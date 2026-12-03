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


def _projects_dir() -> Path:
    from lib.paths import PROJECTS_DIR
    import os

    return Path(os.environ.get("OPENMONTAGE_PROJECTS_DIR") or PROJECTS_DIR)


def _new_episode(args: argparse.Namespace) -> int:
    """Start an episode for ONE channel: create the project with the
    channel's pipeline and playbook, and write an intake record."""
    import json
    from datetime import datetime, timezone

    import yaml

    from lib.checkpoint import init_project

    channel_file = STUDIO_ROOT / "channels" / args.channel / "channel.yaml"
    if not channel_file.exists():
        print(f"ERROR  no channel '{args.channel}'")
        return 1
    if not args.id.startswith(args.channel + "-"):
        print(f"ERROR  episode id must start with '{args.channel}-' (got '{args.id}')")
        return 1
    ch = yaml.safe_load(channel_file.read_text(encoding="utf-8"))
    fmt = (ch.get("formats") or {}).get(args.format)
    if not fmt:
        print(f"ERROR  channel '{args.channel}' has no format '{args.format}'")
        return 1
    if ch.get("status") == "retired":
        print(f"ERROR  channel '{args.channel}' is retired")
        return 1
    pipeline = fmt["workflows"][0]
    root = _projects_dir()
    if (root / args.id).exists():
        print(f"ERROR  project '{args.id}' already exists in {root}")
        return 1
    proj = init_project(args.id, title=args.title, pipeline_type=pipeline, pipeline_dir=root,
                        style_playbook=ch.get("playbook"), series=args.channel)
    proj = Path(proj).parent if Path(proj).is_file() else Path(proj)
    intake = {
        "channel_id": args.channel,
        "format": args.format,
        "pipeline": pipeline,
        "playbook": ch.get("playbook"),
        "defaults": ch.get("defaults") or {},
        "docs": {k: f"studio/channels/{args.channel}/{v}" for k, v in (ch.get("docs") or {}).items()},
        "kit": ch.get("kit"),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "note": "Nothing is pinned yet. The episode lock is written when the owner approves the proposal.",
    }
    (proj / "studio").mkdir(parents=True, exist_ok=True)
    (proj / "studio" / "intake.json").write_text(json.dumps(intake, indent=2), encoding="utf-8")
    print(f"created {proj}")
    print(f"pipeline {pipeline}, playbook {ch.get('playbook')}, series {args.channel}")
    return 0


def _lease(args: argparse.Namespace) -> int:
    from lib import project_lock as pl

    root = _projects_dir()
    try:
        if args.lease_cmd == "take":
            lease = pl.acquire_stage_lease(root, args.project, args.stage, args.session,
                                           force=args.force, reason=args.reason)
            print(f"lease_id={lease['lease_id']} stage={args.stage} session={args.session} (30 min, renewed by each write)")
        elif args.lease_cmd == "renew":
            pl.renew_stage_lease(root, args.project, args.session, args.lease)
            print("renewed")
        elif args.lease_cmd == "release":
            pl.release_stage_lease(root, args.project, args.session, args.lease)
            print("released")
        else:
            print(pl.read_lease(root, args.project) or "no lease")
    except (pl.ProjectBusy, pl.LeaseLost, ValueError) as e:
        print(f"ERROR  {e}")
        return 1
    return 0


def _continuity(args: argparse.Namespace) -> int:
    from studio.continuity import check_continuity

    findings = check_continuity(Path(args.project))
    for f in findings:
        print(f"{f['severity']:8} {f['shots'][0]} -> {f['shots'][1]}  {f['kind']}: {f['detail']}")
    print("no findings" if not findings else f"{len(findings)} finding(s)")
    return 0 if not findings else 1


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
    ne = sub.add_parser("new-episode", help="start an episode for one channel")
    ne.add_argument("--channel", required=True)
    ne.add_argument("--format", required=True, choices=["short", "long"])
    ne.add_argument("--id", required=True, help="project id, must start with '<channel>-'")
    ne.add_argument("--title", required=True)
    ne.set_defaults(func=_new_episode)
    le = sub.add_parser("lease", help="take, renew, release or show a project's stage lease")
    lsub2 = le.add_subparsers(dest="lease_cmd", required=True)
    lt = lsub2.add_parser("take")
    lt.add_argument("project")
    lt.add_argument("--stage", required=True)
    lt.add_argument("--session", required=True)
    lt.add_argument("--force", action="store_true")
    lt.add_argument("--reason")
    for name in ("renew", "release"):
        x = lsub2.add_parser(name)
        x.add_argument("project")
        x.add_argument("--session", required=True)
        x.add_argument("--lease", required=True)
    sh = lsub2.add_parser("show")
    sh.add_argument("project")
    le.set_defaults(func=_lease)
    co = sub.add_parser("continuity", help="check adjacent shots for continuity breaks")
    co.add_argument("project")
    co.set_defaults(func=_continuity)
    args = ap.parse_args(argv)
    return args.func(args)
