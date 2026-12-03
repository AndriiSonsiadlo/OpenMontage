# Prompt for the next session (Opus 5.5 + ruflo)

Paste everything between the two lines below as the first message of a new Claude Code session opened in `/home/dev/projects/OpenMontage-studio`.

---

You are continuing the OpenMontage multi-channel studio project. The architecture is approved and M0 is done.

Read first, in this order:
1. `research/STATUS.md` (where things stand, next steps)
2. `research/13-implementation-roadmap.md`, section M1
3. `research/11-recommended-architecture.md`, only the parts M1 touches
4. `AGENT_GUIDE.md` (project rules)

Task: do M1 and only M1.
- Clone https://github.com/AndriiSonsiadlo/OpenMontage into a new folder. Set `origin` = the fork and `upstream` = https://github.com/calesthio/OpenMontage.
- Create branch `studio/pilot-baseline`. Commit the GoodSeed pilot code (src/roadhome, src/roadhome2, _stills.mjs, the Root.tsx, package.json and lockfile changes, the .gitignore change) and the `research/` folder. No media, no `projects/`, no `.env`, no API keys.
- Do not commit the ruflo / claude-flow files (`.claude-flow/`, `.swarm/`, `.serena/`, `graphify-out/`, `.mcp.json`, `.claude/settings.json`, `.claude/agents/`, the ruflo `.claude/commands/*` and `.claude/skills/*`). Keep them out with `.git/info/exclude`, not with the shared `.gitignore`.
- Capture golden frames as M1 describes, and record their checksums.
- Check the M1 exit criteria from doc 13 with real commands and show the output.
- Do not push until I say so.

Rules:
- Run one subagent at a time, never more.
- No calendar or clock time estimates. Describe plans as ordered steps and dependencies only.
- No emojis anywhere.
- Never print, log or commit credentials.
- Ask me before any call that spends credits (paid APIs, ChatGPT reviewer, ruflo actions marked "spends").
- If a design question comes up that the docs do not settle, you may consult ChatGPT with `research/_consult/consult.py` (max 3 rounds per topic). Log the cost and record the outcome in `research/_consult/agreement-ledger.md`.
- Browser work uses Windows Chrome over CDP only.

When M1 is done: update `research/STATUS.md` and the memory file `multi-channel-studio-plan.md`, give me a short report (what was done, evidence, anything that failed), and stop. Do not start M3a.

---
