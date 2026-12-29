#!/bin/bash
# re-render audio only and remux onto existing video
cd "$(dirname "$0")"
for K in "$@"; do
  npx remotion render src_e/index.tsx $K out/${K}_a.wav --codec wav > out/${K}_a.log 2>&1
  ffmpeg -v error -y -i out/$K.mp4 -i out/${K}_a.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -preset medium -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -movflags +faststart out/final/$K.mp4
  echo "AUDIO $K $?" >> out/progress.log
done
