#!/bin/bash
# Sync the control.hbnightflyers.com relay copy of Mission Control to a repo commit. Usage: relay_sync.sh <deploy_src.tgz>
# Relay differences from the Opal copy: index.html gets the direct-route probe and cart.js?v=r<n>; cart.js is the relay transport built by mc_v3/remote/build_remote.py.
set -euo pipefail
W="$HOME/local-roots/work/_mc"; KEY=$(cat "$W/.rk"); H="https://control.hbnightflyers.com"; T=$(mktemp -d)
tar xzf "$1" -C "$T"; S="$T/mc_v3/site"
S2=(ssh -i "$HOME/local-roots/work/opal_patch/keys/opal_id" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@192.168.77.1)
RS=$("${S2[@]}" "grep -o 'RSEC=\"[^\"]*\"' /www/mission-control-local/messages.html | head -1" | sed 's/RSEC="//;s/"//')
[ -n "$RS" ] && [ "$RS" != "__RSEC__" ] || { echo NO_RSEC; exit 1; }
(cd "$T/mc_v3" && python3 remote/build_remote.py)
RS="$RS" python3 - "$S" "$W/relay/probe.txt" <<'P'
import os,sys
s,probe=sys.argv[1],open(sys.argv[2]).read()
h=open(s+'/index.html').read().replace('__RSEC__',os.environ['RS'])
i=h.index('</style>')+len('</style>')
h=h[:i]+probe+h[i:]
h=h.replace('<a class="pill" href="./play/index.html">Arcade</a>','<a class="pill" id="arcR" style="display:none" href="http://control.hbnightflyers.com:8080/mission-control-local/play/index.html">Arcade</a>')
h=h.replace('</body>','<script>try{fetch("https://cart-control.hbnightflyers.com:9443/api/session",{mode:"no-cors",cache:"no-store"}).then(function(){var a=document.getElementById("arcR");if(a)a.style.display=""}).catch(function(){})}catch(e){}</script></body>',1)
import re
h=re.sub(r'cart\.js\?v=\d+','cart.js?v=r2',h)
open(s+'/index.relay.html','w').write(h)
open(s+'/index.pub.html','w').write(h.replace(os.environ['RS'],''))
P
put(){ code=$(curl -s -m60 -o /dev/null -w "%{http_code}" -X POST -H "X-K: $KEY" --data-binary @"$2" "$H/admin/put?p=$1"); echo "$code $1"; [ "$code" = 200 ] || exit 1; }
put /index.html "$S/index.relay.html"
put /index.pub.html "$S/index.pub.html"
put /play/qr.js "$S/play/qr.js"
put /cart.js "$S/cart.remote.js"
for f in dash.css family.css mc.css fit.js sheet.js controls.js dash.js holemap.js mapx.js holemap.css holedata.js leaflet.js leaflet.css; do put /$f "$S/$f"; done
python3 - "$S/stats/index.html" <<'P'
import sys
p=sys.argv[1];h=open(p).read();open(p,"w").write(h.replace('<a class="pill" href="../play/index.html">Arcade</a>',''))
P
for f in index.html hbdata.js hbstats.js hbusers.js hbprofile.js tagdigits.js; do put /stats/$f "$S/stats/$f"; done
base64 < "$S/stats/hbnf-bone-ink-logo.png" | tr -d '\n' > "$T/logo.b64"; put /stats/hbnf-bone-ink-logo.png "$T/logo.b64"
rm -rf "$T"; echo RELAY_SYNCED
