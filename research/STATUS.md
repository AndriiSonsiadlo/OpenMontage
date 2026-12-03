# Studio status (read this first in a new session)

Last updated: 2026-12-03. The owner said to keep going without waiting (2026-12-03). M3a is done. M2 is DONE: the owner approved the side-by-side review (2026-12-03). M3b and M3c are done too. M4 is DONE: the owner approved 4 library packages as the creative baseline (after a ChatGPT review). Next: M5.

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

## M3a result: DONE (commit 812d666)
- Each atelier render now gets a new staging folder, `remotion-composer/projects/_atelier-<slug>-<random>/`. It is deleted when the render ends, also when the render fails.
- Fixed: deleted files left in staging, restored older files skipped, two projects sharing one folder, and wrong names when the repo sits under a folder called `projects`.
- Tests: 9 new tests pass. Full suite: 3037 passed, 1 failed. The failure (`test_bmts_lite`) also happens without this change: the machine has `python3` but no `python` command.

## M2 progress
- Note on M3a vs the roadmap text: the roadmap asked for a lock around copy, bundle and render. It was not needed: each render now has its own folder, so two renders cannot collide. A render killed with `kill -9` leaves its `_atelier-*` folder behind; the marker file inside makes it safe to delete later.
- Step 1 DONE (commit 4086f4e): Nunito and Lora are now local files in `remotion-composer/src/fonts/` (with their OFL licences). Finding 1 is fixed.
  - Proof: the full golden set rendered with no internet matches the M1 reference exactly, 59 of 59 (`m1/evidence/compare-m2-offline-fonts.txt`).
  - How the offline render was run: `unshare -rn sh -c "ip link set lo up && node ../research/m1/golden.mjs . <out>"`. Loopback must stay up because Remotion talks to its own local server.
- Step 2 DONE (commit ef13597): the reusable kit is now in `remotion-composer/src/channels/goodseed/kit/` (toon, paint, engine, animals, cast, plus `index.ts`). The pilot story stays in `src/roadhome2/` and imports the kit.
  - Golden set, rendered offline through the kit: 58 of 59 exact, 1 close (`tr_move_sh08a`, lowest SSIM 0.9925). That clip, rendered 3 more times, matched the reference exactly each time, so it was a one-off render variation. Evidence: `m1/evidence/compare-m2-kit.txt`.
  - New scene from the kit only: composition `GoodSeedKitSmoke` (father and dog at the barn). It imports no pilot code and renders.
  - `_stills.mjs` now finds its paths itself and takes `OUT_DIR`. Finding 2 is fixed.
- Step 3 DONE: worktrees. Two git worktrees at different commits (`4086f4e`, before the kit move, and `ef13597`, after it) rendered the clip `seated_table_sh01a` at the same time, offline. Both matched the reference exactly.
  - Partly answered (where a worktree gets its files): for a direct `node` render, code comes from the worktree. `node_modules` and the gitignored `public/roadhome` do not exist in a new worktree. Here `node_modules` was a link to the main copy, and `public/roadhome` was copied in. M4 should make this one command.
  - Still open: the Python `video_compose` atelier path takes the composer folder from where its own file sits. So it must be run from the worktree's own copy of the tool, or it will use the main checkout's live kit. M4 tests this with `media materialize`.
  - Worktrees: `~/studio-data/worktrees/m2-a` and `m2-b`. Remove them with `git worktree remove` after the review.
- APPROVED by the owner (2026-12-03): the side-by-side check. Review page: `~/studio-data/golden/goodseed-pilot/m2-review.html` (reference on the left, new render on the right). It was opened in Windows Chrome.

## M3b result: DONE (commits 80a8be9, 22e3b29, 781b3fe)
- Only one session at a time can change a project (code: `lib/project_lock.py`).
- **Stage lease** (file `.stage.lease`): a session takes the project for a stage and gets a `lease_id`.
  - The lease lasts 30 minutes. Each write by the holder renews it.
  - Another session is refused while it is live. It can take over after the lease expires, or by force with a reason. Both are recorded.
  - An old `lease_id` can neither write nor release.
- **Write lock**: each checkpoint write holds a short operating-system lock. The decision log is written safely (temp file, then swap).
- **Revision check**: a write can pass the revision its work was based on. If someone wrote since, it is refused. The revision only goes up after a successful write.
- The lock and repair commands use the same rules.
- Design agreed with ChatGPT (`_consult/out/m3b-lease.md`, about USD 0.03).
- Still to do in M5: the studio skills must take the lease and pass the ids on every call. ChatGPT also suggested one "manifest" file per stage, so outputs appear all at once.

## M3c result: DONE (commit baa3ac6)
- A pipeline that is not in the built-in list now takes its default video type from `metadata.delivery_promise_default` in its own YAML. `studio-animation` (M5) will set `motion_led`.
- 4 new tests. Stock pipelines unchanged.

## M4 result: BUILT (commits 38cda72 to d2bcf1a)
New `studio/` package, run from the repo root with `python -m studio <command>`:
- `validate`: checks every channel, the paid-route table, every library package and the owner's event files.
- `media put | verify | materialize`: the media store at `~/studio-data/media`. Files are stored under their content hash and are read-only. `materialize` always copies.
- `lock resolve | verify`: the episode lock (exact package versions an episode uses).
- `event approved|deprecated|revoked|rejected_review <ref> --statement "..."`: OWNER ONLY. Records an approval for the package's exact current content.
- `repair-decision-log <project>`: moves invalid decision categories out of a decision log, keeping the original in an archive.

