#!/bin/bash
# HBNF database recorder: saves server memory, swap, CPU, load and disk readings every 5 minutes.
# Run: bash db_recorder.sh   (asks for the Supabase secret key once; keeps running after Terminal closes)
# The key stays in ~/.hbnf-private/metrics_key (owner-only). Never commit it.
URL="${HBNF_METRICS_URL:-https://phcpbvuqibyarpfrftgx.supabase.co/customer/v1/privileged/metrics}"
KEYFILE="$HOME/.hbnf-private/metrics_key"
OUT="${HBNF_METRICS_OUT:-$HOME/local-roots/work/_mc/db_metrics}"
EVERY="${HBNF_METRICS_EVERY:-300}"
KEEP='^(node_memory_|node_vmstat_(pswp|oom|pgmajfault)|node_load|node_cpu_seconds_total|node_disk_(read|written|io_time)|node_pressure_|node_filesystem_avail|pg_stat_database_num_backends|pg_up|process_resident_memory_bytes|go_memstats_sys_bytes)'
mkdir -p "$OUT"

fetch() { # key goes through stdin so it never shows in the process list
  printf 'user = "service_role:%s"\n' "$(cat "$KEYFILE")" | curl -sS --fail --max-time 60 -K - "$URL"
}
sample() {
  local now body
  now=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  if body=$(fetch 2>>"$OUT/errors.log"); then
    { echo "@ $now ok"; printf '%s\n' "$body" | grep -E "$KEEP"; } >> "$OUT/$(date -u +%Y%m%d).prom"
  else # a failed reading is evidence too (server not answering)
    echo "@ $now FAIL" >> "$OUT/$(date -u +%Y%m%d).prom"
  fi
}

if [ "$1" = "--loop" ]; then
  echo $$ > "$OUT/recorder.pid"
  while true; do sample; sleep "$EVERY"; done
fi

if [ -f "$OUT/recorder.pid" ] && ps -p "$(cat "$OUT/recorder.pid")" -o command= 2>/dev/null | grep -q -- '--loop'; then
  echo "Already recording."; exit 0
fi
if [ ! -s "$KEYFILE" ]; then
  printf 'Paste the Supabase secret key (hidden), then press Return: '
  IFS= read -rs KEY; echo
  [ -n "$KEY" ] || { echo "Nothing pasted."; exit 1; }
  mkdir -p "$(dirname "$KEYFILE")"; ( umask 077; printf '%s' "$KEY" > "$KEYFILE" ); unset KEY
fi
if ! fetch >/dev/null; then
  rm -f "$KEYFILE"; echo "That key did not work. Run the command again."; exit 1
fi
AWAKE=""; command -v caffeinate >/dev/null && AWAKE="caffeinate -is"
nohup $AWAKE bash "$(cd "$(dirname "$0")" && pwd)/$(basename "$0")" --loop >/dev/null 2>&1 &
echo "Recording. You can close this window."
