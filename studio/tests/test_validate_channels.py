"""M4 slice 1: `python -m studio validate` checks every channel folder."""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

from studio.validate import validate_studio

REPO = Path(__file__).resolve().parents[2]
STUDIO = REPO / "studio"


@pytest.fixture
def studio_copy(tmp_path: Path) -> Path:
    """A throwaway copy of the studio data folders, so tests can break things."""
    root = tmp_path / "studio"
    root.mkdir()
    for name in ("channels", "routes.yaml", "events"):
        src = STUDIO / name
        if src.is_dir():
            shutil.copytree(src, root / name)
        elif src.exists():
            shutil.copy(src, root / name)
    return root


def _channel(root: Path, cid: str) -> tuple[Path, dict]:
    p = root / "channels" / cid / "channel.yaml"
    return p, yaml.safe_load(p.read_text())


def test_repo_studio_is_valid():
    assert validate_studio(STUDIO) == []


def test_fixture_channel_exists_and_is_valid(studio_copy):
    assert (studio_copy / "channels" / "zz-fixture" / "channel.yaml").exists()
    assert validate_studio(studio_copy) == []


def test_folder_name_must_match_id(studio_copy):
    p, data = _channel(studio_copy, "zz-fixture")
    data["id"] = "other-name"
    p.write_text(yaml.safe_dump(data))
    assert any("folder name" in e for e in validate_studio(studio_copy))


def test_unknown_field_is_rejected(studio_copy):
    p, data = _channel(studio_copy, "zz-fixture")
    data["surprise"] = 1
    p.write_text(yaml.safe_dump(data))
    assert any("surprise" in e for e in validate_studio(studio_copy))


def test_upload_visibility_must_be_private(studio_copy):
    p, data = _channel(studio_copy, "zz-fixture")
    data["publish"]["default_visibility_on_upload"] = "public"
    p.write_text(yaml.safe_dump(data))
    assert validate_studio(studio_copy) != []


def test_workflow_must_exist(studio_copy):
    p, data = _channel(studio_copy, "zz-fixture")
    data["formats"]["short"]["workflows"] = ["no-such-pipeline"]
    p.write_text(yaml.safe_dump(data))
    assert any("no-such-pipeline" in e for e in validate_studio(studio_copy))


def test_playbook_must_load(studio_copy):
    p, data = _channel(studio_copy, "zz-fixture")
    data["playbook"] = "no-such-playbook"
    p.write_text(yaml.safe_dump(data))
    assert any("no-such-playbook" in e for e in validate_studio(studio_copy))


def test_route_must_exist_in_studio_routes(studio_copy):
    p, data = _channel(studio_copy, "zz-fixture")
    data["generation_routes"] = [{"route_id": "made_up.route"}]
    p.write_text(yaml.safe_dump(data))
    assert any("made_up.route" in e for e in validate_studio(studio_copy))


def test_channel_cannot_raise_route_ceiling(studio_copy):
    routes = yaml.safe_load((studio_copy / "routes.yaml").read_text())
    rid, route = next(iter(routes["routes"].items()))
    p, data = _channel(studio_copy, "zz-fixture")
    data["generation_routes"] = [{"route_id": rid, "ceiling_usd_per_call": route["ceiling_usd_per_call"] + 1}]
    p.write_text(yaml.safe_dump(data))
    assert any("narrow" in e for e in validate_studio(studio_copy))


def test_secret_like_key_is_rejected(studio_copy):
    p, data = _channel(studio_copy, "zz-fixture")
    data["publish"]["api_key"] = "x"
    p.write_text(yaml.safe_dump(data))
    assert validate_studio(studio_copy) != []


def test_cli_exit_codes(studio_copy):
    ok = subprocess.run([sys.executable, "-m", "studio", "validate", "--root", str(studio_copy)],
                        cwd=REPO, capture_output=True, text=True)
    assert ok.returncode == 0, ok.stdout + ok.stderr
    p, data = _channel(studio_copy, "zz-fixture")
    data["id"] = "BAD"
    p.write_text(yaml.safe_dump(data))
    bad = subprocess.run([sys.executable, "-m", "studio", "validate", "--root", str(studio_copy)],
                         cwd=REPO, capture_output=True, text=True)
    assert bad.returncode == 1
