#!/bin/bash
# R12 sweep on the stored standard-model poses: many redefinitions of the failing measures tested in one pass. Minutes, no extraction. Gates PROPOSED by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
E="gdrive:MacBridgeArtifacts/expert-corpus"
T="${RUNNER_TEMP:-/tmp}/sweep"; mkdir -p "$T/npz"
rclone copyto "$E/code/stages__s345.py" "$T/s345.py"; rclone copy "$E/analysis/r12_npz" "$T/npz"
[ -s "$T/s345.py" ] || { echo "missing s345.py"; exit 1; }
echo "npz files: $(ls "$T/npz" | wc -l)"
python -I analysis_jobs/r12_sweep.py "$T/npz" "$OUT/sweep.json" "$T/s345.py" | tee "$OUT/sweep_tail.log"
