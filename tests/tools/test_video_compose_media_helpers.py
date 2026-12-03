"""Edge-case tests for VideoCompose media helpers.

Covers inputs the existing suites do not: bad cut timings, odd file URIs,
relative paths, name clashes during staging, browser path checks, and the
pre-compose gate. No network, ffmpeg, or Remotion needed.
"""

from __future__ import annotations

import logging
from pathlib import Path

import pytest

from tools.video.video_compose import VideoCompose


@pytest.fixture
def tool(monkeypatch):
    monkeypatch.setattr("shutil.which", lambda _: "/usr/bin/npx")
    return VideoCompose()


# --- _cuts_to_cinematic_scenes ---------------------------------------------

def test_cuts_skip_zero_negative_and_unparseable_durations():
    cuts = [
        {"id": "zero", "source": "a.mp4", "in_seconds": 2, "out_seconds": 2},
        {"id": "neg", "source": "a.mp4", "in_seconds": 5, "out_seconds": 1},
        {"id": "bad", "source": "a.mp4", "in_seconds": "x", "out_seconds": 3},
        {"id": "none", "source": "a.mp4", "in_seconds": None, "out_seconds": 3},
        {"id": "no_out", "source": "a.mp4", "in_seconds": 1},
        {"id": "nan", "source": "a.mp4", "in_seconds": 0, "out_seconds": float("nan")},
        {"id": "ok", "source": "a.mp4", "in_seconds": 0, "out_seconds": 2},
    ]
    scenes = VideoCompose._cuts_to_cinematic_scenes(cuts)
    assert [s["id"] for s in scenes] == ["ok"]
    assert scenes[0]["startSeconds"] == 0.0


def test_skipped_cut_does_not_leave_timeline_gap():
    cuts = [
        {"source": "a.mp4", "in_seconds": 0, "out_seconds": 1},
        {"source": "a.mp4", "in_seconds": 3, "out_seconds": 3},
        {"source": "a.mp4", "in_seconds": 0, "out_seconds": 2},
    ]
    scenes = VideoCompose._cuts_to_cinematic_scenes(cuts)
    assert [s["startSeconds"] for s in scenes] == [0.0, 1.0]
    # Fallback ids use the original cut index, not the scene index.
    assert [s["id"] for s in scenes] == ["cut-1", "cut-3"]


def test_tiny_or_zero_speed_is_clamped_to_point_one():
    cuts = [{"source": "a.mp4", "in_seconds": 0, "out_seconds": 1, "speed": 0}]
    scene = VideoCompose._cuts_to_cinematic_scenes(cuts)[0]
    assert scene["playbackRate"] == 0.1
    assert scene["durationSeconds"] == pytest.approx(10.0)


def test_title_cut_with_source_keeps_background_trim():
    cuts = [{"type": "Hero_Title", "source": "bg.mp4", "in_seconds": 1,
             "out_seconds": 3, "title": "Hello"}]
    scene = VideoCompose._cuts_to_cinematic_scenes(cuts)[0]
    assert scene["kind"] == "title"
    assert scene["text"] == "Hello"
    assert scene["backgroundSrc"] == "bg.mp4"
    assert scene["backgroundTrimBeforeSeconds"] == 1.0
    assert scene["backgroundTrimAfterSeconds"] == 3.0


def test_hard_transitions_are_case_insensitive():
    cuts = [{"source": "a.mp4", "in_seconds": 0, "out_seconds": 1,
             "transition_in": "CUT", "transition_out": "None"}]
    scene = VideoCompose._cuts_to_cinematic_scenes(cuts)[0]
    assert scene["fadeInFrames"] == 0
    assert scene["fadeOutFrames"] == 0


