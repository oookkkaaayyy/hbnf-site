#!/bin/bash
# Finds stable text-like regions in TechDisc clips and saves a few small frames for viewing. Read-only on Drive. Analysis only. Proposed by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
C="gdrive:clips"
T="${RUNNER_TEMP:-/tmp}/ov"; mkdir -p "$T"
rclone lsf "$C" --include "*.mp4" | head -16 > "$T/names.txt"
while read -r n; do rclone copyto "$C/$n" "$T/$n"; done < "$T/names.txt"
pip install --quiet opencv-python-headless numpy
python analysis_jobs/overlay_probe.py "$T" "$OUT/overlay_probe_v1.json"