Data:
- `studio/routes.yaml`: the owner's list of paid routes (ElevenLabs voice and music). Channels can only lower a ceiling.
- `studio/channels/zz-fixture/`: a test channel, added with no core code changes.
- `studio/channels/goodseed/`: channel.yaml, bible.md, director-notes.md (the full style-pack rules), learnings.md. The playbook is `styles/custom/goodseed.yaml`.
- GoodSeed library candidates: `character:daniel@1`, `character:father@1`, `environment:estate@1`, `element:verse-overlay@1`, `voice:narrator-jon@1`. Each image candidate has golden frames in the media store.

Pilot project moved: a copy is at `~/studio-data/projects/the-road-home` (the original in the old checkout is untouched).
- Its decision log was repaired: 13 kept, 2 moved (`d11` transitions, `d12` ending). It now passes the standard check.
- `project.json` now has `series: goodseed`.
- Backlot started with `OPENMONTAGE_PROJECTS_DIR=$HOME/studio-data/projects` shows it.

Tests: 38 in `studio/tests`, all pass with no API keys.

Not done in M4 (moved on):
- Channel workflows say `animation` until `studio-animation` exists (M5).
- Rendering through the Python `video_compose` tool from a worktree is still unproven (see M2 notes). Do this in M5, where the preview render is built.
- The episode lock does not yet record the pipeline and its fingerprint, has no schema file, and does not refuse a dirty repo. Fix in M5, before M6 writes a real lock.

Fixes after review (commit 7aff63f):
- The verse overlay is now in the kit (`kit/VerseOverlay.tsx`). Reference set still matches exactly, 59 of 59.
- The kit carries the MIT notice for `toon.ts` (from mromidev/claude-animated-shorts). The package rights say so.
- The package fingerprint method is frozen and pinned by a test.

Settings:
- `OPENMONTAGE_PROJECTS_DIR=/home/dev/studio-data/projects` is set in `.claude/settings.local.json` (local, not in git), so every future session writes projects there.
- `make test` now runs `studio/tests` too. Full suite: 3108 passed, 1 failed (the known `test_bmts_lite`: the machine has no `python` command).

## M4 library approval (2026-12-03)
- The owner said the library looks good. ChatGPT reviewed it in 2 rounds (`_consult/agreement-ledger.md`).
- Approved as the creative baseline: `character:daniel@1`, `character:father@1`, `environment:estate@1`, `element:verse-overlay@1`. They are the GoodSeed channel defaults now.
- Their commercial rights are marked `pending`. Publishing is blocked until they are cleared (see the owner queue).
- `voice:narrator-jon@1` is on hold until the ElevenLabs terms are recorded.

## Owner queue (only the owner can do these)
- Push `studio/pilot-baseline` to the fork.
- Offer the M3a patch upstream (or not).
- Any paid call (ElevenLabs and others) needs the owner's OK for that call.
- Clear the rights, so episodes can be published. `python -m studio lock release-check <project>` blocks publishing until these are done:
  - Style pack: write a dated statement naming the cartoon-short-kit version, what it was built from, and that it has no licence terms beyond MIT. Then set `commercial_clearance: cleared` in daniel, father and estate (as new versions @2, since approved packages cannot change).
  - KJV text: record the terms that apply where the channel publishes (the UK has Crown rights on the KJV).
  - Narrator voice: record the ElevenLabs terms for your plan, then approve `goodseed:voice:narrator-jon@1`.
- Confirm the GoodSeed budget numbers in channel.yaml (placeholders: short USD 6, long USD 25).
- Delete the scratch folders listed below, if wanted.

## Findings (open)
1. **[FIXED in M2 step 1] Fonts need the internet.** The pilot loads Nunito and Lora from Google Fonts at render time (`@remotion/google-fonts` in `RoadHome2.tsx`). With no network, the render fails. Unchanged from M0.
   - Fix in M2: bundle the font files with the kit and back them up with it.
   - Until then, the golden set is reproducible only while Google Fonts serves those exact files.
2. **[FIXED in M2 step 2] `remotion-composer/_stills.mjs` wrote into the old working copy.** Its output paths are hard-coded to `/home/dev/projects/OpenMontage/projects/...`.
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

## M5: DONE (2026-12-03)
- studio-animation pipeline: edit needs the owner's approval; a drift test keeps it equal to stock animation otherwise.
- Preview gate: compose and the final render refuse unless the edit preview is approved and neither the preview nor its inputs (keyframes, assets, edit decisions) changed.
- Commands: `new-episode` (one channel only), `lease take|renew|release|show`, `continuity`.
- Skills: studio-intake and studio-release (owner-invoked), studio-library (drafts only).
- Read-only reviewer agents: script, continuity, compliance.
- Episode lock: records the pipeline and its fingerprint, has a schema, refuses uncommitted code.
- Worktree renders use the worktree's own kit (research/m1/evidence/m5-worktree-atelier.txt).
- Commit check for git and Claude Code (opt-in; studio/hooks/README.md).
- ChatGPT review: research/_consult/out/m5-review.md; both gaps fixed.
- Next: M6 (GoodSeed episode 2 plus a Short). Paid voice and music calls need the owner's OK.