def test_infinite_out_seconds_is_rejected():
    cuts = [
        {"source": "a.mp4", "in_seconds": 0, "out_seconds": float("inf")},
        {"source": "a.mp4", "in_seconds": 0, "out_seconds": 1},
    ]
    scenes = VideoCompose._cuts_to_cinematic_scenes(cuts)
    assert all(s["durationSeconds"] != float("inf") for s in scenes)
    assert all(s["startSeconds"] != float("inf") for s in scenes)


def test_scene_ids_are_unique():
    cuts = [
        {"id": "cut-2", "source": "a.mp4", "in_seconds": 0, "out_seconds": 1},
        {"source": "a.mp4", "in_seconds": 0, "out_seconds": 1},
    ]
    ids = [s["id"] for s in VideoCompose._cuts_to_cinematic_scenes(cuts)]
    assert len(ids) == len(set(ids))


# --- _file_uri_to_raw_path / staging of URI forms --------------------------

def test_uppercase_file_scheme_is_staged(tmp_path):
    src = tmp_path / "clip.mp4"
    src.write_bytes(b"x")
    tree = {"src": "FILE://" + str(src)}
    assert VideoCompose._stage_remotion_media(tree, tmp_path / "pub") == 1
    assert tree["src"].endswith("-clip.mp4")


def test_percent_encoded_windows_drive_uri():
    assert VideoCompose._file_uri_to_raw_path("file:///C:/My%20Docs/a.mp4") == "C:/My Docs/a.mp4"


def test_single_slash_file_uri_is_staged(tmp_path):
    src = tmp_path / "clip.mp4"
    src.write_bytes(b"x")
    tree = {"src": "file:" + str(src)}
    assert VideoCompose._stage_remotion_media(tree, tmp_path / "pub") == 1


# --- _stage_remotion_media -------------------------------------------------

def test_same_basename_from_different_dirs_does_not_collide(tmp_path):
    a = tmp_path / "a" / "clip.mp4"
    b = tmp_path / "b" / "clip.mp4"
    for p, data in ((a, b"A"), (b, b"B")):
        p.parent.mkdir()
        p.write_bytes(data)
    pub = tmp_path / "pub"
    tree = {"scenes": [{"src": str(a)}, {"src": str(b)}]}
    assert VideoCompose._stage_remotion_media(tree, pub) == 2
    na, nb = tree["scenes"][0]["src"], tree["scenes"][1]["src"]
    assert na != nb
    assert (pub / na).read_bytes() == b"A"
    assert (pub / nb).read_bytes() == b"B"


def test_relative_path_and_absolute_path_dedupe(tmp_path, monkeypatch):
    src = tmp_path / "clip.mp4"
    src.write_bytes(b"x")
    monkeypatch.chdir(tmp_path)
    tree = {"src": "clip.mp4", "source": str(src)}
    assert VideoCompose._stage_remotion_media(tree, tmp_path / "pub") == 1
    assert tree["src"] == tree["source"]


def test_images_list_is_staged_item_by_item(tmp_path):
    src = tmp_path / "a.png"
    src.write_bytes(b"x")
    tree = {"images": [str(src), "https://x/y.png", str(tmp_path / "missing.png")]}
    assert VideoCompose._stage_remotion_media(tree, tmp_path / "pub") == 1
    assert tree["images"][0].endswith("-a.png")
    assert tree["images"][1] == "https://x/y.png"
    assert tree["images"][2] == str(tmp_path / "missing.png")


def test_directory_path_is_not_staged(tmp_path):
    tree = {"src": str(tmp_path)}
    pub = tmp_path / "pub"
    assert VideoCompose._stage_remotion_media(tree, pub) == 0
    assert not pub.exists()


def test_non_string_media_values_are_left_alone(tmp_path):
    tree = {"src": None, "source": 3, "images": [], "backgroundSrc": ""}
    assert VideoCompose._stage_remotion_media(tree, tmp_path / "pub") == 0
    assert tree == {"src": None, "source": 3, "images": [], "backgroundSrc": ""}


# --- _mirror_public_dir ----------------------------------------------------

