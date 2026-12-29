#!/bin/bash
cd "$(dirname "$0")"
fin(){ K=$1; A=out/$K.mp4
  if [ "$K" = asteroide ]; then npx remotion render src_e/index.tsx $K out/${K}_a.wav --codec wav > out/${K}_a.log 2>&1;
    ffmpeg -v error -y -i $A -i out/${K}_a.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -preset medium -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -movflags +faststart out/final/$K.mp4
  else ffmpeg -v error -y -i $A -c:v libx264 -crf 21 -preset medium -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -movflags +faststart out/final/$K.mp4; fi
  echo "FINAL $K $?" >> out/progress.log; }
until grep -q "EXIT asteroide" out/progress.log 2>/dev/null; do sleep 20; done
fin asteroide
for K in carrington amazonia terremotos noronha lua diamante; do
  npx remotion render src_e/index.tsx $K out/$K.mp4 --gl=angle --codec h264 --crf 18 --concurrency 4 --timeout=240000 > out/$K.log 2>&1
  echo "EXIT $K $?" >> out/progress.log; fin $K
done
echo ALLDONE >> out/progress.log
