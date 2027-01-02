#!/bin/sh
# Makes the videos from the rendered pictures: sh scripts/films/encode.sh <folder with a folder per set>
# One in AV1 for browsers that have it, one in H.264 for the rest, and the picture shown before they play.
# A film is a loop, so it can begin anywhere: it begins where its first picture says most.
set -e
out="$(cd "$(dirname "$0")/../.." && pwd)/public/research"
mkdir -p "$out"
for dir in "$1"/*/; do
  n=$(basename "$dir")
  all=$(ls "$dir" | wc -l)
  case $n in cricket) at=45 ;; m5) at=50 ;; haee) at=12 ;; cnn-sim) at=36 ;; atv) at=6 ;; *) at=0 ;; esac
  from=$((all * at / 100))
  loop="[0]trim=start_frame=$from,setpts=PTS-STARTPTS[a];[0]trim=end_frame=$((from > 0 ? from : 1)),setpts=PTS-STARTPTS[b];[a][b]concat"
  [ "$from" = 0 ] && loop="null"
  ff() { ffmpeg -v error -y -framerate "${FPS:-60}" -i "$dir%04d.png" -filter_complex "$loop" "$@"; }
  # the noise moves everywhere at once, so it gets more squeezing
  case $n in noise) av1=42 h264=29 ;; *) av1=33 h264=23 ;; esac
  SVT_LOG=1 ff -c:v libsvtav1 -preset 4 -crf $av1 -g 300 -pix_fmt yuv420p10le -svtav1-params tune=0 -movflags +faststart "$out/$n.av1.mp4"
  ff -c:v libx264 -preset veryslow -crf $h264 -pix_fmt yuv420p -movflags +faststart "$out/$n.mp4"
  node -e "require('sharp')(process.argv[1]).webp({ quality: 84 }).toFile(process.argv[2])" "$dir$(printf %04d "$from").png" "$out/$n.webp"
  echo "$n $(du -k "$out/$n.av1.mp4" "$out/$n.mp4" "$out/$n.webp" | cut -f1 | tr '\n' ' ')KB"
done
