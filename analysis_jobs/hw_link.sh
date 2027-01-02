#!/bin/bash
# Does body pose predict TechDisc hardware numbers? Read-only on Drive. Analysis only. Proposed by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
T="${RUNNER_TEMP:-/tmp}/hw"; mkdir -p "$T/npz" "$T/cv"
rclone copy "gdrive,root_folder_id=1q3GGkiuQAFZXVZFeGUJllbCS8R9qG_WE:" "$T/npz"
rclone backend copyid gdrive: 1CwYuWx4wW9OPVMpG6h1_iuoT6XFJ0njY "$T/throws.csv"
ls "$T/throws.csv" >/dev/null 2>&1 && [ -d "$T/throws.csv" ] && mv "$T/throws.csv"/* "$T/t.csv" || mv "$T/throws.csv" "$T/t.csv"
echo "npz: $(ls "$T/npz" | wc -l)"
python -I analysis_jobs/page_ranges_conv.py "$T/cv" "$T/npz"
node analysis_jobs/hw_link.mjs mc_v3/throw_web/analyzer.mjs "$T/cv" "$T/meas.json"
python analysis_jobs/hw_link.py "$T/meas.json" "$T/t.csv" "$OUT/hw_link_v1.json"