def test_mirror_falls_back_to_copy_when_symlink_fails(tmp_path, monkeypatch):
    src_root = tmp_path / "public"
    (src_root / "sub").mkdir(parents=True)
    (src_root / "sub" / "x.png").write_bytes(b"x")
    (src_root / "y.png").write_bytes(b"y")

    def no_symlink(self, *a, **k):
        raise OSError("symlinks not allowed")

    monkeypatch.setattr(Path, "symlink_to", no_symlink)
    stage = tmp_path / "stage"
    VideoCompose._mirror_public_dir(src_root, stage)
    assert (stage / "y.png").read_bytes() == b"y"
    assert (stage / "sub" / "x.png").read_bytes() == b"x"
    assert not (stage / "y.png").is_symlink()


def test_mirror_skips_dangling_symlink_already_in_stage(tmp_path):
    src_root = tmp_path / "public"
    src_root.mkdir()
    (src_root / "a.png").write_bytes(b"a")
    stage = tmp_path / "stage"
    stage.mkdir()
    (stage / "a.png").symlink_to(tmp_path / "gone.png")
    VideoCompose._mirror_public_dir(src_root, stage)
    assert (stage / "a.png").is_symlink()
    assert not (stage / "a.png").exists()


# --- _append_remotion_browser_executable -----------------------------------

def test_browser_executable_rejects_directory(tmp_path):
    cmd: list[str] = []
    with pytest.raises(ValueError):
        VideoCompose._append_remotion_browser_executable(
            cmd, {"remotion_browser_executable": str(tmp_path)})
    assert cmd == []


def test_browser_executable_expands_home(tmp_path, monkeypatch):
    monkeypatch.setenv("HOME", str(tmp_path))
    exe = tmp_path / "chrome"
    exe.write_bytes(b"")
    cmd: list[str] = []
    out = VideoCompose._append_remotion_browser_executable(
        cmd, {"remotion_browser_executable": "~/chrome"})
    assert out == str(exe.resolve())
    assert cmd == [f"--browser-executable={exe.resolve()}"]


def test_browser_executable_empty_string_is_rejected(tmp_path, monkeypatch):
    # "" resolves to the cwd, a directory, so it must fail rather than pass.
    monkeypatch.chdir(tmp_path)
    with pytest.raises(ValueError):
        VideoCompose._append_remotion_browser_executable(
            [], {"remotion_browser_executable": ""})


# --- _needs_remotion -------------------------------------------------------

def test_needs_remotion_false_when_unavailable(tool, monkeypatch):
    monkeypatch.setattr(VideoCompose, "_remotion_available", lambda self: False)
    assert tool._needs_remotion([{"type": "hero_title", "source": "a.png"}]) is False


def test_needs_remotion_tolerates_none_fields(tool, monkeypatch):
    monkeypatch.setattr(VideoCompose, "_remotion_available", lambda self: True)
    assert tool._needs_remotion([{"source": None, "transform": None}]) is True
    assert tool._needs_remotion([]) is True


# --- _pre_compose_validation -----------------------------------------------

def test_pre_compose_blocks_missing_renderer_family(tool):
    result = tool._pre_compose_validation({}, [])
    assert result is not None and result.success is False
    assert "renderer_family" in result.error


def test_pre_compose_passes_with_renderer_family_and_no_cuts(tool):
    assert tool._pre_compose_validation({"renderer_family": "cinematic-trailer"}, []) is None


def test_pre_compose_bad_delivery_promise_only_warns(tool, caplog):
    ed = {"renderer_family": "cinematic-trailer", "delivery_promise": "not-a-dict"}
    with caplog.at_level(logging.WARNING, logger="video_compose"):
        assert tool._pre_compose_validation(ed, []) is None
    assert "delivery promise" in caplog.text.lower()


def test_pre_compose_tolerates_null_metadata(tool):
    ed = {"renderer_family": "cinematic-trailer", "metadata": None}
    assert tool._pre_compose_validation(ed, []) is None
