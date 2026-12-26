#!/usr/bin/env bash
# frames/ (1620) + campuran.wav (narator + musik + efek) -> yamaguchi.mp4, subtitle dibakar. Suara lain: SUARA=suara.wav (narator saja) atau SUARA=mix.wav
set -e; S="${SUARA:-campuran.wav}"; [ -f "$S" ] || { echo "berkas suara $S tidak ada; jalankan: node buat-suara.mjs"; exit 1; }; F="${FRAMES:-frames}"; O="${1:-yamaguchi.mp4}"; FPS="${FPS:-30}"
N=$(ls "$F"/f*.jpg | wc -l); [ "$FPS" != 30 ] || [ "$N" = 1620 ] || { echo "frame kurang: $N dari 1620"; exit 1; }
D=$(awk "BEGIN{print $N/$FPS}"); VF="format=yuv420p"; [ -f subtitles.ass ] && VF="subtitles=subtitles.ass:fontsdir=fonts,$VF"
A=(); [ -f "$S" ] && A=(-i "$S" -map 0:v -map 1:a -af "apad" -c:a aac -b:a 192k)
ffmpeg -v error -y -framerate "$FPS" -pattern_type glob -i "$F/f*.jpg" "${A[@]}" -vf "$VF" -c:v libx264 -preset slow -crf 17 -t "$D" -movflags +faststart "$O"; echo "$O ($D dtk)"
