"""Unit tests for the FFmpeg helper paths of VideoCompose.

No real ffmpeg, network or Remotion: subprocess.run / check_output are
replaced with fakes and the tests assert on the command that was built.
"""

from __future__ import annotations

import subprocess
import threading
from pathlib import Path

import pytest

from tools.video.video_compose import VideoCompose


@pytest.fixture
def captured(monkeypatch):
    calls: list[list[str]] = []

    def fake_run(cmd, *args, **kwargs):
        calls.append(list(cmd))
        return subprocess.CompletedProcess(cmd, 0, stdout="", stderr="")

    monkeypatch.setattr(subprocess, "run", fake_run)
    return calls


def _touch(path: Path) -> Path:
    path.write_bytes(b"x")
    return path


def _vf(cmd: list[str]) -> str:
    return cmd[cmd.index("-vf") + 1]


def _atempo_values(chain: str) -> list[float]:
    return [float(p.split("=", 1)[1]) for p in chain.split(",")]


def _call_with_timeout(fn, *args, timeout=1.0):
    box: dict = {}

    def target():
        try:
            box["value"] = fn(*args)
        except Exception as exc:  # noqa: BLE001
            box["error"] = exc

    t = threading.Thread(target=target, daemon=True)
    t.start()
    t.join(timeout)
    return (not t.is_alive()), box


# ---------------------------------------------------------------- execute()


def test_execute_unknown_operation_returns_error_without_running_anything(captured):
    result = VideoCompose().execute({"operation": "explode"})
    assert not result.success
    assert "Unknown operation: explode" in result.error
    assert captured == []


def test_execute_wraps_ffmpeg_failure_in_tool_result(monkeypatch, tmp_path):
    def failing_run(cmd, *a, **k):
        raise subprocess.CalledProcessError(1, cmd, output="", stderr="boom")

    monkeypatch.setattr(subprocess, "run", failing_run)
    src = _touch(tmp_path / "in.mp4")
    result = VideoCompose().execute({"operation": "encode", "input_path": str(src)})
    assert not result.success
    assert "boom" in result.error
    assert result.duration_seconds is None or result.duration_seconds >= 0


# ---------------------------------------------------------- small helpers


@pytest.mark.parametrize("name,expected", [
    ("a.PNG", True), ("a.jpeg", True), ("a.webp", True), ("a.tif", True),
    ("a.mp4", False), ("a.gif", False), ("png", False),
])
def test_is_image_by_extension_case_insensitive(name, expected):
    assert VideoCompose._is_image(Path(name)) is expected


def test_has_audio_stream_true_false_and_probe_error(monkeypatch):
    outputs = iter(["audio\n", "", None])

    def fake_check_output(cmd, **kwargs):
        assert cmd[0] == "ffprobe" and "-select_streams" in cmd
        out = next(outputs)
        if out is None:
            raise FileNotFoundError("ffprobe")
        return out

    monkeypatch.setattr(subprocess, "check_output", fake_check_output)
    assert VideoCompose._has_audio_stream(Path("a.mp4")) is True
    assert VideoCompose._has_audio_stream(Path("b.mp4")) is False
    assert VideoCompose._has_audio_stream(Path("c.mp4")) is False


# ------------------------------------------------------ _mux_external_audio


def test_mux_missing_audio_fails_without_running_ffmpeg(captured, tmp_path):
    video = _touch(tmp_path / "v.mp4")
    result = VideoCompose()._mux_external_audio(video, tmp_path / "nope.wav")
    assert not result.success and "Mixed audio not found" in result.error
    assert captured == []


def test_mux_builds_command_and_replaces_video_atomically(monkeypatch, tmp_path):
    video = tmp_path / "v.mp4"
    video.write_bytes(b"old")
    audio = _touch(tmp_path / "mix.wav")
    seen: list[list[str]] = []

    def fake_run(cmd, *a, **k):
        seen.append(list(cmd))
        Path(cmd[-1]).write_bytes(b"new")
        return subprocess.CompletedProcess(cmd, 0, "", "")

    monkeypatch.setattr(subprocess, "run", fake_run)
    result = VideoCompose()._mux_external_audio(video, audio)
    assert result.success
    cmd = seen[0]
    assert cmd[cmd.index("-map") + 1] == "0:v:0"
    assert "1:a:0" in cmd and "-shortest" in cmd
    assert cmd[cmd.index("-c:v") + 1] == "copy"
    assert cmd[-1] != str(video)  # writes to a temp file first
    assert video.read_bytes() == b"new"
    assert [p.name for p in tmp_path.iterdir() if "audio-mux" in p.name] == []


