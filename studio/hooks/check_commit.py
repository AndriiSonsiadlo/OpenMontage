"""Commit check: stop media, very large files and secrets from being committed.

One checker, two ways to run it (doc 11: ergonomics, not a security boundary):
- git pre-commit hook:  python -m studio.hooks.check_commit
- Claude Code PreToolUse hook on Bash:  python -m studio.hooks.check_commit --claude-hook
  (reads the tool call from stdin; only acts on `git commit` commands)

It looks at what is STAGED (the index), not the working files, so a secret
removed from the file but still staged is still caught. Deleted files are
skipped. Messages name the file and the rule, never the matched text.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

MEDIA = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".exr", ".mp4", ".mov", ".wav", ".mp3"}
MAX_BYTES = 10 * 1024 * 1024
SECRETS = [
    ("private key", re.compile(rb"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
    ("GitHub token", re.compile(rb"ghp_[A-Za-z0-9]{36}")),
    ("AWS access key", re.compile(rb"AKIA[0-9A-Z]{16}")),
    ("OpenAI key", re.compile(rb"sk-(proj-)?[A-Za-z0-9_-]{32,}")),
    ("ElevenLabs key", re.compile(rb"sk_[0-9a-f]{48}")),
]
ALLOW_FILE = Path(__file__).with_name("allowed_media.txt")


def _git(repo: Path, *args: str) -> bytes:
    return subprocess.run(["git", *args], cwd=repo, capture_output=True, check=True).stdout


def _allowed(repo: Path) -> set[str]:
    f = repo / "studio" / "hooks" / "allowed_media.txt"
    if not f.exists():
        return set()
    return {l.strip() for l in f.read_text().splitlines() if l.strip() and not l.startswith("#")}


def staged_problems(repo: Path) -> list[str]:
    repo = Path(repo)
    out = _git(repo, "diff", "--cached", "--name-status", "-z", "--diff-filter=ACMR")
    parts = [p.decode() for p in out.split(b"\0") if p]
    paths, i = [], 0
    while i < len(parts):
        status = parts[i]
        if status[0] in "RC":
            paths.append(parts[i + 2]); i += 3
        else:
            paths.append(parts[i + 1]); i += 2
    allowed = _allowed(repo)
    problems = []
    for path in paths:
        if path not in allowed:
            if Path(path).suffix.lower() in MEDIA:
                problems.append(f"{path}: media file (keep media in the media store; list fixtures in studio/hooks/allowed_media.txt)")
            size = int(_git(repo, "cat-file", "-s", f":{path}").strip())
            if size > MAX_BYTES:
                problems.append(f"{path}: larger than 10 MiB")
        blob = _git(repo, "show", f":{path}")
        for name, rx in SECRETS:
            if rx.search(blob):
                problems.append(f"{path}: looks like it contains a {name}")
    return problems


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    repo = Path(_git(Path.cwd(), "rev-parse", "--show-toplevel").decode().strip())
    if "--claude-hook" in argv:
        try:
            call = json.load(sys.stdin)
        except ValueError:
            return 0
        command = (call.get("tool_input") or {}).get("command", "")
        if not re.search(r"\bgit\b[^|;&]*\bcommit\b", command):
            return 0
        problems = staged_problems(repo)
        if problems:
            print("Commit blocked by studio commit check:\n" + "\n".join(problems), file=sys.stderr)
            return 2  # Claude Code: block the tool call, show stderr to the agent
        return 0
    problems = staged_problems(repo)
    for p in problems:
        print(f"BLOCKED  {p}", file=sys.stderr)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
