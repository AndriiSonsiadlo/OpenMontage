"""M5: studio skills and reviewer agents exist, and reviewers cannot write."""
from __future__ import annotations

from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parents[2]


def _front(path: Path) -> dict:
    text = path.read_text()
    assert text.startswith("---\n")
    return yaml.safe_load(text.split("---\n")[1])


def test_studio_skills_have_frontmatter():
    for name in ("studio-intake", "studio-library", "studio-release"):
        fm = _front(REPO / ".claude/skills" / name / "SKILL.md")
        assert fm["name"] == name and fm["description"]


def test_owner_invoked_skills_are_not_auto_invoked():
    for name in ("studio-intake", "studio-release"):
        assert _front(REPO / ".claude/skills" / name / "SKILL.md")["disable-model-invocation"] is True


def test_reviewers_have_exact_read_only_tools():
    # Doc 11: Read, Grep, Glob; WebFetch only for compliance (official policy pages).
    expected = {
        "studio-script-reviewer.md": {"Read", "Grep", "Glob"},
        "studio-continuity-reviewer.md": {"Read", "Grep", "Glob"},
        "studio-compliance-reviewer.md": {"Read", "Grep", "Glob", "WebFetch"},
    }
    files = {f.name: f for f in (REPO / ".claude/agents").glob("studio-*.md")}
    assert set(files) == set(expected)
    for name, f in files.items():
        fm = _front(f)
        assert {t.strip() for t in fm["tools"].split(",")} == expected[name], name
        assert "memory" not in fm, f"{name}: a memory field lets the agent write"
