#!/bin/sh
# HBNF matrix layout guard (2026-11-29). Runs on the Opal from cron every 2 minutes.
# If the Elite (192.168.77.10) reports no 2D matrix on two consecutive checks, re-adds the layout to its CURRENT config, restarts it, and logs evidence.
# DRY=1 builds the repair JSON at /tmp/hbnf_matrix_repair.json without posting. Rollback: remove the cron line and this file.
C=192.168.77.10; LOG=/root/hbnf_matrix_guard.log; MISS=/tmp/hbnf_matrix_miss; CNT=/tmp/hbnf_matrix_repairs
M='{"mpc":2,"panels":[{"b":true,"r":true,"v":true,"s":true,"x":0,"y":0,"h":8,"w":32},{"b":false,"r":false,"v":true,"s":true,"x":0,"y":8,"h":8,"w":32}]}'
ts() { date '+%Y-%m-%d %H:%M:%S'; }
[ -f $LOG ] && [ "$(wc -c < $LOG)" -gt 30000 ] && tail -n 100 $LOG > $LOG.tmp && mv $LOG.tmp $LOG
# g122: web server deaf (HTTP 503) for 3 consecutive checks -> LAN restart via the WLED UDP JSON API (port 21324), max 3/h
HC=$(curl -s -m 5 -o /dev/null -w "%{http_code}" http://$C/json/info); DEAF=/tmp/hbnf_deaf; DCNT=/tmp/hbnf_deaf_restarts
if [ "$HC" = "503" ]; then n=$(( $(cat $DEAF 2>/dev/null || echo 0) + 1 )); echo $n > $DEAF
  if [ $n -ge 3 ]; then R=$(cat $DCNT 2>/dev/null | awk -v t=$(date +%s) '$1>t-3600' | wc -l)
    if [ "$R" -lt 3 ]; then lua -e 'local s=require("socket"); local u=s.udp(); u:setpeername("192.168.77.10",21324); u:send([[{"rb":true}]])'; date +%s >> $DCNT; echo "$(ts) DEAF: 503 x$n, UDP restart sent" >> $LOG; rm -f $DEAF
    else echo "$(ts) DEAF: restart limit reached (3/h)" >> $LOG; fi; fi; exit 0; fi
rm -f $DEAF
I=$(curl -s -m 5 http://$C/json/info); echo "$I" | grep -q '"ver"' || exit 0
if [ -z "$FORCE" ] && echo "$I" | grep -q '"matrix"'; then rm -f $MISS; exit 0; fi
if [ ! -f $MISS ] && [ -z "$DRY" ]; then date +%s > $MISS; echo "$(ts) miss1: no matrix in /json/info" >> $LOG; exit 0; fi
N=$(cat $CNT 2>/dev/null | awk -v t=$(date +%s) '$1>t-3600' | wc -l)
[ "$N" -ge 3 ] && [ -z "$DRY" ] && { echo "$(ts) repair limit reached (3/h), not acting" >> $LOG; exit 0; }
CFG=$(curl -s -m 8 http://$C/json/cfg); [ -n "$CFG" ] || exit 0
[ -z "$FORCE" ] && echo "$CFG" | grep -q '"matrix"' && exit 0
[ "$(echo "$CFG" | grep -o '"led":{' | wc -l)" = "1" ] || { echo "$(ts) unexpected cfg shape, not acting" >> $LOG; exit 0; }
echo "$CFG" | sed "s/\"led\":{/\"led\":{\"matrix\":$M,/" > /tmp/hbnf_matrix_repair.json
UP=$(echo "$I" | grep -o '"uptime":[0-9]*'); HP=$(echo "$I" | grep -o '"freeheap":[0-9]*'); RS=$(echo "$I" | grep -o '"resetReason":"[^"]*"')
[ -n "$DRY" ] && { echo "$(ts) DRY built repair json $(wc -c < /tmp/hbnf_matrix_repair.json) bytes"; exit 0; }
echo "$CFG" > /root/hbnf_matrix_cfg_lost_last.json
echo "$(ts) MATRIX LOST: $UP $HP $RS; repairing" >> $LOG; date +%s >> $CNT
curl -s -m 15 -X POST -H 'Content-Type: application/json' -d @/tmp/hbnf_matrix_repair.json http://$C/json/cfg >> $LOG; echo >> $LOG
sleep 3; curl -s -m 8 -X POST -H 'Content-Type: application/json' -d '{"rb":true}' http://$C/json/state >> $LOG; echo >> $LOG
rm -f $MISS; echo "$(ts) repair posted and restart requested" >> $LOG
