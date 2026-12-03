"""M5: the commit check. Both entry points (git hook, Claude hook) run the same cases."""
from __future__ import annotations

import io
import json
import subprocess
from pathlib import Path

import pytest

from studio.hooks import check_commit as cc

FAKE_GH = "ghp_" + "a" * 36


@pytest.fixture
def repo(tmp_path, monkeypatch):
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    monkeypatch.chdir(tmp_path)
    return tmp_path


def stage(repo: Path, name: str, data: bytes):
    (repo / name).parent.mkdir(parents=True, exist_ok=True)
    (repo / name).write_bytes(data)
    subprocess.run(["git", "add", name], cwd=repo, check=True)


def both(monkeypatch):
    git_rc = cc.main([])
    monkeypatch.setattr("sys.stdin", io.StringIO(json.dumps({"tool_input": {"command": "git commit -m x"}})))
    claude_rc = cc.main(["--claude-hook"])
    return git_rc, claude_rc


def test_clean_commit_passes(repo, monkeypatch):
    stage(repo, "a.py", b"print(1)\n")
    assert both(monkeypatch) == (0, 0)


@pytest.mark.parametrize("name,data", [
    ("pic.PNG", b"x"),
    ("big.bin", b"0" * (10 * 1024 * 1024 + 1)),
    ("conf.py", FAKE_GH.encode()),
    ("k.txt", b"-----BEGIN RSA " + b"PRIVATE KEY-----\n"),
])
def test_blocked_by_both_hooks(repo, monkeypatch, name, data):
    stage(repo, name, data)
    assert both(monkeypatch) == (1, 2)


def test_secret_removed_only_from_working_tree_is_still_caught(repo, monkeypatch):
    stage(repo, "conf.py", FAKE_GH.encode())
    (repo / "conf.py").write_text("clean\n")
    assert both(monkeypatch) == (1, 2)


def test_message_never_shows_the_secret(repo, capsys):
    stage(repo, "conf.py", FAKE_GH.encode())
    cc.main([])
    assert FAKE_GH not in capsys.readouterr().err


def test_allowed_fixture_passes(repo, monkeypatch):
    stage(repo, "studio/hooks/allowed_media.txt", b"fx/frame.png\n")
    stage(repo, "fx/frame.png", b"x")
    assert both(monkeypatch) == (0, 0)


def test_claude_hook_ignores_other_commands(repo, monkeypatch):
    stage(repo, "pic.png", b"x")
    monkeypatch.setattr("sys.stdin", io.StringIO(json.dumps({"tool_input": {"command": "git status"}})))
    assert cc.main(["--claude-hook"]) == 0
