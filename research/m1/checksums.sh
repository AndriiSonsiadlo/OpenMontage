#!/usr/bin/env bash
# M1: record checksums for a golden set.
#
# Usage: checksums.sh <golden dir>
# Writes, inside <golden dir>:
#   SHA256SUMS     sha256 of every file (stills, motion, audio, manifest)
#   PIXELS.md5     md5 of decoded pixels per still and per motion frame
#                  (framemd5), so a re-encode with the same picture still matches
#   AUDIO.md5      md5 of the decoded PCM of full.wav and of each segment's audio
set -eu
cd "$1"
find stills motion audio manifest.json -type f | sort | xargs sha256sum > SHA256SUMS
: > PIXELS.md5
for f in $(ls stills/*.png motion/*.mp4); do
  ffmpeg -v error -i "$f" -map 0:v -f framemd5 - | grep -v '^#' | awk -v f="$f" -F', *' '{print f, $2, $NF}' >> PIXELS.md5
done
: > AUDIO.md5
for f in audio/full.wav $(ls motion/*.mp4); do
  echo "$(ffmpeg -v error -i "$f" -map 0:a -f s16le - | md5sum | cut -d' ' -f1)  $f" >> AUDIO.md5
done
echo "files: $(wc -l < SHA256SUMS)  pixel lines: $(wc -l < PIXELS.md5)  audio lines: $(wc -l < AUDIO.md5)"
