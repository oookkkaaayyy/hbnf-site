#!/usr/bin/env bash
# Chat-length watchdog. Usage: handoff-check.sh prompt|stop  (reads hook JSON on stdin)
# Soft: transcript >= 1.5 MB or 1 compaction. Hard: >= 3 MB or 2 compactions.
# Marker ~/.claude/handoff_ready/<session_id> holds transcript size at last completed handoff.
mode="${1:-prompt}"; in=$(cat)
sid=$(echo "$in" | sed -n 's/.*"session_id": *"\([^"]*\)".*/\1/p' | head -1)
tp=$(echo "$in" | sed -n 's/.*"transcript_path": *"\([^"]*\)".*/\1/p' | head -1)
[ -n "$sid" ] && [ -f "$tp" ] || exit 0
size=$(stat -c %s "$tp" 2>/dev/null || stat -f %z "$tp"); comp=$(grep -c "continued from a previous conversation" "$tp" 2>/dev/null || echo 0)
mdir="$HOME/.claude/handoff_ready"; mkdir -p "$mdir"; last=0; [ -f "$mdir/$sid" ] && last=$(cat "$mdir/$sid")
growth=$((size-last)); level=none
[ "$size" -ge 1500000 ] || [ "$comp" -ge 1 ] && level=soft
[ "$size" -ge 3000000 ] || [ "$comp" -ge 2 ] && level=hard
[ "$level" = none ] && exit 0
[ "$last" -gt 0 ] && [ "$growth" -lt 500000 ] && exit 0
msg="HANDOFF REQUIRED ($level): this chat is long (${size} bytes, ${comp} compactions). Follow PROJECT_MEMORY/HANDOFF_PROTOCOL.md: finish the current step, run the handoff audit, then tell Andrew to start a new chat with the generated prompt. When continue/<lane>.md is updated and node scripts/ctx.mjs verify passes, run: echo ${size} > $mdir/$sid"
if [ "$mode" = stop ]; then
  [ "$level" = hard ] || exit 0
  echo "$in" | grep -q '"stop_hook_active": *true' && exit 0
  printf '{"decision":"block","reason":"%s"}\n' "$msg"
else
  echo "$msg"
fi
exit 0
