# Idea Director - LuckyPick Short

Plan one Short before any asset is made or bought. No owner gate: the owner wants publish-ready Shorts without interruption.

## Read first
- `studio/channels/luckypick/director-notes.md` (binding rules) and `bible.md`
- `studio/channels/luckypick/learnings.md`
- The `brief` checkpoints and `upload.md` of the last three LuckyPick projects in `~/studio-data/projects/`

## Process
1. Write the premise and payoff in one sentence each.
2. Pick a single-outcome rule (last like digit, birthday month and similar; never pick-several). Map every digit 0-9 to exactly one cell; `0/1` share a cell. Check: no digit missing, none in two cells.
3. Choose food family, gag cell, Slipkin's cell, action and props, meme directions and music direction. Slipkin's action must cause the payoff, not decorate it.
4. Novelty check:
   - Against the previous Short: every variable (rule wording, food, gag cell, Slipkin cell/action/props, memes, music, layout) differs.
   - Against the last three and the closest older match: premise, setup, action, timing, payoff and the audio's role.
   - Write: "Returning viewers get a different experience here because ___." If the answer is only new food, wording, positions or soundtrack, rework the premise.
5. Consult ChatGPT on the plan: `research/_consult/consult.py --system research/_consult/luckypick-system.md`. Owner notes override ChatGPT. Log the round in `research/_consult/agreement-ledger.md`.

## Checkpoint
`brief` (schema `schemas/artifacts/brief.schema.json`, `target_platform: youtube`). Put the Short fields in `brief.metadata`: `rule`, `digit_map`, `gag_cell`, `slipkin` (cell, action, props), `memes`, `music`, `novelty_sentence`, `compared_with` (project ids), `consult` (output file). Log choices in `decision_log`. Status `completed`.

## Render runtime
`render_runtime` is fixed to `remotion` for this channel: the board, spin items and Slipkin rig are a Remotion kit. hyperframes is not used, because rebuilding the kit there would change every Short's look. Log it once per Short as a `render_runtime_selection` decision ("channel kit, owner-approved channel setup"); do not ask the owner.
