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


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m studio")
    sub = ap.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validate", help="check every channel, route and package")
    v.add_argument("--root", default=str(STUDIO_ROOT), help="studio folder (default: this repo's)")
    v.set_defaults(func=_validate)
    args = ap.parse_args(argv)
    return args.func(args)
