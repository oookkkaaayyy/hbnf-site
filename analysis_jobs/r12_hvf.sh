#!/bin/bash
# R12: paired heavy vs full measure comparison on the 64 stored TechDisc pose files (no extraction, runs in minutes). Gates PROPOSED by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
E="gdrive:MacBridgeArtifacts/expert-corpus"
T="${RUNNER_TEMP:-/tmp}/hvf"; mkdir -p "$T/npz"
rclone copyto "$E/code/stages__s345.py" "$T/s345.py"; rclone copyto "$E/code/measure_v3.py" "$T/measure_v3.py"
rclone copy "$E/analysis/r12_npz" "$T/npz"
for f in s345.py measure_v3.py; do [ -s "$T/$f" ] || { echo "missing $f"; exit 1; }; done
echo "npz files: $(ls "$T/npz" | wc -l)"
python -I analysis_jobs/r12_hvf.py "$T/npz" "$OUT/heavy_vs_full.json" "$T/s345.py" "$T/measure_v3.py" | tee "$OUT/hvf_tail.log"
