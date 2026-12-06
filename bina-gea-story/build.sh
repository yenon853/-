#!/usr/bin/env bash
# Full build: narration → audio/timeline/subtitles → frames → MP4.
# Usage: ./build.sh [hila|avri] [--tts]   (--tts regenerates the narration segments from scripts/segments.txt)
set -euo pipefail
cd "$(dirname "$0")"
VOICE="${1:-hila}"; ID="he-IL-${VOICE^}Neural"
[[ "${2:-}" == "--tts" || ! -f "audio/seg_${VOICE}/segments.json" ]] && python3 scripts/gen_segments.py "$ID" "audio/seg_${VOICE}"
python3 scripts/build_audio.py "audio/seg_${VOICE}" "build/${VOICE}"     # also writes web/timeline.js
rm -rf "build/${VOICE}/frames"
node scripts/render_frames.js "build/${VOICE}/frames"
END=$(python3 -c "import json;print(json.load(open('build/${VOICE}/timeline.json'))['end'])")
ffmpeg -y -v error -framerate 30 -i "build/${VOICE}/frames/f_%05d.png" -i "build/${VOICE}/mix.wav" \
  -map 0:v -map 1:a -t "$END" -c:v libx264 -preset slow -crf 17 -profile:v high -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "build/${VOICE}/bina-gea-story.mp4"
rm -rf "build/${VOICE}/frames"
echo "built build/${VOICE}/bina-gea-story.mp4 (${END}s)"
