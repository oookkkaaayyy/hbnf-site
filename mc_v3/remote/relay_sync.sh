#!/bin/bash
# Sync the control.hbnightflyers.com relay copy of Mission Control to a repo commit. Usage: relay_sync.sh <deploy_src.tgz>
# Relay differences from the Opal copy: index.html gets the Arcade link swap and cart.js?v=r<n>; cart.js is the relay transport built by mc_v3/remote/build_remote.py.
# These relay files also feed the public site map. Never add a direct-address (IP) probe.
set -euo pipefail
W="$HOME/local-roots/work/_mc"; KEY=$(cat "$W/.rk"); H="https://control.hbnightflyers.com"; T=$(mktemp -d)
tar xzf "$1" -C "$T"; S="$T/mc_v3/site"
S2=(ssh -i "$HOME/local-roots/work/opal_patch/keys/opal_id" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@192.168.77.1)
RS=$("${S2[@]}" "grep -o 'RSEC=\"[^\"]*\"' /www/mission-control-local/messages.html | head -1" | sed 's/RSEC="//;s/"//')
[ -n "$RS" ] && [ "$RS" != "__RSEC__" ] || { echo NO_RSEC; exit 1; }
(cd "$T/mc_v3" && python3 remote/build_remote.py)
RS="$RS" python3 - "$S" <<'P'
import os,sys,re
s=sys.argv[1]
h=open(s+'/index.html').read().replace('__RSEC__',os.environ['RS'])
h=h.replace('<a class="pill" href="./play/index.html">Arcade</a>','<a class="pill" id="arcR" style="display:none" href="http://control.hbnightflyers.com:8080/mission-control-local/play/index.html">Arcade</a>')
h=h.replace('</body>','<script>try{fetch("https://cart-control.hbnightflyers.com:9443/api/session",{mode:"no-cors",cache:"no-store"}).then(function(){var a=document.getElementById("arcR");if(a)a.style.display=""}).catch(function(){})}catch(e){}</script></body>',1)
h=re.sub(r'cart\.js\?v=\d+','cart.js?v=r2',h)
open(s+'/index.relay.html','w').write(h)
open(s+'/index.pub.html','w').write(h.replace(os.environ['RS'],''))
P
put(){ code=$(curl -s -m60 -o /dev/null -w "%{http_code}" -X POST -H "X-K: $KEY" --data-binary @"$2" "$H/admin/put?p=$1"); echo "$code $1"; [ "$code" = 200 ] || exit 1; }
put /index.html "$S/index.relay.html"
put /index.pub.html "$S/index.pub.html"
put /round/index.html "$S/round/index.html"
put /play/qr.js "$S/play/qr.js"
put /cart.js "$S/cart.remote.js"
cat "$S/holemap-layers.css" >> "$S/holemap.css"  # shared map = base + context layers (do the same for the Opal copy)
for f in board.js dash.css family.css mc.css fit.js sheet.js controls.js dash.js holemap.js mapx.js holemap.css holedata.js leaflet.js leaflet.css; do put /$f "$S/$f"; done
put /stats/index.html "$T/mc_v3/relay_stats_redirect.html"
rm -rf "$T"; echo RELAY_SYNCED
