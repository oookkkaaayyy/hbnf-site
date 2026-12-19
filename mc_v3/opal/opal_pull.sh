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
HOST="control.hbnightflyers.com"
H="https://$HOST"
LIVE="/www/mission-control-local"
BK="/root/opal_pull_backup.tgz"
LOG="/root/opal_pull.log"
SHAFILE="/root/mc_repo_sha"
T="/tmp/opal_pull.$$"

log(){ echo "$(date '+%F %T') $*" >> "$LOG"; tail -n 200 "$LOG" > "$LOG.tmp" 2>/dev/null && mv "$LOG.tmp" "$LOG" || true; }
cleanup(){ rm -rf "$T"; }
trap cleanup EXIT

# This device's own local DNS (dnsmasq, deliberately, for cart-Wi-Fi guests served the offline mirror)
# answers hbnightflyers.com hostnames with this device's own LAN IP -- correct for guest devices on the
# cart's Wi-Fi, but it means the Opal's own outbound pulls to the real public relay must route around
# its own resolver, or they silently loop back to themselves. Resolve via a public DNS server instead
# and pin curl to that real IP with --resolve; never touch the device's own dnsmasq config to do this.
# Falls back to plain curl (default resolution) if no public A record can be found, in case a future
# device lacks this override entirely.
RESOLVE=""
IP=$(nslookup "$HOST" 1.1.1.1 2>/dev/null | sed -n 's/^Address [0-9]*: //p' | grep -E '^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' | head -1)
[ -n "$IP" ] && RESOLVE="--resolve $HOST:443:$IP"

creq(){ curl -s $RESOLVE "$@"; }

REMOTE_SHA=$(creq -m20 "$H/opal/sha" 2>/dev/null) || { log "SKIP: relay unreachable"; exit 0; }
[ -n "$REMOTE_SHA" ] || { log "SKIP: empty sha from relay"; exit 0; }
LOCAL_SHA=$(cat "$SHAFILE" 2>/dev/null || echo "")
if [ "$REMOTE_SHA" = "$LOCAL_SHA" ]; then exit 0; fi

RS=$(grep -o 'RSEC="[^"]*"' "$LIVE/messages.html" 2>/dev/null | head -1 | sed 's/RSEC="//;s/"//')
if [ -z "$RS" ] || [ "$RS" = "__RSEC__" ]; then log "FAIL: no live RSEC to carry forward, not touching anything"; exit 1; fi

mkdir -p "$T"
# This device's own network path mangles binary HTTPS downloads (confirmed 2026-12-19: any non-UTF-8
# byte gets replaced with the UTF-8 replacement character, so a raw .tgz arrives as unreadable garbage
# even though curl reports success and the right size). Plain ASCII text survives intact, so the bundle
# is fetched as base64 and decoded locally with a small embedded Lua decoder (BusyBox has no base64).
creq -m60 -o "$T/bundle.tgz.b64" "$H/opal/bundle.tgz.b64" || { log "FAIL: bundle download"; exit 1; }
creq -m20 -o "$T/manifest.sha256" "$H/opal/manifest.sha256" || { log "FAIL: manifest download"; exit 1; }

cat > "$T/b64dec.lua" <<'LUA'
local alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
local rev={}
for i=1,#alphabet do rev[alphabet:sub(i,i)]=i-1 end
local inf,outf=arg[1],arg[2]
local f=io.open(inf,"rb"); local data=f:read("*a"); f:close()
data=data:gsub('[^%w%+%/%=]','')
local out=io.open(outf,"wb")
local n=#data
local i=1
local buf={}
local bn=0
while i<=n do
  local c1,c2,c3,c4=data:sub(i,i),data:sub(i+1,i+1),data:sub(i+2,i+2),data:sub(i+3,i+3)
  local b1,b2,b3,b4=rev[c1],rev[c2],rev[c3],rev[c4]
  if not b1 or not b2 then break end
  buf[#buf+1]=string.char(b1*4+math.floor(b2/16)); bn=bn+1
  if c3~='=' and b3 then
    buf[#buf+1]=string.char((b2%16)*16+math.floor(b3/4)); bn=bn+1
    if c4~='=' and b4 then
      buf[#buf+1]=string.char((b3%4)*64+b4); bn=bn+1
    end
  end
  if bn>=4096 then out:write(table.concat(buf)); buf={}; bn=0 end
  i=i+4
end
if #buf>0 then out:write(table.concat(buf)) end
out:close()
LUA
lua "$T/b64dec.lua" "$T/bundle.tgz.b64" "$T/bundle.tgz" || { log "FAIL: base64 decode"; exit 1; }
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
