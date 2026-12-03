"""Tests for atelier staging (roadmap M3a).

Each render attempt must get its own fresh staging directory, so that:
- files deleted from the project do not linger in staging,
- a source file with an older mtime still replaces the staged copy,
- two projects with the same entry layout never share a staging dir,
- cleanup removes only directories the tool created.
"""
from __future__ import annotations

import os
from pathlib import Path

import pytest

from tools.video.video_compose import VideoCompose


@pytest.fixture
def tool() -> VideoCompose:
    return VideoCompose()


def _project(root: Path, slug: str, files: dict[str, str]) -> Path:
    proj = root / "projects" / slug / "remotion"
    for rel, text in files.items():
        p = proj / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text)
    return proj / "index.tsx"


@pytest.fixture
def composer(tmp_path: Path) -> Path:
    d = tmp_path / "repo" / "remotion-composer"
    d.mkdir(parents=True)
    return d


def test_deleted_source_file_does_not_survive(tool, tmp_path, composer):
    entry = _project(tmp_path, "ep1", {"index.tsx": "a", "old.tsx": "x"})
    first = tool._stage_atelier_project(entry, composer)
    assert (first.parent / "old.tsx").exists()
    tool._cleanup_atelier_stage(first, composer)

    (entry.parent / "old.tsx").unlink()
    second = tool._stage_atelier_project(entry, composer)
    assert not (second.parent / "old.tsx").exists()


def test_older_mtime_source_still_replaces_staged_copy(tool, tmp_path, composer):
    entry = _project(tmp_path, "ep1", {"index.tsx": "new"})
    staged = tool._stage_atelier_project(entry, composer)
    # Without cleanup (e.g. a crash), a later attempt must still use the source.
    entry.write_text("restored-old")
    os.utime(entry, (1, 1))
    again = tool._stage_atelier_project(entry, composer)
    assert again.read_text() == "restored-old"
    assert staged.read_text() == "new"  # earlier attempt left untouched


def test_two_projects_with_same_layout_do_not_collide(tool, tmp_path, composer):
    a = _project(tmp_path / "a", "ep1", {"index.tsx": "A"})
    b = _project(tmp_path / "b", "ep1", {"index.tsx": "B"})
    sa = tool._stage_atelier_project(a, composer)
    sb = tool._stage_atelier_project(b, composer)
    assert sa.parent != sb.parent
    assert sa.read_text() == "A" and sb.read_text() == "B"


def test_staging_dir_sits_at_same_depth_as_before(tool, tmp_path, composer):
    entry = _project(tmp_path, "ep1", {"index.tsx": "a"})
    staged = tool._stage_atelier_project(entry, composer)
    # remotion-composer/projects/<dir>/index.tsx keeps ../../src imports working
    assert staged.parent.parent == composer / "projects"


def test_slug_uses_last_projects_segment(tool, tmp_path, composer):
    # The repo itself may sit under a folder called "projects".
    entry = _project(tmp_path / "projects" / "MyRepo", "the-road-home", {"index.tsx": "a"})
    staged = tool._stage_atelier_project(entry, composer)
    assert "the-road-home" in staged.parent.name
    assert "MyRepo" not in staged.parent.name


def test_cleanup_removes_only_tool_created_dirs(tool, tmp_path, composer):
    hand = composer / "projects" / "hand-made"
    hand.mkdir(parents=True)
    (hand / "index.tsx").write_text("keep")
    tool._cleanup_atelier_stage(hand / "index.tsx", composer)
    assert (hand / "index.tsx").exists()

    entry = _project(tmp_path, "ep1", {"index.tsx": "a"})
    staged = tool._stage_atelier_project(entry, composer)
    tool._cleanup_atelier_stage(staged, composer)
    assert not staged.parent.exists()


@pytest.mark.parametrize("render_fails", [False, True])
def test_render_removes_its_staging_dir(tool, tmp_path, monkeypatch, render_fails):
    import tools.video.video_compose as vc

    repo = tmp_path / "repo"
    composer = repo / "remotion-composer"
    (composer / "node_modules").mkdir(parents=True)
    fake_file = repo / "tools" / "video" / "video_compose.py"
    fake_file.parent.mkdir(parents=True)
    monkeypatch.setattr(vc, "__file__", str(fake_file))

    entry = _project(tmp_path / "outside", "ep1", {"index.tsx": "a"})
    seen = {}

    def fake_run(cmd, timeout=None, cwd=None):
        seen["entry"] = Path(cmd[3])
        assert seen["entry"].exists()
        if render_fails:
            raise RuntimeError("boom")

    monkeypatch.setattr(tool, "run_command", fake_run)
    monkeypatch.setattr(tool, "_append_remotion_browser_executable", lambda c, i: None)
    tool._render_via_atelier(
        {"output_path": str(tmp_path / "out.mp4")},
        {"bespoke": {"entry": str(entry), "composition_id": "X"}},
    )
    assert not seen["entry"].parent.exists()


def test_missing_props_file_still_removes_staging_dir(tool, tmp_path, monkeypatch):
    import tools.video.video_compose as vc

    repo = tmp_path / "repo"
    composer = repo / "remotion-composer"
    (composer / "node_modules").mkdir(parents=True)
    fake_file = repo / "tools" / "video" / "video_compose.py"
    fake_file.parent.mkdir(parents=True)
    monkeypatch.setattr(vc, "__file__", str(fake_file))
    monkeypatch.setattr(tool, "_append_remotion_browser_executable", lambda c, i: None)

    entry = _project(tmp_path / "outside", "ep1", {"index.tsx": "a"})
    result = tool._render_via_atelier(
        {"output_path": str(tmp_path / "out.mp4")},
        {"bespoke": {"entry": str(entry), "composition_id": "X",
                     "props_path": str(tmp_path / "missing.json")}},
    )
    assert not result.success
    assert [p for p in (composer / "projects").iterdir()] == []