def test_mux_failure_keeps_original_and_cleans_temp(monkeypatch, tmp_path):
    video = tmp_path / "v.mp4"
    video.write_bytes(b"old")
    audio = _touch(tmp_path / "mix.wav")

    def fake_run(cmd, *a, **k):
        Path(cmd[-1]).write_bytes(b"partial")
        raise subprocess.CalledProcessError(1, cmd, output="", stderr="bad")

    monkeypatch.setattr(subprocess, "run", fake_run)
    result = VideoCompose()._mux_external_audio(video, audio)
    assert not result.success and "Could not mux" in result.error
    assert video.read_bytes() == b"old"
    assert [p.name for p in tmp_path.iterdir() if "audio-mux" in p.name] == []


def test_mux_reports_missing_output(captured, tmp_path):
    video = _touch(tmp_path / "v.mp4")
    audio = _touch(tmp_path / "mix.wav")
    result = VideoCompose()._mux_external_audio(video, audio)
    assert not result.success and "output file is missing" in result.error


# ------------------------------------------------------------ _build_atempo


@pytest.mark.parametrize("factor", [0.25, 0.1, 0.5, 1.0, 1.5, 2.0, 4.0, 150.0, 20000.0])
def test_atempo_chain_stays_in_range_and_multiplies_to_factor(factor):
    values = _atempo_values(VideoCompose._build_atempo(factor))
    for v in values:
        assert 0.5 <= v <= 100.0, values
    product = 1.0
    for v in values:
        product *= v
    assert product == pytest.approx(factor, rel=1e-3)


def test_atempo_unit_speed_is_single_filter():
    assert VideoCompose._build_atempo(1.0) == "atempo=1.0000"


def test_atempo_zero_speed_terminates_or_raises():
    done, box = _call_with_timeout(VideoCompose._build_atempo, 0.0)
    assert done, "_build_atempo(0.0) did not return"


def test_atempo_negative_speed_terminates_or_raises():
    done, box = _call_with_timeout(VideoCompose._build_atempo, -1.0)
    assert done, "_build_atempo(-1.0) did not return"


# -------------------------------------------------- subtitle style building


def test_subtitle_style_defaults_and_bold_off():
    style = VideoCompose._build_subtitle_style({})
    assert style.startswith("FontName=Inter,FontSize=28,Bold=1,")
    assert "PrimaryColour" not in style
    assert "Bold=0" in VideoCompose._build_subtitle_style({"bold": False})


def test_subtitle_style_strips_injection_chars_from_every_field():
    payload = "x':y,z;[a]=b\\c"
    style = VideoCompose._build_subtitle_style({
        k: payload for k in (
            "font_size", "primary_color", "outline_color", "back_color",
            "border_style", "outline_width", "shadow", "margin_v", "alignment",
        )
    })
    # Only the separators we add ourselves may appear.
    for part in style.split(","):
        key, _, value = part.partition("=")
        assert not any(c in value for c in "'\\:;[]="), part


def test_resolve_subtitle_style_priority_order():
    playbook = {
        "typography": {"body": {"family": "Lora"}},
        "visual_language": {"color_palette": {"text": "&H00FFFFFF", "background": "&H00000000"}},
    }
    ed = {"subtitles": {"style": {"font": "Roboto", "font_size": 40, "shadow": None}}}
    explicit = {"font_size": 50, "margin_v": None}
    resolved = VideoCompose._resolve_subtitle_style(explicit, ed, playbook)
    assert resolved["font"] == "Roboto"          # edit_decisions beats playbook
    assert resolved["font_size"] == 50           # explicit beats edit_decisions
    assert resolved["shadow"] == 0               # None does not clobber default
    assert resolved["margin_v"] == 40
    assert resolved["primary_color"] == "&H00FFFFFF"
    assert resolved["back_color"] == resolved["outline_color"] == "&H00000000"


def test_resolve_subtitle_style_all_none_gives_defaults():
    resolved = VideoCompose._resolve_subtitle_style(None, None, None)
    assert resolved["font"] == "Inter" and resolved["alignment"] == 2


# ---------------------------------------------------------- _burn_subtitles


