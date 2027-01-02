#!/bin/bash
# Finds stable text-like regions in TechDisc clips and saves a few small frames for viewing. Read-only on Drive. Analysis only. Proposed by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
C="gdrive,root_folder_id=17MzOKqHUMVbHznpNiNzf3Nzl6YQl694b:"
T="${RUNNER_TEMP:-/tmp}/ov"; mkdir -p "$T"
rclone lsf "$C" --files-only | grep -i '\.mp4$' | head -16 > "$T/names.txt"
[ -s "$T/names.txt" ] || { echo "no clips listed"; exit 1; }
while read -r n; do rclone copyto "$C$n" "$T/$n"; done < "$T/names.txt"
echo "clips: $(ls "$T"/*.mp4 | wc -l)"
pip install --quiet opencv-python-headless numpy
python analysis_jobs/overlay_probe.py "$T" "$OUT/overlay_probe_v1.json"
