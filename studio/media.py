"""Media store: keeps files by their content fingerprint (sha256).

- A file is stored once, at `<store>/sha256/<first 2 hex>/<hash>.<ext>`.
- Stored files are read-only. The same content always gets the same ref.
- A ref looks like `media://sha256:<64 hex>`.
- `materialize` copies a stored file into a project. It never links, so
  editing the project copy can never change the store.

Spec: research/specs/library-package-spec.md, section "Media store".
"""
from __future__ import annotations

import hashlib
import os
import re
import shutil
import stat
import tempfile
from pathlib import Path

DEFAULT_STORE = Path.home() / "studio-data" / "media"
REF_RE = re.compile(r"^media://sha256:([0-9a-f]{64})$")


class MediaError(RuntimeError):
    """A media ref is malformed, missing, or its file is damaged."""


def store_dir(store: Path | None = None) -> Path:
    if store is not None:
        return Path(store)
    return Path(os.environ.get("STUDIO_MEDIA_DIR", DEFAULT_STORE))


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _digest(ref: str) -> str:
    m = REF_RE.match(ref)
    if not m:
        raise MediaError(f"not a media ref: {ref!r} (expected media://sha256:<64 hex>)")
    return m.group(1)


def ref_path(ref: str, store: Path | None = None) -> Path:
    """The stored file for a ref. Raises MediaError if it is not stored."""
    digest = _digest(ref)
    folder = store_dir(store) / "sha256" / digest[:2]
    matches = sorted(folder.glob(f"{digest}.*")) + sorted(folder.glob(digest))
    if not matches:
        raise MediaError(f"{ref} is not in the media store {store_dir(store)}")
    return matches[0]


def put(path: Path, store: Path | None = None) -> str:
    """Store a file and return its ref. Storing the same content again is a no-op."""
    path = Path(path)
    digest = sha256_file(path)
    ref = f"media://sha256:{digest}"
    try:
        ref_path(ref, store)
        return ref
    except MediaError:
        pass
    folder = store_dir(store) / "sha256" / digest[:2]
    folder.mkdir(parents=True, exist_ok=True)
    dest = folder / f"{digest}{path.suffix.lower()}"
    # Copy to a temp name first, check it, then rename, so a crash never
    # leaves a half-written file under a real fingerprint.
    fd, tmp = tempfile.mkstemp(dir=folder, prefix=".incoming-")
    os.close(fd)
    try:
        shutil.copyfile(path, tmp)
        if sha256_file(Path(tmp)) != digest:
            raise MediaError(f"{path} changed while it was being stored")
        os.chmod(tmp, stat.S_IRUSR | stat.S_IRGRP | stat.S_IROTH)
        os.replace(tmp, dest)
    finally:
        if os.path.exists(tmp):
            os.chmod(tmp, stat.S_IWUSR | stat.S_IRUSR)
            os.unlink(tmp)
    return ref


def verify(store: Path | None = None) -> list[str]:
    """Re-hash every stored file. Returns one message per damaged file."""
    problems = []
    root = store_dir(store) / "sha256"
    if not root.exists():
        return problems
    for f in sorted(root.glob("*/*")):
        if f.name.startswith("."):
            continue
        expected = f.name.split(".", 1)[0]
        actual = sha256_file(f)
        if actual != expected:
            problems.append(f"{f}: content hash is {actual}, expected {expected}")
    return problems


def materialize(ref: str, dest: Path, store: Path | None = None) -> Path:
    """Copy a stored file to `dest` (a normal, writable copy; never a link)."""
    src = ref_path(ref, store)
    if sha256_file(src) != _digest(ref):
        raise MediaError(f"{src} is damaged; run `python -m studio media verify`")
    dest = Path(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dest)
    os.chmod(dest, stat.S_IRUSR | stat.S_IWUSR | stat.S_IRGRP | stat.S_IROTH)
    return dest
