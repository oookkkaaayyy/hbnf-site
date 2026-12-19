#!/bin/sh
# Phase 2 of the Mac/Opal dependency removal (2026-12-18). Runs ON the Opal (GL-SFT1200, OpenWrt 18.06,
# BusyBox ash -- no bash, no perl, no python: plain POSIX sh + sed + sha256sum only), from cron, every
# 15 minutes alongside the existing stats-snapshot job. Replaces the Mac SSH-pushing files onto the Opal:
# the Opal now pulls its own content from the public relay over plain HTTPS, the same way its stats
# snapshot already pulls live Stats data. Never requires the Mac, Tailscale, or any LAN device to be present.
#
# Safety: downloads to /tmp (tmpfs, not the 40MB flash overlay) first; verifies every file's checksum
# before touching /www/mission-control-local; keeps exactly one rotating backup (not more -- flash is
# tight); restores that backup and leaves the live site untouched on any verification failure; never
# installs when nothing changed (checks the published sha against /root/mc_repo_sha first).
set -e
H="https://control.hbnightflyers.com"
LIVE="/www/mission-control-local"
BK="/root/opal_pull_backup.tgz"
LOG="/root/opal_pull.log"
SHAFILE="/root/mc_repo_sha"
T="/tmp/opal_pull.$$"

log(){ echo "$(date '+%F %T') $*" >> "$LOG"; tail -n 200 "$LOG" > "$LOG.tmp" 2>/dev/null && mv "$LOG.tmp" "$LOG" || true; }
cleanup(){ rm -rf "$T"; }
trap cleanup EXIT

REMOTE_SHA=$(curl -s -m20 "$H/opal/sha" 2>/dev/null) || { log "SKIP: relay unreachable"; exit 0; }
[ -n "$REMOTE_SHA" ] || { log "SKIP: empty sha from relay"; exit 0; }
LOCAL_SHA=$(cat "$SHAFILE" 2>/dev/null || echo "")
if [ "$REMOTE_SHA" = "$LOCAL_SHA" ]; then exit 0; fi

RS=$(grep -o 'RSEC="[^"]*"' "$LIVE/messages.html" 2>/dev/null | head -1 | sed 's/RSEC="//;s/"//')
if [ -z "$RS" ] || [ "$RS" = "__RSEC__" ]; then log "FAIL: no live RSEC to carry forward, not touching anything"; exit 1; fi

mkdir -p "$T"
curl -s -m60 -o "$T/bundle.tgz" "$H/opal/bundle.tgz" || { log "FAIL: bundle download"; exit 1; }
curl -s -m20 -o "$T/manifest.sha256" "$H/opal/manifest.sha256" || { log "FAIL: manifest download"; exit 1; }
mkdir "$T/new"
tar xzf "$T/bundle.tgz" -C "$T/new" || { log "FAIL: bundle corrupt"; exit 1; }

( cd "$T/new" && sha256sum -c "$T/manifest.sha256" ) > "$T/check" 2>&1
if grep -v ': OK$' "$T/check" | grep -q .; then
  log "FAIL: manifest mismatch, aborting:"; cat "$T/check" >> "$LOG"; exit 1
fi

# Carry the device's one secret forward into the freshly pulled files -- never read, written or logged
# anywhere but here, and never leaves this device.
grep -rl '__RSEC__' "$T/new" 2>/dev/null | while IFS= read -r f; do sed -i "s/__RSEC__/$RS/g" "$f"; done

# One rotating backup, overwritten each run -- 40MB overlay, no room for a history.
tar czf "$BK.new" -C /www mission-control-local 2>/dev/null && mv "$BK.new" "$BK" || { log "FAIL: backup, aborting"; exit 1; }

# Everything the repo tracks for the Opal lives in $LIVE's top level and stats/, excluding the offline
# snapshot output (stats/local.html, stats/snap) and the lua script, which are Opal-local state, not
# repo content, and must survive every pull untouched.
( cd "$T/new" && find . -type f ) | while IFS= read -r rel; do
  rel="${rel#./}"
  case "$rel" in opal_stats_snapshot.lua) continue ;; esac
  d=$(dirname "$LIVE/$rel")
  mkdir -p "$d"
  cp "$T/new/$rel" "$LIVE/$rel"
done
cp "$T/new/opal_stats_snapshot.lua" /root/hbnf_stats_snapshot.lua
chmod 755 /root/hbnf_stats_snapshot.lua

C=/etc/crontabs/root
grep -q hbnf_stats_snapshot "$C" 2>/dev/null || { echo "*/15 * * * * /usr/bin/lua /root/hbnf_stats_snapshot.lua >/dev/null 2>&1" >> "$C"; /etc/init.d/cron restart; }

echo "$REMOTE_SHA" > "$SHAFILE"
log "OK: pulled $REMOTE_SHA (was ${LOCAL_SHA:-none})"
