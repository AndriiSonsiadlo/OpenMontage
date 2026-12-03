"""M5: command line for starting an episode and for the stage lease."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]


def run(*args, env_dir):
    import os

    env = dict(os.environ, OPENMONTAGE_PROJECTS_DIR=str(env_dir))
    return subprocess.run([sys.executable, "-m", "studio", *args], cwd=REPO, env=env,
                          capture_output=True, text=True)


def test_new_episode_creates_project_for_one_channel(tmp_path):
    r = run("new-episode", "--channel", "goodseed", "--format", "short",
            "--id", "goodseed-test-ep", "--title", "Test Ep", env_dir=tmp_path)
    assert r.returncode == 0, r.stdout + r.stderr
    marker = json.loads((tmp_path / "goodseed-test-ep" / "project.json").read_text())
    assert marker["series"] == "goodseed"
    assert marker["pipeline_type"] == "studio-animation"
    assert marker["style_playbook"] == "goodseed"
    ctx = (tmp_path / "goodseed-test-ep" / "studio" / "intake.json")
    assert json.loads(ctx.read_text())["channel_id"] == "goodseed"


def test_new_episode_id_must_start_with_channel(tmp_path):
    r = run("new-episode", "--channel", "goodseed", "--format", "short",
            "--id", "other-ep", "--title", "X", env_dir=tmp_path)
    assert r.returncode == 1 and "goodseed-" in r.stdout


def test_lease_take_renew_release(tmp_path):
    (tmp_path / "ep").mkdir()
    take = run("lease", "take", "ep", "--stage", "script", "--session", "S1", env_dir=tmp_path)
    assert take.returncode == 0, take.stdout + take.stderr
    lease_id = take.stdout.split("lease_id=")[1].split()[0]
    busy = run("lease", "take", "ep", "--stage", "script", "--session", "S2", env_dir=tmp_path)
    assert busy.returncode == 1 and "held by" in busy.stdout
    assert run("lease", "renew", "ep", "--session", "S1", "--lease", lease_id, env_dir=tmp_path).returncode == 0
    assert run("lease", "release", "ep", "--session", "S1", "--lease", lease_id, env_dir=tmp_path).returncode == 0
    assert run("lease", "take", "ep", "--stage", "script", "--session", "S2", env_dir=tmp_path).returncode == 0
