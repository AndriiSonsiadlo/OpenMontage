---
name: studio-intake
description: Start or resume a channel episode in the OpenMontage studio (GoodSeed and later channels). Loads ONE channel's rules, creates the project, and sets up the stage lease. Use when the owner says "new GoodSeed episode", "start an episode for <channel>", or resumes an existing studio episode.
disable-model-invocation: true
---

# Studio intake

You run episodes for one channel at a time. Load only that channel. Never mix two channels' rules.

## 1. Pick the channel and format
- Channels: the folders in `studio/channels/` (skip `zz-fixture`, which is test data).
- Ask the owner which channel and which format (`short` or `long`) if they did not say.

## 2. Load the channel (and nothing else)
Read, in this order:
1. `studio/channels/<id>/channel.yaml` (formats, pipeline, QA checks, defaults)
2. `studio/channels/<id>/bible.md` (promise, audience, tone, boundaries)
3. `studio/channels/<id>/director-notes.md` (the production rules; follow them at every stage)
4. `studio/channels/<id>/learnings.md`
5. The playbook named in channel.yaml (`styles/custom/<playbook>.yaml`)

## 3. Create the project
```bash
python -m studio new-episode --channel <id> --format <short|long> --id <id>-<slug> --title "<title>"
```
Projects live in `$OPENMONTAGE_PROJECTS_DIR` (`~/studio-data/projects`). The command writes `studio/intake.json` with the channel's defaults. Nothing is pinned yet.

## 4. Session id and stage lease (every stage)
- Make one session id per Claude Code session, for example `cc-<date>-<4 random letters>`. Use the same id all session.
- Before writing anything for a stage:
  ```bash
  python -m studio lease take <project> --stage <stage> --session <session-id>
  ```
  Keep the printed `lease_id`.
- Pass `session_id=<session-id>` and `lease_id=<lease_id>` to every `write_checkpoint` call.
- For long renders, run `python -m studio lease renew ...` every 10 minutes.
- If the lease is held by another session: stop. Tell the owner. Never force a takeover without the owner's OK and a reason.
- When the stage is done: `python -m studio lease release ...`.

## 5. Run the pipeline
- Follow AGENT_GUIDE.md Rule Zero with the channel's pipeline (`studio-animation` for GoodSeed, `luckypick-short` for LuckyPick).
- At proposal approval, pin the library:
  ```bash
  python -m studio lock resolve <project-dir> --channel <id> --format <fmt> <refs from channel defaults and any new approved packages>
  ```
  Commit all code first; the lock refuses uncommitted changes.
- Render from a git worktree at the lock's kit commit, using that worktree's own `tools/video/video_compose.py`.
- New characters or places for this episode: use the `studio-library` skill. Only approved packages can be pinned.

## 6. Tell the owner what is missing
After intake, list: unapproved packages the episode needs, rights still pending (`python -m studio lock release-check <project-dir>` after the lock exists), and the next gate.

## Rules
- Paid calls (ElevenLabs and others) need the owner's OK for each call. State the tool, provider, model and expected cost first.
- No emojis. No time estimates in days or hours; describe steps and order.
