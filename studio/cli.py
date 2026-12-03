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
    args = ap.parse_args(argv)
    return args.func(args)
