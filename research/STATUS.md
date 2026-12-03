# Studio status (read this first in a new session)

Last updated: 2026-12-03. Next step for a new session: **M3a, then M2** (doc 13). Do not start without the owner.

## Where things stand
- **Architecture:** approved by the owner. See `00-executive-summary.md` (overview), `11-recommended-architecture.md` (design), `13-implementation-roadmap.md` (milestones M0-M11), `specs/`.
- **Open decisions:** the owner delegated them. Claude and ChatGPT settled them; see `_consult/agreement-ledger.md`, section "Owner-delegated decisions".
  - Paid calls: the agent calls a provider only after the owner's OK for that call. Prepaid balances stay small, with auto-recharge off.
  - Security key: later.
  - Owner-only actions (YouTube Studio, provider dashboards): a separate Windows account on the same PC.
  - Backup: D: now; restic on D: plus an encrypted off-site copy at M9.
  - Country: treated as Poland/EU until the owner confirms. Do not run MiniMax H3, Pika H3 Flex or HunyuanVideo weights locally until their licenses are checked.
- **Implemented:** M0 and M1. The pilot code is now committed on a fork branch. No OpenMontage code was changed beyond the pilot itself.

## M0 result: PASSED, with one finding
- **Backup:** `D:\studio-backup\m0-goodseed-pilot\` (`/mnt/d/...`, 1.6 GB). It holds the pilot code and its gitignored assets (`public/roadhome`), the full project folder, the patch for edited tracked files, the base commit, `node_modules`, the pinned headless browser, and `SHA256SUMS` (all files verify).
- **Restore test:** a fresh clone rebuilt only from the backup rendered shot sh01a bit-identically to the original tree (all 89 frames, plus audio).
- **Finding:** the render needs internet access for fonts. See finding 1 below.

## M1 result: PASSED, everything identical
- **New working copy:** `/home/dev/projects/OpenMontage-studio`.
  - Branch: `studio/pilot-baseline`.
  - Commits on top of upstream `main` (`2e003e6`):
    1. `934a85c`: the pilot code.
    2. The next commit: the M1 tools and records (`research/m1`) and this status update.
  - Remotes: `origin` = github.com/AndriiSonsiadlo/OpenMontage (the owner's fork), `upstream` = github.com/calesthio/OpenMontage.
  - **Not pushed.** Waiting for the owner's OK.
- **Golden set:** fixed reference renders of the pilot (composition `RoadHome2`). Later milestones must reproduce them.
  - Contents: 49 stills, 9 short motion clips, and the full soundtrack as WAV.
  - Media: `~/studio-data/golden/goodseed-pilot/ref/` (not in git). Backup copy: `D:\studio-backup\m1-golden-goodseed-pilot\` (verified).
  - Checksums: committed in `research/m1/golden-checksums/`.
  - How to render and compare: `research/m1/README.md`.
- **Fresh-clone check:** a fresh clone of the fork, plus restored media, rendered the golden set again.
  - Media and the headless browser came only from the M0 backup; nothing was copied from the old working copy.
  - Stills: 49 of 49 identical, pixel for pixel.
  - Motion clips: 9 of 9 identical, every frame.
  - Audio: the decoded sound is identical.
  - The new working copy gave the same result.
  - Evidence: `research/m1/RESULT.md`.
- **Commit audit:** an independent agent checked the commits. 8 of 8 checks passed:
  - No media in git.
  - No credentials in git.
  - No ruflo / claude-flow files in git.
  - The local exclude list hides no file that upstream tracks.
  - The tracked-file changes are byte-identical to the M0 patch.
  - The pilot code is byte-identical to the old working copy.
- **ruflo / claude-flow files:** decided. They are local tooling, not part of the fork.
  - They are hidden with `.git/info/exclude` (local only), not with `.gitignore`.
  - So the fork's `.gitignore` stays the same as upstream for these files.

## Findings (open)
1. **Fonts need the internet.** The pilot loads Nunito and Lora from Google Fonts at render time (`@remotion/google-fonts` in `RoadHome2.tsx`). With no network, the render fails. Unchanged from M0.
   - Fix in M2: bundle the font files with the kit and back them up with it.
   - Until then, the golden set is reproducible only while Google Fonts serves those exact files.
2. **`remotion-composer/_stills.mjs` writes into the old working copy.** Its output paths are hard-coded to `/home/dev/projects/OpenMontage/projects/...`.
   - Fix in M2, when the kit is extracted.
   - Until then, do not run it from the new working copy without checking where it writes.
3. **A missing browser is replaced silently.** If the pinned headless browser is missing, Remotion downloads another one into `.remotion/` at the repo root. That one may be a different version.
   - Always restore the pinned one first, from the M0 backup: `toolchain-remotion-browser.tar` (chrome-headless-shell 149.0.7790.0).

## Next steps (in order; do not skip)
1. **Owner review of M1.** The owner checks this status and `research/m1/RESULT.md`, then decides on pushing the branch.
2. **M3a, then M2:** the atelier clean-staging patch, then extract the GoodSeed kit, with local fonts (finding 1) and fixed output paths (finding 2). M2 must pass the golden set.
3. Then M3b, M4, M3c, M5 and M6, as in doc 13.

Do not start any of these without the owner.

## Notes for the next session
- **Work in the new copy:** `/home/dev/projects/OpenMontage-studio`. All rendering happens there now.
- **Old working copy:** `/home/dev/projects/OpenMontage` stays as is for now. It is still on upstream `main` with the uncommitted pilot. It is no longer needed for rendering.
  - Files that exist only there (in neither the fork nor the M0 backup):
    - `.env`: credentials. Never commit it.
    - `remotion-composer/public/eden/`, `eden3d/`, `runfaster/`, `runfaster_words.json`: media from older, unrelated experiments.
    - `remotion-composer/projects/`: two older NeuralLearn compositions.
    - `.backlot/`: board thumbnails. These can be made again.
    - The ruflo / claude-flow tool folders.
  - Before deleting the old copy, the owner decides whether to back up the eden / runfaster media (and keeps `.env` somewhere safe).
- **Scratch folders you can delete:**
  - Now: `/home/dev/m0-restore`, `/home/dev/m0-test`.
  - After the owner reviews M1: `/home/dev/m1-fresh`.
- **ChatGPT reviewer:** `research/_consult/consult.py`; model from `OPENAI_MODEL` (default `gpt-6.2-astra`). No new calls were made in M1. Total so far: 10 calls, about USD 2.19 estimated (`_consult/usage.jsonl`).
- **Owner rules:** no emojis; no wall-clock estimates; ask before credit-spending calls; Windows Chrome only.
