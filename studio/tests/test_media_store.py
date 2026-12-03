"""M4 slice 2: the media store keeps files by their content fingerprint."""
from __future__ import annotations

import os
import stat
from pathlib import Path

import pytest

from studio.media import MediaError, materialize, put, ref_path, verify


@pytest.fixture
def store(tmp_path: Path) -> Path:
    return tmp_path / "media"


def _file(tmp_path: Path, name: str, data: bytes) -> Path:
    p = tmp_path / name
    p.write_bytes(data)
    return p


def test_put_returns_ref_and_stores_read_only_copy(tmp_path, store):
    ref = put(_file(tmp_path, "a.png", b"hello"), store)
    assert ref.startswith("media://sha256:")
    stored = ref_path(ref, store)
    assert stored.read_bytes() == b"hello"
    assert stored.suffix == ".png"
    assert not (stored.stat().st_mode & stat.S_IWUSR)


def test_put_same_content_twice_gives_same_ref(tmp_path, store):
    a = put(_file(tmp_path, "a.png", b"same"), store)
    b = put(_file(tmp_path, "b.png", b"same"), store)
    assert a == b


def test_verify_passes_then_catches_a_changed_file(tmp_path, store):
    ref = put(_file(tmp_path, "a.wav", b"sound"), store)
    assert verify(store) == []
    stored = ref_path(ref, store)
    os.chmod(stored, 0o644)
    stored.write_bytes(b"tampered")
    problems = verify(store)
    assert len(problems) == 1 and ref.split(":")[-1] in problems[0]


def test_materialize_copies_not_links(tmp_path, store):
    ref = put(_file(tmp_path, "a.png", b"pixels"), store)
    out = tmp_path / "project" / "assets" / "a.png"
    materialize(ref, out, store)
    assert out.read_bytes() == b"pixels"
    assert not out.is_symlink()
    assert os.stat(out).st_ino != os.stat(ref_path(ref, store)).st_ino
    out.write_bytes(b"edited")  # editing the project copy is allowed...
    assert ref_path(ref, store).read_bytes() == b"pixels"  # ...and leaves the store intact


def test_materialize_unknown_ref_fails(tmp_path, store):
    with pytest.raises(MediaError):
        materialize("media://sha256:" + "0" * 64, tmp_path / "x.png", store)


def test_bad_ref_format_fails(store):
    with pytest.raises(MediaError):
        ref_path("http://example.com/a.png", store)
