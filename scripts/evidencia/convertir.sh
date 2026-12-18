#!/usr/bin/env bash
# Spec 12: turns a raw recording into evidence for a project page: grayscale, light and on the same site.
#   scripts/evidencia/convertir.sh imagen <entrada> <salida.png>            → PNG gris de 8 bits, máx. 1200 px de ancho
#   scripts/evidencia/convertir.sh video <entrada> <salida.mp4> [desde] [segundos] → MP4 H.264 gris, sin audio, + portada .png
# Then write the .vtt captions by hand (what happens, in Spanish) and list the files in the project's Markdown.
set -euo pipefail
tipo=$1 entrada=$2 salida=$3
case "$tipo" in
  imagen)
    ffmpeg -v error -y -i "$entrada" -vf "scale='min(1200,iw)':-2:flags=lanczos,format=gray" -pix_fmt gray -compression_level 9 "$salida" ;;
  video)
    desde=${4:-0} segundos=${5:-20}
    ffmpeg -v error -y -ss "$desde" -t "$segundos" -i "$entrada" -vf "scale='min(960,iw)':-2,format=gray,format=yuv420p" \
      -c:v libx264 -preset veryfast -crf 30 -an -movflags +faststart "$salida"
    ffmpeg -v error -y -ss 4 -i "$salida" -frames:v 1 -vf format=gray -pix_fmt gray "${salida%.mp4}-portada.png" ;;
  *) echo "Uso: $0 imagen|video <entrada> <salida> [desde] [segundos]" >&2; exit 2 ;;
esac
ls -la "$salida"
