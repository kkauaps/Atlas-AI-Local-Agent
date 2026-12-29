#!/bin/bash
cd "$(dirname "$0")"
npx remotion render src_e/index.tsx universo out/universo.mp4 --gl=angle --codec h264 --crf 18 --concurrency 4 --timeout=240000 > out/universo.log 2>&1
echo "EXIT universo $?" >> out/progress.log
ffmpeg -v error -y -i out/universo.mp4 -c:v libx264 -crf 21 -preset medium -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -movflags +faststart out/final/universo.mp4
echo "FINAL universo $?" >> out/progress.log
