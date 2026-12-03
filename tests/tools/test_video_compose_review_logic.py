"""Edge-case tests for the post-render review logic in VideoCompose.

Covers _read_text_file, _compare_transcript_to_script, _run_final_review
and _parse_probe_fps. No network, ffmpeg or Remotion: every subprocess
call is replaced with a fake via monkeypatch.
"""

from __future__ import annotations

import json
import subprocess
from types import SimpleNamespace

import pytest

from tools.video import video_compose as vc_module
from tools.video.video_compose import VideoCompose


# ---------------------------------------------------------------- helpers

def _write_transcript(tmp_path, words, name="t.json"):
    path = tmp_path / name
    path.write_text(
        json.dumps({"word_timestamps": [{"word": w} for w in words]}),
        encoding="utf-8",
    )
    return path


def _probe_json(duration="10.0", fps="30/1", width=1920, height=1080,
                audio=True, video=True):
    streams = []
    if video:
        streams.append({
            "codec_type": "video", "codec_name": "h264",
            "width": width, "height": height, "r_frame_rate": fps,
        })
    if audio:
        streams.append({"codec_type": "audio", "codec_name": "aac"})
    return json.dumps({
        "format": {"duration": duration, "size": "123456"},
        "streams": streams,
    })


def _install_fake_subprocess(monkeypatch, probe_stdout, probe_rc=0,
                             volumedetect_stderr="mean_volume: -20.0 dB\n"
                                                 "max_volume: -3.0 dB\n"):
    """Fake subprocess.run: answers ffprobe and volumedetect, and makes
    frame extraction write a large-enough PNG so no black frame is flagged."""

    def fake_run(cmd, *args, **kwargs):
        if cmd[0] == "ffprobe":
            if "-select_streams" in cmd:
                return SimpleNamespace(returncode=0, stdout='{"streams": []}', stderr="")
            return SimpleNamespace(returncode=probe_rc, stdout=probe_stdout, stderr="")
        if cmd[0] == "ffmpeg" and "volumedetect" in " ".join(cmd):
            return SimpleNamespace(returncode=0, stdout="", stderr=volumedetect_stderr)
        if cmd[0] == "ffmpeg":
            from pathlib import Path
            Path(cmd[-1]).write_bytes(b"x" * 5000)
            return SimpleNamespace(returncode=0, stdout="", stderr="")
        raise AssertionError(f"unexpected command {cmd}")

    monkeypatch.setattr(vc_module.subprocess, "run", fake_run)


# ---------------------------------------------------------- _read_text_file

def test_read_text_file_none_empty_and_missing(tmp_path):
    assert VideoCompose._read_text_file(None) is None
    assert VideoCompose._read_text_file("") is None
    assert VideoCompose._read_text_file(tmp_path / "nope.txt") is None


def test_read_text_file_invalid_utf8_returns_none(tmp_path):
    p = tmp_path / "bad.txt"
    p.write_bytes(b"\xff\xfe\xfa not utf8")
    assert VideoCompose._read_text_file(p) is None


def test_read_text_file_reads_unicode(tmp_path):
    p = tmp_path / "ok.txt"
    p.write_text("café 世界", encoding="utf-8")
    assert VideoCompose._read_text_file(str(p)) == "café 世界"


# ------------------------------------------- _compare_transcript_to_script

def test_compare_accuracy_exactly_at_threshold_passes(tmp_path):
    script = "one two three four five six seven eight nine ten"
    path = _write_transcript(tmp_path, script.split()[:9])
    r = VideoCompose._compare_transcript_to_script(path, script)
    assert r["word_accuracy"] == 0.9
    assert r["transcript_matches_script"] is True
    assert not any("Low transcript" in i for i in r["issues"])


def test_compare_accuracy_just_below_threshold_fails(tmp_path):
    script = " ".join(f"w{i}" for i in range(20))
    path = _write_transcript(tmp_path, [f"w{i}" for i in range(17)])  # 0.85
    r = VideoCompose._compare_transcript_to_script(path, script)
    assert r["transcript_matches_script"] is False
    assert any("Low transcript-to-script match" in i for i in r["issues"])


