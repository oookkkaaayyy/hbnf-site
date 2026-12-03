#!/bin/bash
# Rebuild cart firmware g163 from the saved copies on the Mac. Builds only, never flashes.
# Usage: bash rebuild_cart_fw.sh [output_dir]   (default ~/local-roots/work/rebuild_check)
# Needs ~/pio_venv, internet on first run, about 2 GB free. Next version: change V and TREE.
set -euo pipefail
V=g163
W=$HOME/local-roots/work
TREE=$W/layers/b160_tree_20261202.tgz
OUT=${1:-$W/rebuild_check}
[ -e "$OUT/g102_s57" ] && { echo "$OUT/g102_s57 exists; pick another folder"; exit 1; }
mkdir -p "$OUT"
tar -xzf "$TREE" -C "$OUT"
cd "$OUT/g102_s57"
U=usermods/hbnf_foundation_v1
cp "$W/layers/$V.cpp" $U/usermod_hbnf_foundation_v1.cpp
cp "$W/layers/${V}_games.h" $U/hbnf_games.h
# Set all of these: ~/.buildcache links to the external T7 drive and fails when it is unplugged.
export PLATFORMIO_PACKAGES_DIR=/tmp/pio_pkgs PLATFORMIO_BUILD_CACHE_DIR="$OUT/cache"
"$HOME/pio_venv/bin/pio" run -e hbnf_elite_slim2
ls -l "$PWD/.pio/build/hbnf_elite_slim2/firmware.bin" "$W/layers/fw_$V.bin"
