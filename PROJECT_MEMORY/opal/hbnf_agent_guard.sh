#!/bin/sh
# HBNF cart-agent watchdog (2026-12-10, rev2). Runs on the Opal from cron every minute.
# hbnf_agent.lua and hbnf_remote.lua are long-running lua loops built on io.popen+curl.
# NOTE (2026-12-10 rev2): hbnf_agent.lua intentionally backs off to a single 300s sleep
# between polls when idle (no jobs queued for ~2 min), and only touches its heartbeat
# file once per loop iteration - so a perfectly healthy idle agent can show a stale
# heartbeat for up to ~300s+poll-overhead. A 90s threshold (rev1) falsely restarted it
# every ~5 minutes all night, every single idle cycle - not a real hang. Thresholds
# below are set above the known idle-sleep ceiling with headroom, so only a genuine
# stuck loop (silently hung past that, as originally found) trips this.
# Rollback: remove the cron line and this file; restarting a service by hand is
# always safe (hbnf-agent/hbnf-remote are stateless pollers).
LOG=/root/hbnf_agent_guard.log; CNT=/root/hbnf_agent_guard_restarts
[ -f $LOG ] && [ "$(wc -c < $LOG)" -gt 30000 ] && tail -n 200 $LOG > $LOG.tmp && mv $LOG.tmp $LOG
ts() { date '+%Y-%m-%d %H:%M:%S'; }
now=$(date +%s)
check() {
  svc="$1"; hb="$2"; max_age="$3"
  [ -f "$hb" ] || return 0
  age=$(( now - $(date -r "$hb" +%s 2>/dev/null || echo $now) ))
  [ "$age" -le "$max_age" ] && return 0
  n=$(cat "$CNT.$svc" 2>/dev/null | awk -v t=$now '$1>t-3600' | wc -l)
  if [ "$n" -ge 5 ]; then echo "$(ts) $svc stale ${age}s, restart limit reached (5/h), not acting" >> $LOG; return 0; fi
  echo "$(ts) $svc stale ${age}s (heartbeat $hb), restarting" >> $LOG
  /etc/init.d/$svc restart >> $LOG 2>&1
  date +%s >> "$CNT.$svc"
}
check hbnf-agent /tmp/hbnf_rpc.json 420
check hbnf-remote /tmp/hbnf_remote_body.json 120
