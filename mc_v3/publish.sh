#!/usr/bin/env bash
# The one publish step for Mission Control: relay (control/round.hbnightflyers.com, which also feeds the public site and Layout Builder) and the Opal.
# Run on the Mac. Usage: mc_v3/publish.sh <src.tgz of "git archive <commit> mc_v3"> <commit-sha>
# Run mc_v3/deploy_gate.sh <asset-version> on that commit first. Never writes admin/index.html.
# Refuses to overwrite an Opal file edited since the last publish (FORCE=1 overrides). RELAY_ONLY=1 skips nothing silently: it exits 2 after the relay.
set -euo pipefail
SRC="${1:?source tgz}"; SHA="${2:?commit sha}"
W="$HOME/local-roots/work/_mc"; KEY=$(cat "$W/.rk"); H="https://control.hbnightflyers.com"
O=(ssh -i "$HOME/local-roots/work/opal_patch/keys/opal_id" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@192.168.77.1)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir "$T/relay" "$T/opal"; tar xzf "$SRC" -C "$T/relay"; tar xzf "$SRC" -C "$T/opal"
"${O[@]}" true || { echo "OPAL_UNREACHABLE: nothing published"; exit 1; }
RS=$("${O[@]}" "grep -o 'RSEC=\"[^\"]*\"' /www/mission-control-local/messages.html | head -1" | sed 's/RSEC="//;s/"//')
[ -n "$RS" ] && [ "$RS" != "__RSEC__" ] || { echo NO_RSEC; exit 1; }
if [ "${FORCE:-0}" != 1 ]; then
  "${O[@]}" 'cd /www/mission-control-local && [ ! -f /root/mc_manifest.sha256 ] || sha256sum -c /root/mc_manifest.sha256 2>/dev/null | grep -v ": OK$" || true' > "$T/drift"
  [ ! -s "$T/drift" ] || { echo "FAIL: edited on the Opal since the last publish; copy into the repo first"; cat "$T/drift"; exit 1; }
fi
# relay
S="$T/relay/mc_v3/site"
(cd "$T/relay/mc_v3" && python3 remote/build_remote.py)
RS="$RS" python3 - "$S" <<'P'
import os,sys,re
s=sys.argv[1]
h=open(s+'/index.html').read().replace('__RSEC__',os.environ['RS'])
h=h.replace('<a class="pill" href="http://arcade.hbnightflyers.com/">Arcade</a>','<a class="pill" id="arcR" style="display:none" href="http://arcade.hbnightflyers.com/">Arcade</a>')
h=h.replace('</body>','<script>try{fetch("https://cart-control.hbnightflyers.com:9443/api/session",{mode:"no-cors",cache:"no-store"}).then(function(){var a=document.getElementById("arcR");if(a)a.style.display=""}).catch(function(){})}catch(e){}</script></body>',1)
h=re.sub(r'cart\.js\?v=\d+','cart.js?v=r2',h)
open(s+'/index.relay.html','w').write(h)
open(s+'/index.pub.html','w').write(h.replace(os.environ['RS'],''))
P
# board.js's loader appends a hardcoded "?v=NNN" to every stats/*.js fetch. Stamp a
# fresh value on every publish so a client that already cached these files is forced
# to refetch (root cause of the 2026-12-18 "fix not live on my iPad" report).
perl -pi -e 's/\?v=\d+"/\?v='"${SHA:0:7}"'"/g' "$S/board.js"
put(){ code=$(curl -s -m60 -o /dev/null -w "%{http_code}" -X POST -H "X-K: $KEY" --data-binary @"$2" "$H/admin/put?p=$1"); echo "$code $1"; [ "$code" = 200 ] || exit 1; }
for f in cartguide.js board.js dash.css family.css arcade.css arcade.js arcade_art.js mc.css fit.js sheet.js controls.js dash.js holemap.js mapx.js holemap.css holedata.js leaflet.js leaflet.css stats/hbdata.js stats/hbseason.js stats/hbstats.js stats/hbusers.js stats/hbprofile.js stats/tagdigits.js stats/hbmore.js play/index.html play/qr.js me.js; do put "/$f" "$S/$f"; done
put /cart.js "$S/cart.remote.js"
put /stats/index.html "$T/relay/mc_v3/relay_stats_redirect.html"
put /round/index.html "$S/round/index.html"
put /index.html "$S/index.relay.html"
put /index.pub.html "$S/index.pub.html"
echo RELAY_PUBLISHED
# Phase 2 (2026-12-18, not yet load-bearing): publish the Opal's own pull bundle too, alongside the
# SSH push below, so opal_pull.sh has something fresh to find once it's trialed on the live Opal.
KEY="$KEY" H="$H" "$(dirname "$0")/opal/build_opal_bundle.sh" "$T/relay/mc_v3" "$SHA" || echo "OPAL_BUNDLE_PUBLISH_FAILED (non-fatal, SSH push below is unaffected)"
# Opal
P="$T/opal/mc_v3/site"; rm -f "$P/admin/index.html"
B="$W/opal_backup_pre_${SHA:0:7}_$(date +%Y%m%d%H%M%S).tgz"
"${O[@]}" "tar czf - -C /www mission-control-local" > "$B"; tar tzf "$B" >/dev/null; echo "backup $B"
(cd "$P" && find . -type f ! -path ./admin/index.html | sort) > "$T/files"
grep -rl __RSEC__ "$P" | while IFS= read -r f; do RS="$RS" perl -pi -e 's/__RSEC__/$ENV{RS}/g' "$f"; done
COPYFILE_DISABLE=1 tar czf - -C "$P" . | "${O[@]}" "tar xzf - -C /www/mission-control-local"
"${O[@]}" 'cd /www/mission-control-local && while read -r f; do chown 0:0 "$f"; sha256sum "$f"; done > /root/mc_manifest.sha256' < "$T/files"
(cd "$P" && while read -r f; do shasum -a 256 "$f"; done < "$T/files") > "$T/want"
"${O[@]}" 'cat /root/mc_manifest.sha256' | diff <(awk '{print $1,$2}' "$T/want") <(awk '{print $1,$2}') && echo OPAL_VERIFIED
# Offline Stats: saved copy of the public Stats page, refreshed by cron while the Opal has internet
"${O[@]}" 'cat > /root/hbnf_stats_snapshot.lua' < "$T/opal/mc_v3/opal/hbnf_stats_snapshot.lua"
"${O[@]}" 'chmod 755 /root/hbnf_stats_snapshot.lua; rm -f /www/mission-control-local/stats/local.html
C=/etc/crontabs/root; grep -q hbnf_stats_snapshot "$C" 2>/dev/null || { echo "*/15 * * * * /usr/bin/lua /root/hbnf_stats_snapshot.lua >/dev/null 2>&1" >> "$C"; /etc/init.d/cron restart; }
/usr/bin/lua /root/hbnf_stats_snapshot.lua /www/mission-control-local/stats/snap force || echo SNAPSHOT_PENDING'
echo "$SHA" | "${O[@]}" 'cat > /root/mc_repo_sha'
echo "PUBLISHED $SHA. Opal rollback: cat $B | ssh (same options) root@192.168.77.1 'tar xzf - -C /www'"
