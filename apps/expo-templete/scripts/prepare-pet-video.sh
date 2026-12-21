#!/usr/bin/env bash
set -euo pipefail

# 输入带 Alpha 的母版；输出左侧 RGB、右侧 Alpha 的同步视频和透明首帧。
# 用法：bash scripts/prepare-pet-video.sh /path/to/alpha.mov /path/to/output-directory
input=${1:?请提供带透明通道的视频路径}
output=${2:?请提供输出目录}
pixel_format=$(ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 "$input")
case "$pixel_format" in
  *a*) ;;
  *) echo "输入视频没有可解码的 Alpha 通道：$pixel_format" >&2; exit 1 ;;
esac
mkdir -p "$output"
ffmpeg -hide_banner -loglevel error -n -i "$input" -an \
  -filter_complex '[0:v]scale=768:-2,format=rgba,split[color][mask];[color]format=rgb24[rgb];[mask]alphaextract,format=rgb24[alpha];[rgb][alpha]hstack,setsar=1[out]' \
  -map '[out]' -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -bf 0 -g 30 -movflags +faststart \
  "$output/running-packed.mp4"
ffmpeg -hide_banner -loglevel error -n -i "$input" \
  -vf 'scale=768:-2,format=rgba' -frames:v 1 "$output/running-poster.png"
