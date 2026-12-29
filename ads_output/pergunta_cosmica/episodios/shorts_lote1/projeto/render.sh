#!/bin/bash
cd "$(dirname "$0")"
for K in "$@"; do
  npx remotion render src_e/index.tsx $K out/$K.mp4 --gl=angle --codec h264 --crf 18 --concurrency 4 --timeout=240000 > out/$K.log 2>&1
  echo "EXIT $K $?" >> out/progress.log
done
