# Studio status (read this first in a new session)

Last updated: 2026-12-02. Next step for a new session: start **M1** (doc 13).

## Where things stand
- **Architecture:** approved by the owner. See `00-executive-summary.md` (overview), `11-recommended-architecture.md` (design), `13-implementation-roadmap.md` (milestones M0-M11), `specs/`.
- **Open decisions:** the owner delegated them. Claude and ChatGPT settled them; see `_consult/agreement-ledger.md`, section "Owner-delegated decisions".
  - Paid calls: the agent calls a provider only after the owner's OK for that call. Prepaid balances stay small, with auto-recharge off.
  - Security key: later.
  - Owner-only actions (YouTube Studio, provider dashboards): a separate Windows account on the same PC.
  - Backup: D: now; restic on D: plus an encrypted off-site copy at M9.
  - Country: treated as Poland/EU until the owner confirms. Do not run MiniMax H3, Pika H3 Flex or HunyuanVideo weights locally until their licenses are checked.
- **Implemented:** only M0. Nothing in the OpenMontage code or settings was changed.

## M0 result: PASSED, with one finding
- **Backup:** `D:\studio-backup\m0-goodseed-pilot\` (`/mnt/d/...`, 1.6 GB). It holds the pilot code and its gitignored assets (`public/roadhome`), the full project folder, the patch for edited tracked files, the base commit, `node_modules`, the pinned headless browser, and `SHA256SUMS` (all files verify).
- **Restore test:** a fresh clone at `/home/dev/m0-restore`, rebuilt only from the backup. Shot sh01a (frames 72-160 of `RoadHome2`) was rendered there and from the original tree.
  - Result: all 89 frames are bit-identical (SSIM 1.0 on every frame) and the decoded audio is identical.
  - Evidence: `m0-evidence/` in the backup folder.
- **Finding:** the render needs internet access. The pilot loads the Nunito and Lora fonts from Google Fonts at render time (`@remotion/google-fonts` in `RoadHome2.tsx:5-6`). With the network blocked, the render fails.
  - Fix in M2: bundle the font files locally with the kit, and back them up as part of it.
  - Until then the pilot is reproducible only while Google Fonts serves those exact files.

## Next steps (in order; do not skip)
1. **M1:** clone the owner's fork (github.com/AndriiSonsiadlo/OpenMontage). Set `origin` = the fork and `upstream` = calesthio/OpenMontage. Commit the pilot code on branch `studio/pilot-baseline`, without media or credentials. Capture the golden frames.
2. **M3a, then M2:** the atelier clean-staging patch, then extract the GoodSeed kit, including local fonts.
3. Then M3b, M4, M3c, M5 and M6, as in doc 13.

## Notes for the next session
- Working copy: `/home/dev/projects/OpenMontage`, still on upstream `main`, with uncommitted pilot changes. The backup above protects them.
- Scratch folders you can delete after M1: `/home/dev/m0-restore` and `/home/dev/m0-test`.
- New unrelated untracked files (ruflo / claude-flow setup: `.claude-flow/`, `.claude/agents/`, many `.claude/commands/*`, `.claude/settings.json`) appeared during this session. They were not created by this work. Decide in M1 whether they belong in the fork.
- ChatGPT reviewer: `research/_consult/consult.py`; model from `OPENAI_MODEL` (default `gpt-6.2-astra`). Total so far: 10 calls, about USD 2.19 estimated (`_consult/usage.jsonl`).
- Owner rules: no emojis; no wall-clock estimates; ask before credit-spending calls; Windows Chrome only.
