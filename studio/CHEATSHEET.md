# Studio cheatsheet

Quick reminders for running this OpenMontage fork. Details live in `AGENT_GUIDE.md`,
`AGENT_TOOLS.md` and `.claude/skills/studio-*/SKILL.md`.

## What to type

| I want to... | Type |
|---|---|
| Start a new episode for a channel | `/studio-intake` then "new GoodSeed short about ..." |
| Resume an episode | `/studio-intake` then "resume goodseed-lost-sheep-short" |
| Add or review a character, place or element | `/studio-library` |
| Prepare an episode for upload | `/studio-release` |
| One-off video, not for a channel | `/reel <what you want>` |
| Open the progress board | `python -m backlot open <project-id>` (http://localhost:4750) |

Use `/studio-intake` for channel work. It loads that channel's rules, lease and library lock.
Use `/reel` only for one-off videos outside the channels: it runs the plain OpenMontage pipelines
and does not know about channels.

## Keep Backlot current

Backlot draws only from files in `~/studio-data/projects/<id>/`:

- `checkpoint_<stage>.json`: stage status (pending, in progress, awaiting approval, done)
- `artifacts/*.json`: research_brief, script, scene_plan, asset_manifest, edit_decisions, ...
- `renders/`: preview videos (top level only)
- `decision_log.json`

Rules for the agent, worth repeating when a session drifts:

1. Every stage ends with its artifact plus a checkpoint, including hand-built Remotion kit work.
2. Gated stages stop at `awaiting_human`. Approve or reject in chat; the agent then writes `completed`.
3. Put the newest preview in `renders/`.
4. Rework after a stage is done (new cut, new timeline) means rewriting that stage's checkpoint too;
   otherwise the board keeps showing the old version.

If the board is behind, say: "write the artifacts and checkpoints for <project> so Backlot matches
where we are".

`review/index.html` is a second, hand-made page for side-by-side choices (voices, looks, options).
Backlot serves it (no link on the board yet) at `/media/<id>/review/index.html`. The board shows status; the review page
shows choices.

## Where things live

| Path | What |
|---|---|
| `studio/channels/<id>/` | channel rules: channel.yaml, bible, director notes, learnings |
| `remotion-composer/src/channels/<id>/` | that channel's Remotion kit |
| `pipeline_defs/studio-animation.yaml` | the stages GoodSeed runs |
| `~/studio-data/projects/` | episode working folders (outside git; set by `OPENMONTAGE_PROJECTS_DIR`) |
| `~/studio-data/media/` | shared media store, one copy per file |
| `~/studio-data/worktrees/` | locked kit versions for repeatable renders |
| `research/_consult/` | ChatGPT consult requests, answers and agreement ledger |

## Useful commands

```bash
python -m studio validate                      # check every channel and route
python -m studio new-episode --channel goodseed --format short --id goodseed-<slug> --title "..."
python -m studio lease take <project> --stage <stage> --session <id>   # before writing a stage
python -m studio lock resolve <project-dir> --channel goodseed --format short ...  # after proposal approval
python -m studio lock release-check <project-dir>  # rights still pending
python -m studio continuity <project-dir>      # shot-to-shot breaks
git fetch upstream && git log --oneline HEAD..upstream/main   # what upstream added
```

## Tips

- Commit kit code before `lock resolve`; it refuses uncommitted changes.
- Paid calls (ElevenLabs and others) need your OK each time; the agent should state the cost first.
- Before a final render, ask for the half-size preview check (clipping, limbs, transitions).
- Ask for options side by side instead of one pick.
- A new channel = a new folder in `studio/channels/` plus a playbook in `styles/custom/`, then
  `python -m studio validate`.
- If a session wanders off the pipeline, say "back to the pipeline: which stage are we on?"
