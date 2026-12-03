# Design question: project stage lease that survives across tool calls (M3b)

Context (facts):
- OpenMontage is driven by an AI agent (Claude Code). One production "stage" (e.g. script, assets) is many separate tool calls. Each tool call is a NEW short-lived OS process (Python or Bash) that exits right away. Environment variables set in one call do not carry to the next.
- Architecture rule (doc 11 s.10, finding F08): ONE project-wide exclusive writer for mutating stage work; read-only review in parallel; second writer waits or opens read-only; stale writer fails a predecessor (revision) check; a killed session must recover cleanly.
- Built so far (lib/project_lock.py): (1) flock-based short write lock around each checkpoint write (works); (2) a revision counter `.revision` with optional expected_revision (works); (3) a stage lease file `.stage.lease` {holder, pid, host, stage, acquired_at}; liveness = "is pid alive". BUG: pid is the short-lived process that took the lease, so the lease looks dead right after that call, and any other session can take it.
- Session id today comes from env var OPENMONTAGE_SESSION_ID, which does not persist between calls.
- Single machine (WSL2), one owner, usually 1-2 agent sessions. Python stdlib only preferred.

Proposed fix (Claude):
- Lease with expiry: {holder, stage, acquired_at, expires_at, renewals}. TTL default 30 min. Every checkpoint write by the holder renews it. Another session may take it only after expiry, or with an explicit `force=True, reason=...` takeover that is recorded in the lease history (and in project events).
- Session identity: a session id file, written once per agent session at `<project>/.sessions/<id>` is pointless; instead pass `session_id` explicitly to acquire/write/release, and have the studio skills (M5) generate one id per Claude Code session and include it in every command. Fallback when no id is given and no lease exists: write allowed (stock pipelines unchanged). When a live lease exists and no id is given: refuse.
- Drop pid liveness entirely (not meaningful for short-lived processes).

Questions:
1. AGREE / AGREE WITH CHANGES / DISAGREE with the expiry-based lease? What TTL and renewal rule?
2. Best way to carry a session id across separate processes for an AI agent: explicit argument, a file the agent creates at session start (path?), or derive from something stable (Claude Code exposes a session id to hooks; a SessionStart hook could write it to a file)? Which is simplest and least error-prone?
3. Anything missing for "kill between output publication and checkpoint write recovers cleanly"?
Keep the answer short and concrete (under 600 words).