def test_burn_subtitles_missing_inputs_do_not_run_ffmpeg(captured, tmp_path):
    vc = VideoCompose()
    r1 = vc._burn_subtitles({"input_path": str(tmp_path / "no.mp4"), "subtitle_path": "x.srt"})
    src = _touch(tmp_path / "in.mp4")
    r2 = vc._burn_subtitles({"input_path": str(src), "subtitle_path": str(tmp_path / "no.srt")})
    assert not r1.success and "Input not found" in r1.error
    assert not r2.success and "Subtitle file not found" in r2.error
    assert captured == []


def test_burn_subtitles_escapes_colons_and_builds_args(captured, tmp_path):
    d = tmp_path / "a:b"
    d.mkdir()
    src = _touch(tmp_path / "in.mp4")
    srt = _touch(d / "s.srt")
    result = VideoCompose()._burn_subtitles({
        "input_path": str(src), "subtitle_path": str(srt), "crf": 18,
    })
    assert result.success
    cmd = captured[0]
    vf = _vf(cmd)
    assert "a\\:b/s.srt'" in vf
    assert vf.startswith("subtitles='") and ":force_style='FontName=" in vf
    assert cmd[cmd.index("-crf") + 1] == "18"
    assert cmd[cmd.index("-c:a") + 1] == "copy"
    assert cmd[-1].endswith("in_subtitled.mp4")


def test_burn_subtitles_windows_style_path_is_normalized(monkeypatch, captured, tmp_path):
    src = _touch(tmp_path / "in.mp4")
    srt = _touch(tmp_path / "s.srt")
    monkeypatch.setattr(Path, "resolve", lambda self, strict=False: (
        "C:\\Users\\me\\s.srt" if self.name == "s.srt" else self))
    VideoCompose()._burn_subtitles({"input_path": str(src), "subtitle_path": str(srt)})
    assert "subtitles='C\\:/Users/me/s.srt'" in _vf(captured[0])


def test_burn_subtitles_escapes_single_quote_in_path(captured, tmp_path):
    d = tmp_path / "it's"
    d.mkdir()
    src = _touch(tmp_path / "in.mp4")
    srt = _touch(d / "s.srt")
    VideoCompose()._burn_subtitles({"input_path": str(src), "subtitle_path": str(srt)})
    vf = _vf(captured[0])
    literal = vf[len("subtitles='"):vf.index("':force_style=")]
    # ffmpeg needs '\\'' to put a literal quote inside a quoted filter
    # argument (checked against real ffmpeg); no other bare quote may remain.
    assert "it'\\\\''s" in literal, vf
    assert "'" not in literal.replace("'\\\\''", ""), vf


# ------------------------------------------------------------------ _overlay


def test_overlay_requires_overlays_and_existing_assets(captured, tmp_path):
    src = _touch(tmp_path / "in.mp4")
    vc = VideoCompose()
    assert "No overlays" in vc._overlay({"input_path": str(src)}).error
    r = vc._overlay({"input_path": str(src), "overlays": [{"asset_path": str(tmp_path / "x.png")}]})
    assert "Overlay asset not found" in r.error
    assert captured == []


def test_overlay_chains_filters_and_maps_last_label(captured, tmp_path):
    src = _touch(tmp_path / "in.mp4")
    a = _touch(tmp_path / "a.png")
    b = _touch(tmp_path / "b.png")
    result = VideoCompose()._overlay({
        "input_path": str(src),
        "overlays": [
            {"asset_path": str(a), "x": 10, "y": 20, "width": 100, "height": 50,
             "start_seconds": 1, "end_seconds": 3},
            {"asset_path": str(b), "start_seconds": 2},
        ],
    })
    assert result.success and result.data["overlay_count"] == 2
    cmd = captured[0]
    fc = cmd[cmd.index("-filter_complex") + 1]
    assert fc == (
        "[1:v]scale=100:50[ov_scaled_0];"
        "[0:v][ov_scaled_0]overlay=10:20:enable='between(t,1,3)'[v0];"
        "[v0][2:v]overlay=0:0:enable='gte(t,2)'[v1]"
    )
    assert cmd[cmd.index("-map") + 1] == "[v1]"
    assert "0:a?" in cmd


