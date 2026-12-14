#!/usr/bin/env bash
# Input: norio/tokyo-platform at 77e10dba6e52ea762614c1d0130e032cb2667e5c
# Only CC0 source maps. Run from the KAIST repository with ImageMagick 7.
set -euo pipefail
src="${1:?Pass the path to the tokyo-platform checkout}/texture-sources"
out=content/ground/city
mkdir -p "$out"
# A single read supplies sRGB luminance (R), OpenGL normal XY (GB), roughness (A).
# Do not mark packed textures as sRGB in Three.js.
pack_surface() {
  local name=$1 suffix=$2 size=$3 file=$4
  local base="$src/surfaces/$name"
  magick \
    \( "${base}_diff_${suffix}.jpg" -resize "$size" -grayscale Rec709Luma \) \
    \( "${base}_nor_gl_${suffix}.jpg" -resize "$size" -channel R -separate +channel \) \
    \( "${base}_nor_gl_${suffix}.jpg" -resize "$size" -channel G -separate +channel \) \
    \( "${base}_rough_${suffix}.jpg" -resize "$size" -channel R -separate +channel \) \
    -set colorspace sRGB -channel RGBA -combine +channel -strip \
    -define webp:method=5 -quality 93 "$out/$file.webp"
}
pack_surface asphalt_02 1k 1024 asphalt
pack_surface concrete_floor 2k 512 concrete
# Top hemisphere only. Convert the radiance panorama into a bounded SDR preview.
magick "$src/kloofendal_48d_partly_cloudy_puresky_4k.hdr" -crop 4096x1024+0+0 +repage \
  -resize 2048x512 -colorspace sRGB -strip -quality 88 "$out/daylight.webp"
