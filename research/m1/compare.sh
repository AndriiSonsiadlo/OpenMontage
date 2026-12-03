#!/usr/bin/env bash
# M1 golden check: compare a candidate golden set against the reference set.
#
# Usage: compare.sh <reference dir> <candidate dir>
#
# For each still and motion segment:
#   - exact pixel match: compares decoded pixels (framemd5), not file bytes,
#     because encoders may write different container metadata
#   - if pixels differ, reports the lowest SSIM (1.0 = identical; the M1
#     tolerance is SSIM >= 0.99 on every frame)
# For audio: compares the decoded PCM (md5 of raw samples).
# Exit code 0 only if every item passes.
set -u
REF=$1; CAND=$2; TOL=0.99; fail=0

pix() { ffmpeg -v error -i "$1" -map 0:v -f framemd5 - | grep -v '^#'; }
minssim() {
  ffmpeg -v error -i "$1" -i "$2" -lavfi ssim=stats_file=- -f null - \
    | awk '{for(i=1;i<=NF;i++) if($i ~ /^All:/){split($i,a,":"); v=a[2]+0; if(min==""||v<min)min=v}} END{print (min==""?"n/a":min)}'
}

check() {  # $1 = relative path
  local r="$REF/$1" c="$CAND/$1"
  if [ ! -f "$c" ]; then echo "MISSING  $1"; fail=1; return; fi
  if [ "$(pix "$r")" = "$(pix "$c")" ]; then echo "EXACT    $1"; return; fi
  local s; s=$(minssim "$r" "$c")
  if awk -v s="$s" -v t="$TOL" 'BEGIN{exit !(s+0>=t)}'; then echo "CLOSE    $1  min SSIM $s"
  else echo "DIFFERS  $1  min SSIM $s"; fail=1; fi
}

for f in $(cd "$REF" && ls stills/*.png motion/*.mp4); do check "$f"; done

pcm() { ffmpeg -v error -i "$1" -map 0:a -f s16le - | md5sum | cut -d' ' -f1; }
if [ "$(pcm "$REF/audio/full.wav")" = "$(pcm "$CAND/audio/full.wav")" ]; then echo "EXACT    audio/full.wav (decoded PCM)"
else echo "DIFFERS  audio/full.wav (decoded PCM)"; fail=1; fi
for f in $(cd "$REF" && ls motion/*.mp4); do
  if [ "$(pcm "$REF/$f")" = "$(pcm "$CAND/$f")" ]; then :; else echo "DIFFERS  $f audio track"; fail=1; fi
done

[ $fail = 0 ] && echo "RESULT: PASS" || echo "RESULT: FAIL"
exit $fail
