#!/bin/bash
# フレーム -> 音 -> mp4。FR=フレーム置き場, OUT=出力先
set -e; cd "$(dirname "$0")"; FR=${FR:-out/frames}; OUT=${OUT:-out/film.mp4}; mkdir -p "$FR"
pids=(); for k in 0 1 2 3; do node render.js "$FR" --part $k/4 & pids+=($!); done; for p in "${pids[@]}"; do wait "$p"; done
WAV=${WAV:-out/score.wav}; [ -f "$WAV" ] || { mkdir -p "$(dirname "$WAV")"; python3 score.py "$WAV"; }
ffmpeg -y -loglevel error -framerate 24 -i "$FR/%05d.jpg" -i "$WAV" -vf "scale=out_color_matrix=bt709:out_range=tv,pad=1920:1080:0:138:black,format=yuv420p" \
 -c:v libx264 -preset slow -crf 18 -maxrate 16M -bufsize 32M -tune film -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
 -af "loudnorm=I=-14:TP=-1.5:LRA=12" -ar 48000 -c:a aac -b:a 256k -movflags +faststart -shortest "$OUT"
