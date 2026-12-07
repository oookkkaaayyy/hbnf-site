#!/usr/bin/env bash
# Read-only paired-state evidence. Run on the real Mac while joined to HBNF-Cart.
set -u
KEY="$HOME/local-roots/work/opal_patch/keys/opal_id"
[ -r "$KEY" ] || { echo "Existing Opal key unavailable"; exit 1; }
echo "=== $(date -Iseconds) Mac direct and proxy ==="
for u in http://192.168.77.30/s http://192.168.77.1/gb/s; do
 echo "$u"; curl --noproxy '*' -sS --max-time 6 -H 'Host: arcade.hbnightflyers.com' -w '\nHTTP=%{http_code} TIME=%{time_total}\n' "$u" || true
done
echo "=== Opal association / neighbor / upstream ==="
ssh -i "$KEY" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o BatchMode=yes -o ConnectTimeout=5 root@192.168.77.1 '
date
ip neigh show 192.168.77.30
for i in $(iw dev 2>/dev/null | awk "/Interface/{print \$2}"); do
 echo "=== $i stations ==="
 iw dev "$i" station dump 2>/dev/null | grep -E "Station |signal:|inactive time:|connected time:|tx retries:|tx failed:" || true
done
echo "=== direct board ICMP ==="
ping -c 3 -W 1 192.168.77.30 || true
echo "=== direct board HTTP ==="
wget -T 5 -O - http://192.168.77.30/s 2>&1 || true
echo "=== neighbor after probe ==="
ip neigh show 192.168.77.30
echo "=== recent local station transitions ==="
logread 2>/dev/null | grep -Ei "hostapd.*(AP-STA-(DIS)?CONNECTED|deauth|disassoc)|netifd.*wlan0" | tail -20 || true
'
