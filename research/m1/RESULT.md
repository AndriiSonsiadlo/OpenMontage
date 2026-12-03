# M1 result: PASSED

Date: 2026-12-03. How the checks work: `README.md`.

## The M1 exit test (doc 13)

> Fresh clone of the fork + restored media renders the golden shots identically within tolerance; old checkout holds nothing unique.

### 1. A fresh clone renders the golden shots identically: PASS

- **Three renders of the same golden set:**
  - `ref`: the old working copy, `/home/dev/projects/OpenMontage`. It has the uncommitted pilot on upstream `2e003e6`.
  - `fork`: the new working copy, `/home/dev/projects/OpenMontage-studio`, at commit `934a85c`.
  - `fresh`: a fresh `git clone` of branch `studio/pilot-baseline` into `/home/dev/m1-fresh`.
    - Its media came only from the M0 backup (`pilot-code.tar`).
    - Its headless browser also came only from the M0 backup (`toolchain-remotion-browser.tar`).
    - Its dependencies came from `npm ci`.
    - Nothing was copied from the old working copy.
- **The golden set:** 49 stills, 9 motion clips and the full soundtrack.
- **The result:** both `fork` and `fresh` match `ref` exactly.
  - It isn't just "within tolerance": the pixels and the sound are identical.
  - The file bytes are identical too.

```
$ bash research/m1/compare.sh ref fresh      (full output: evidence/compare-fresh.txt)
EXACT    stills/*.png                 49 of 49
EXACT    motion/feast_sh13c.mp4
EXACT    motion/rain_low_sit_sh05b.mp4
EXACT    motion/seated_table_sh01a.mp4
EXACT    motion/seated_toast_sh03a.mp4
EXACT    motion/tr_bokeh_sh13a.mp4
EXACT    motion/tr_ember_sh03b.mp4
EXACT    motion/tr_move_sh08a.mp4
EXACT    motion/tr_shatter_sh06.mp4
EXACT    motion/verse_overlay.mp4
EXACT    audio/full.wav (decoded PCM)
RESULT: PASS
```

The `fork` run gave the same output (`evidence/compare-fork.txt`).

The checksum files also match:

```
$ (evidence/checksum-match.txt)
fork: pixels same, audio same, stills bytes same, clip bytes same
fresh: pixels same, audio same, stills bytes same, clip bytes same
ref SHA256SUMS verify OK
```

No render downloaded a browser. All three trees used the same pinned headless browser, the one from the M0 backup.

### 2. The old checkout holds nothing unique (for the pilot): PASS

- **Pilot code:** the code in commit `934a85c` is byte-identical to the old working copy.
  - That covers `src/roadhome`, `src/roadhome2` and `_stills.mjs`.
  - The tracked-file changes are byte-identical to the M0 patch.
  - Evidence: the independent audit below, checks 7 and 8.
- **Pilot media:** `public/roadhome` (48 files) is in the M0 backup, and it is identical to the old copy (`diff -r`: no differences).
- **Pilot project folder:** `projects/the-road-home` has 701 files in both the old copy and the M0 backup. The sizes and paths match.
- **Not pilot material:** these exist only in the old copy. They are not in the fork or the backup.
  - `.env`: credentials. It is never committed.
  - `public/eden`, `eden3d`, `runfaster` and `runfaster_words.json`: media from older experiments.
  - `remotion-composer/projects/`: two older NeuralLearn compositions.
  - `.backlot/`: thumbnails, which can be made again.
  - The ruflo / claude-flow tool folders.
  - The owner decides about these before deleting the old copy.

## The commit audit: 8 of 8 PASS

An independent agent did the audit, without changing anything.

| # | Check | Result |
|---|---|---|
| 1 | `origin` = AndriiSonsiadlo/OpenMontage, `upstream` = calesthio/OpenMontage, nothing pushed | PASS |
| 2 | No media, no `projects/`, no `remotion-composer/public/` in the commit | PASS |
| 3 | No credentials: no `.env*`, no keys or tokens. The only hit is the doc-08 table that describes key patterns. | PASS |
| 4 | No ruflo / claude-flow / serena / graphify files | PASS |
| 5 | `.git/info/exclude` covers all of them (46 sample paths) and hides none of the 433 upstream-tracked `.claude` files | PASS |
| 6 | The `.gitignore` change adds only the ruflo local-data lines | PASS |
| 7 | The tracked-file changes are byte-identical to the M0 `tracked-changes.patch` | PASS |
| 8 | The pilot source is byte-identical to the old working copy (16 files) | PASS |

## Where the golden set is stored

- **Working copy:** `~/studio-data/golden/goodseed-pilot/ref/` (192 MB).
- **Backup copy:** `D:\studio-backup\m1-golden-goodseed-pilot\ref\`. All 60 files verify against `SHA256SUMS`.
- **Checksums in git:** `golden-checksums/`.
  - `SHA256SUMS`: the file bytes.
  - `PIXELS.md5`: the decoded pixels, one line per still and per clip frame.
  - `AUDIO.md5`: the decoded sound.
  - `manifest.json`: the frame list, settings and versions.

## What went wrong, and how it was fixed

- **The browser crashed on the motion clips.** The first attempt rendered all three trees in parallel at the default number of browser tabs. The browser timed out and closed on the motion clips.
  - The stills had already finished in all three trees, and they matched.
  - Fix: the clips and the soundtrack were rendered one tree at a time, with 2 tabs and a longer timeout. These are now the fixed settings in `golden.mjs`.
- **The pinned browser was missing in two trees.** Before that, the old copy and the new copy had no pinned browser in `node_modules/.remotion`. Remotion started to download one into `.remotion/` at the repo root.
  - Fix: that run was stopped and the download deleted. The pinned browser was restored from the M0 backup into all three trees, and the renders were started again. (Finding 3 in `STATUS.md`.)
- **One elapsed time is wrong.** The `elapsedSeconds` value in the reference manifest says 36759. It is wrong: the system clock jumped during that run.
  - It does not affect any picture or sound.

## Open findings, carried to M2

1. **The fonts still load from Google Fonts at render time.** The golden set can be reproduced only while those exact font files are served.
2. **`_stills.mjs` has hard-coded output paths into the old working copy.**
3. **A missing pinned browser is replaced silently by a download.**