def test_compare_empty_transcript_words_reports_empty_token_set(tmp_path):
    path = _write_transcript(tmp_path, ["", "  ", "...", "-"])
    r = VideoCompose._compare_transcript_to_script(path, "hello world")
    assert r["transcript_word_count"] == 0
    assert r["word_accuracy"] is None
    assert r["transcript_matches_script"] is False
    assert any("empty token set" in i for i in r["issues"])


def test_compare_punctuation_only_script_reports_empty_token_set(tmp_path):
    path = _write_transcript(tmp_path, ["hello"])
    r = VideoCompose._compare_transcript_to_script(path, "... !! ?")
    assert r["script_word_count"] == 0
    assert any("empty token set" in i for i in r["issues"])


def test_compare_double_hyphen_dash_is_not_a_word(tmp_path):
    script = "one -- two -- three -- four"
    path = _write_transcript(tmp_path, ["one", "two", "three", "four"])
    r = VideoCompose._compare_transcript_to_script(path, script)
    assert r["script_word_count"] == 4
    assert r["word_accuracy"] == 1.0


def test_compare_leak_word_that_is_in_script_is_not_flagged(tmp_path):
    script = "Put a dot on the map"
    path = _write_transcript(tmp_path, script.split())
    r = VideoCompose._compare_transcript_to_script(path, script)
    assert r["spurious_punctuation_words"] == []
    assert r["transcript_matches_script"] is True


def test_compare_leak_fails_even_with_perfect_accuracy(tmp_path):
    script = "hello world"
    path = _write_transcript(tmp_path, ["hello", "comma", "world"])
    r = VideoCompose._compare_transcript_to_script(path, script)
    assert r["word_accuracy"] == 1.0
    assert r["transcript_matches_script"] is False
    assert r["spurious_punctuation_words"] == [{"word": "comma", "count": 1}]


def test_compare_case_and_punctuation_insensitive_unicode(tmp_path):
    script = "ÉCOLE, naïve — ПРИВЕТ!"
    path = _write_transcript(tmp_path, ["école", "naïve", "привет"])
    r = VideoCompose._compare_transcript_to_script(path, script)
    assert r["word_accuracy"] == 1.0
    assert r["transcript_matches_script"] is True


def test_compare_malformed_json_is_reported_not_raised(tmp_path):
    path = tmp_path / "t.json"
    path.write_text("{not json", encoding="utf-8")
    r = VideoCompose._compare_transcript_to_script(path, "hello")
    assert any("could not parse transcript" in i for i in r["issues"])


def test_compare_missing_word_timestamps_key(tmp_path):
    path = tmp_path / "t.json"
    path.write_text("{}", encoding="utf-8")
    r = VideoCompose._compare_transcript_to_script(path, "hello")
    assert any("empty token set" in i for i in r["issues"])


def test_compare_transcript_path_is_directory_is_skipped(tmp_path):
    r = VideoCompose._compare_transcript_to_script(tmp_path, "hello")
    assert any("not provided" in i for i in r["issues"])


def test_compare_transcript_top_level_list_does_not_crash(tmp_path):
    path = tmp_path / "t.json"
    path.write_text('[{"word": "hello"}]', encoding="utf-8")
    r = VideoCompose._compare_transcript_to_script(path, "hello")
    assert r["issues"]


def test_compare_null_word_entry_does_not_crash(tmp_path):
    path = tmp_path / "t.json"
    path.write_text(json.dumps({"word_timestamps": [{"word": None}, {"word": "hello"}]}),
                    encoding="utf-8")
    r = VideoCompose._compare_transcript_to_script(path, "hello")
    assert r["word_accuracy"] == 1.0


def test_compare_question_mark_leak_is_flagged(tmp_path):
    path = _write_transcript(tmp_path, ["is", "it", "question", "mark"])
    r = VideoCompose._compare_transcript_to_script(path, "is it")
    assert r["spurious_punctuation_words"]


# ------------------------------------------------------- _parse_probe_fps

@pytest.mark.parametrize("raw,expected", [
    ("30/1", 30.0),
    ("24000/1001", 23.98),
    ("0/0", 0.0),
    ("30/0", 30.0),       # zero denominator clamped to 1
    ("25", 25.0),
    ("29.97", 29.97),
    ("", 0.0),
    ("N/A", 0.0),
    ("abc", 0.0),
    ("1/2/3", 0.0),
])
def test_parse_probe_fps_values(raw, expected):
    assert VideoCompose._parse_probe_fps(raw) == expected


