#!/bin/bash
# R12 fit: per-event facts for shot type, drill, view band, handedness, popup timing. Gates PROPOSED by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
E="gdrive:MacBridgeArtifacts/expert-corpus"
T="${RUNNER_TEMP:-/tmp}/fit"; mkdir -p "$T/npz"
rclone copyto "$E/code/stages__s345.py" "$T/s345.py"; rclone copy "$E/analysis/r12_npz" "$T/npz"
[ -s "$T/s345.py" ] || { echo "missing s345.py"; exit 1; }
echo "npz files: $(ls "$T/npz" | wc -l)"
python -I analysis_jobs/r12_fit.py "$T/npz" "$OUT/fit.json" "$T/s345.py" | tee "$OUT/fit_tail.log"
