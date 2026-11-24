# MC v73 deploy to the Opal (Mac agent script). Needs: Mac on the HBNF-Cart Wi-Fi, bundle + .sha256 in $W/_mc (from mc_v3/deploy/ in hbnf-site).
W=$HOME/local-roots/work; K=$W/opal_patch/keys/opal_id; T=$W/_mc/site73.tgz
S="ssh -i $K -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@192.168.77.1"
set -e
$S 'echo OPAL_OK' || { echo OPAL_UNREACHABLE: join the HBNF-Cart Wi-Fi first; exit 1; }
[ -f $T ] || { echo NO_BUNDLE; exit 1; }
[ "$(shasum -a 256 $T | cut -d' ' -f1)" = "$(cat ${T%.tgz}.sha256 2>/dev/null | cut -d' ' -f1)" ] || { echo BAD_SHA; exit 1; }
$S "tar czf - -C /www mission-control-local" > $W/_mc/opal_backup_pre_v73.tgz; ls -la $W/_mc/opal_backup_pre_v73.tgz
RS=$($S "grep -o 'RSEC=\"[^\"]*\"' /www/mission-control-local/messages.html | head -1" | sed 's/RSEC="//;s/"//')
[ -n "$RS" ] && [ "$RS" != "__RSEC__" ] || { echo NO_RSEC; exit 1; }
rm -rf /tmp/s73; mkdir /tmp/s73; tar xzf $T -C /tmp/s73
for f in $(grep -rl __RSEC__ /tmp/s73); do sed -i '' "s/__RSEC__/$RS/g" $f; done
echo "placeholders left: $(grep -rl __RSEC__ /tmp/s73 | wc -l)"
COPYFILE_DISABLE=1 tar czf - -C /tmp/s73 . | $S "tar xzf - -C /www/mission-control-local"
$S 'cd /www/mission-control-local; grep -o "?v=[0-9]*" index.html guest/index.html play/index.html messages.html stats/index.html | sort | uniq -c; grep -c "__RSEC__" index.html messages.html admin/index.html; grep -c "STRUCTURAL DEFENSES" family.css; ls -la fit.js'
for p in index.html guest/index.html messages.html play/index.html stats/index.html admin/index.html cart.js controls.js family.css dash.css arcade.css stats/hbprofile.js; do printf "%s " $p; curl -s -m 5 -o /dev/null -w "%{http_code}\n" http://192.168.77.1/mission-control-local/$p; done
rm -rf /tmp/s73
# prove what is served: diff live (via HTTP, as the iPad gets it) against the repo bundle
rm -rf /tmp/prove73; mkdir -p /tmp/prove73/repo /tmp/prove73/live; tar xzf $T -C /tmp/prove73/repo
for f in $(cd /tmp/prove73/repo; find . -type f | sed 's#^\./##'); do mkdir -p /tmp/prove73/live/$(dirname $f); curl -s -m 8 -o /tmp/prove73/live/$f http://192.168.77.1/mission-control-local/$f; cmp -s /tmp/prove73/repo/$f /tmp/prove73/live/$f && echo "SAME $f" || echo "DIFF $f"; done
curl -sI http://192.168.77.1/mission-control-local/index.html | grep -i cache-control
grep -c "html.sa .app" /tmp/prove73/live/family.css; ls -la /tmp/prove73/live/fit.js
