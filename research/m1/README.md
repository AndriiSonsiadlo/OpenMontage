# M1: fork, baseline branch and golden frames

This folder holds the tools and records for milestone M1 (see `../13-implementation-roadmap.md`).
Results and evidence are in `RESULT.md`.

## What the golden set is

A fixed set of renders of the GoodSeed pilot (composition `RoadHome2`), made before any code is moved.
Later milestones (M2 kit extraction) must still produce the same pictures and sound.

- `stills/`: 49 full-size PNG frames.
  - The middle frame of each of the 24 shots.
  - The frame at each of the 23 cuts (the centre of each transition).
  - 2 frames of the verse overlay.
- `motion/`: 9 short clips (H.264 with audio).
  - Seated limbs: `seated_toast_sh03a`, `seated_table_sh01a`.
  - Occlusion: `seated_table_sh01a`, `feast_sh13c`.
  - Line weight: `rain_low_sit_sh05b`.
  - Verse overlay: `verse_overlay`.
  - Transitions: `tr_ember_sh03b`, `tr_shatter_sh06`, `tr_move_sh08a`, `tr_bokeh_sh13a`.
- `audio/full.wav`: the whole soundtrack.
- `manifest.json`: the frame numbers, render settings and versions used.

The media is not in git. It is stored at `~/studio-data/golden/goodseed-pilot/ref/`.
Its checksums are in git, in `golden-checksums/`:
- `SHA256SUMS`: the exact bytes of every file.
- `PIXELS.md5`: the decoded pixels of every still and every clip frame.
- `AUDIO.md5`: the decoded sound samples.

## How to render it

Requirements:
- Restore `remotion-composer/public/roadhome/` from the M0 backup (`pilot-code.tar`).
- Run `npm ci` in `remotion-composer/`.
- Restore the pinned browser into `remotion-composer/node_modules/.remotion/` from `toolchain-remotion-browser.tar`.
- Internet access: the fonts load from Google Fonts at render time. M2 fixes this.

```bash
cd remotion-composer
node ../research/m1/golden.mjs . <output dir>
bash ../research/m1/checksums.sh <output dir>
bash ../research/m1/compare.sh ~/studio-data/golden/goodseed-pilot/ref <output dir>
```

`compare.sh` checks every still, clip and the audio:
- `EXACT`: the decoded pixels or sound are identical.
- `CLOSE`: the pixels differ, but the lowest similarity score (SSIM) on any frame is at least 0.99. This is the tolerance.
- `DIFFERS` or `MISSING`: the check fails.

The script exits with 0 only if everything passes.

Fixed render settings:
- Scale 1.
- PNG stills.
- `gl: "angle"`, the same as the pilot's `_stills.mjs`.
- Default composition props (`verseStyle: "soft"`).
- Clips and audio render with 2 browser tabs and a 240-second timeout per frame.

## Toolchain at capture

| Item | Value |
|---|---|
| Node / npm | v22.22.1 / 9.2.0 |
| remotion, @remotion/renderer, @remotion/bundler, @remotion/google-fonts, @remotion/three | 4.0.484 |
| three / react | 0.169.0 / 18.3.1 |
| Headless browser (chrome-headless-shell) | 149.0.7790.0 |
| `remotion-composer/package-lock.json` sha256 | `d581f57d92de0fda0b7052eaaaec76dfbd0f1250261cd425998e741608df4b6f` |
| ffmpeg (checks only) | N-126826-gc0e8b139fd-20260924 |

## Things to watch

- If the pinned browser folder is missing, Remotion downloads a browser into `.remotion/` at the repo root.
  - That browser may not be the pinned one.
  - Always restore it from the M0 backup first.
