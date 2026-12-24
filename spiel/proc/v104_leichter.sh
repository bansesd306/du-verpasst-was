#!/usr/bin/env bash
# PROBE leicht (24.12.): große Musikdateien (256 kbit/s) kleiner speichern. Schreibt dist/ton/l_<Name>.mp3, die alten Dateien bleiben.
# 128 kbit/s, dazu +0,45 dB, weil LAME leise um 5 % herunterregelt. Länge bleibt auf die Probe gleich, damit die Schleifenpunkte in audio.js weiter passen.
set -e; cd "$(dirname "$0")/../dist/ton"
for x in lernflow:128 lofi_melancholy:128 restaurant_lofi:128 ende_warm:128 party_club2:128 crowd_cheers:128; do
  f=${x%:*}; ffmpeg -v error -y -i "$f.mp3" -map 0:a -af volume=1.0526 -c:a libmp3lame -b:a "${x#*:}k" -compression_level 2 -joint_stereo 1 "l_$f.mp3" &
done; wait