def test_parse_probe_fps_none_returns_zero():
    assert VideoCompose._parse_probe_fps(None) == 0.0


# ------------------------------------------------------ _run_final_review

def test_review_ffprobe_missing_is_fail(monkeypatch, tmp_path):
    def boom(*a, **k):
        raise FileNotFoundError("ffprobe")
    monkeypatch.setattr(vc_module.subprocess, "run", boom)
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["status"] == "fail"
    assert r["recommended_action"] == "re_render"
    assert any("ffprobe not found" in i for i in r["issues_found"])


def test_review_ffprobe_nonzero_exit_is_fail(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, "", probe_rc=1)
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["status"] == "fail"


def test_review_ffprobe_timeout_is_fail(monkeypatch, tmp_path):
    def slow(cmd, *a, **k):
        raise subprocess.TimeoutExpired(cmd, 30)
    monkeypatch.setattr(vc_module.subprocess, "run", slow)
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["status"] == "fail"
    assert any("ffprobe error" in i for i in r["issues_found"])


def test_review_duration_na_is_fail_not_crash(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json(duration="N/A"))
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["status"] == "fail"


def test_review_audio_only_output_is_fail(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json(video=False))
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["status"] == "fail"
    assert r["checks"]["visual_spotcheck"]["frames_sampled"] == 0


def test_review_zero_over_zero_fps_does_not_crash(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json(fps="0/0"))
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["checks"]["technical_probe"]["fps"] == 0.0
    assert r["checks"]["technical_probe"]["valid_container"] is True


def test_review_clean_render_passes(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json())
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["status"] == "pass"
    assert r["checks"]["visual_spotcheck"]["frames_sampled"] == 4
    assert r["checks"]["audio_spotcheck"]["narration_present"] is True


def test_review_short_output_is_revise(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json(duration="0.5"))
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["status"] == "revise"


def test_review_silent_audio_is_revise(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json(),
                             volumedetect_stderr="mean_volume: -91.0 dB\nmax_volume: -80.0 dB\n")
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["checks"]["audio_spotcheck"]["unexpected_silence"] is True
    assert r["status"] == "revise"


def test_review_clipping_is_warning_only(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json(),
                             volumedetect_stderr="mean_volume: -10.0 dB\nmax_volume: 0.0 dB\n")
    r = VideoCompose()._run_final_review(tmp_path / "out.mp4")
    assert r["checks"]["audio_spotcheck"]["clipping_detected"] is True
    assert r["status"] == "pass"


@pytest.mark.parametrize("duration,flagged", [("12.5", False), ("12.6", True)])
def test_review_duration_drift_threshold_edge(monkeypatch, tmp_path, duration, flagged):
    _install_fake_subprocess(monkeypatch, _probe_json(duration=duration))
    r = VideoCompose()._run_final_review(
        tmp_path / "out.mp4", edit_decisions={"total_duration_seconds": 10}
    )
    has_drift = any("Duration drift" in i for i in r["issues_found"])
    assert has_drift is flagged
    assert r["status"] == "pass"  # drift is a warning, never critical


def test_review_zero_target_duration_skips_drift(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json())
    r = VideoCompose()._run_final_review(
        tmp_path / "out.mp4", edit_decisions={"total_duration_seconds": 0}
    )
    assert "duration_drift_pct" not in r["checks"]["technical_probe"]


def test_review_tts_leak_forces_revise(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json())
    path = _write_transcript(tmp_path, ["hello", "dot", "world"])
    r = VideoCompose()._run_final_review(
        tmp_path / "out.mp4", narration_transcript_path=path, script_text="hello world"
    )
    assert r["status"] == "revise"
    assert r["recommended_action"] == "re_render"


def test_review_low_transcript_accuracy_is_not_critical(monkeypatch, tmp_path):
    _install_fake_subprocess(monkeypatch, _probe_json())
    path = _write_transcript(tmp_path, ["hello"])
    r = VideoCompose()._run_final_review(
        tmp_path / "out.mp4", narration_transcript_path=path,
        script_text="hello there my good friend",
    )
    assert r["checks"]["transcript_comparison"]["transcript_matches_script"] is False
    assert r["status"] == "pass"
