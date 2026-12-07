# Compose Director - LuckyPick Short

Turn the brief and assets into the final render with the channel kit.

## Process
1. Write the Short's data file in `remotion-composer/src/channels/luckypick/episodes/` and register it in `Root.tsx`. Reuse the kit (`kit/Board.tsx`, `kit/SpinItems.tsx`, `kit/SlipkinRig.tsx`); extend the kit rather than copying it.
2. Render 1080x1920 at 30 fps. Length follows content: 150 frames by default, 195 when a second reaction earns it.
3. Layout QA (owner, 2026-12-07; rules in director-notes Board and Reaction): grid from kit `gridLayout` (equal gaps, no per-cell offsets); header below y=90; every label inside its cell (kit fits it); no item, prop, line or text covering another cell's item or label or cut off, checked on every frame including prop tips; the bottom panel is a meme on every frame; seam caption stroke clears the bottom row.
4. QA, all from `studio/channels/luckypick/channel.yaml` `qa`: caption safe area, loudness (-15 LUFS +/-1), black or frozen frames, exact duration. Then watch two loops with sound (seam, mix) and one muted (rule and payoff readable). Key frames alone do not prove these.
5. ChatGPT key-frame review (`consult.py --image`, one image per request). Apply fixes unless an owner note overrides; log the round in the ledger.

## Checkpoint
`render_report` (each output needs `path`, `format`, `resolution`, `duration_seconds`; QA results in `verification_notes`) and `final_review` (`checks` object with `technical_probe`, `visual_spotcheck`, `audio_spotcheck`, `promise_preservation` with `render_runtime_used: remotion`, `subtitle_check`). Status `completed`.

## Render runtime
Route by `render_runtime` from the brief; for LuckyPick it is always `remotion` (the channel kit). HyperFrames is deferred for this channel: if a Short ever needs it, stop and say so instead of switching silently.
