#!/bin/bash
# the six files of Steppe Folk, into sounds/. Wants gcc, and ffmpeg or lame
cd "$(dirname "$0")"; gcc -O3 -march=native -ffast-math folk.c -o /tmp/folk -lm || exit 1
for k in 1 2 3 4 5 0; do /tmp/folk $k /tmp/folk-$k.wav; n=$([ $k = 0 ] && echo ident-1 || echo $k-1); ffmpeg -loglevel error -y -i /tmp/folk-$k.wav -codec:a libmp3lame -b:a 96k -ar 44100 "../../sounds/radio-steppe-$n.mp3"; done