def test_overlay_applies_opacity(captured, tmp_path):
    src = _touch(tmp_path / "in.mp4")
    a = _touch(tmp_path / "a.png")
    VideoCompose()._overlay({
        "input_path": str(src), "overlays": [{"asset_path": str(a), "opacity": 0.5}],
    })
    cmd = captured[0]
    fc = cmd[cmd.index("-filter_complex") + 1]
    assert "colorchannelmixer" in fc or "aa=0.5" in fc or "0.5" in fc


# ------------------------------------------------------------------- _encode


def test_encode_default_args(captured, tmp_path):
    src = _touch(tmp_path / "in.mp4")
    result = VideoCompose()._encode({"input_path": str(src), "crf": 30, "preset": "fast"})
    assert result.success
    cmd = captured[0]
    assert cmd[cmd.index("-crf") + 1] == "30"
    assert cmd[cmd.index("-preset") + 1] == "fast"
    assert "-vf" not in cmd and "-r" not in cmd
    assert cmd[-1].endswith("in_encoded.mp4")


def test_encode_with_profile_adds_scale_pad_and_fps(captured, tmp_path):
    from lib.media_profiles import ALL_PROFILES
    name, profile = next(iter(ALL_PROFILES.items()))
    src = _touch(tmp_path / "in.mp4")
    VideoCompose()._encode({"input_path": str(src), "profile": name})
    cmd = captured[0]
    vf = _vf(cmd)
    assert f"pad={profile.width}:{profile.height}" in vf and "setsar=1" in vf
    assert cmd[cmd.index("-r") + 1] == str(profile.fps)
    assert cmd.index("-vf") < len(cmd) - 1  # output path stays last


def test_encode_unknown_profile_is_silently_ignored(captured, tmp_path):
    src = _touch(tmp_path / "in.mp4")
    result = VideoCompose()._encode({"input_path": str(src), "profile": "no_such_profile"})
    assert result.success  # current behavior: no -vf, no error surfaced
    assert "-vf" not in captured[0]


def test_encode_missing_input(captured, tmp_path):
    r = VideoCompose()._encode({"input_path": str(tmp_path / "nope.mp4")})
    assert not r.success and captured == []


# --------------------------------------------------------- _render_via_ffmpeg


def test_render_via_ffmpeg_picks_subtitles_from_edit_decisions(monkeypatch, tmp_path):
    seen = {}

    def fake_compose(self, inputs):
        seen.update(inputs)
        from tools.base_tool import ToolResult
        return ToolResult(success=True, data={})

    monkeypatch.setattr(VideoCompose, "_compose", fake_compose)
    out = tmp_path / "out.mp4"  # does not exist, so final review is skipped
    ed = {"subtitles": {"enabled": True, "source": "subs.srt"}}
    cuts = [{"id": "c1"}]
    result = VideoCompose()._render_via_ffmpeg(
        inputs={}, edit_decisions=ed, resolved_cuts=cuts, output_path=out, profile="p1",
    )
    assert result.success
    assert seen["subtitle_path"] == "subs.srt"
    assert seen["edit_decisions"]["cuts"] == cuts
    assert seen["profile"] == "p1" and seen["output_path"] == str(out)


def test_render_via_ffmpeg_respects_subtitle_burn_false(monkeypatch, tmp_path):
    seen = {}

    def fake_compose(self, inputs):
        seen.update(inputs)
        from tools.base_tool import ToolResult
        return ToolResult(success=True, data={})

    monkeypatch.setattr(VideoCompose, "_compose", fake_compose)
    VideoCompose()._render_via_ffmpeg(
        inputs={"options": {"subtitle_burn": False}},
        edit_decisions={"subtitles": {"enabled": True, "source": "subs.srt"}},
        resolved_cuts=[], output_path=tmp_path / "o.mp4", profile=None,
    )
    assert "subtitle_path" not in seen and "profile" not in seen


def test_render_via_ffmpeg_fails_when_final_review_fails(monkeypatch, tmp_path):
    from tools.base_tool import ToolResult
    out = _touch(tmp_path / "o.mp4")
    monkeypatch.setattr(VideoCompose, "_compose", lambda self, i: ToolResult(success=True, data=None))
    monkeypatch.setattr(VideoCompose, "_run_final_review",
                        lambda self, *a, **k: {"status": "fail", "issues_found": ["black frames"]})
    result = VideoCompose()._render_via_ffmpeg(
        inputs={}, edit_decisions={}, resolved_cuts=[], output_path=out, profile=None,
    )
    assert not result.success
    assert "black frames" in result.error
    assert result.data["final_review_status"] == "fail"
