#!/bin/sh
# Read-only check of actual Opal home uplink and required automatic failover settings.
# Optional snapshot mode saves only router-local configuration backups; no network settings change.
set -eu
case "${1:-check}" in
  snapshot)
    umask 077
    d=$(mktemp -d /root/opal_policy_rollback_$(date +%Y%m%d_%H%M%S).XXXXXX)
    cp /etc/config/repeater "$d/repeater.current"
    cp /etc/config/wireless "$d/wireless.current"
    chmod 600 "$d/repeater.current" "$d/wireless.current"
    printf 'Rollback directory: %s\n' "$d"
    ;;
  check) ;;
  *) echo 'Usage: check_home_uplink.sh [check|snapshot]' >&2; exit 2;;
esac
bad=0
check() { if [ "$2" = "$3" ]; then printf 'PASS %s: %s\n' "$1" "$2"; else printf 'FAIL %s: %s (expected %s)\n' "$1" "${2:-unavailable}" "$3"; bad=1; fi; }
get() { uci -q get "$1" 2>/dev/null || :; }
check 'automatic switching' "$(get 'repeater.@main[0].auto')" 1
check 'smart reconnect' "$(get 'repeater.@main[0].smart_reconnect')" 1
check 'switch interval' "$(get 'repeater.@main[0].switch_interval')" 45
check 'configured uplink SSID' "$(get wireless.sta.ssid)" Frontier3920
check 'configured uplink radio' "$(get wireless.sta.device)" radio1
link=$(iw dev sta1 link 2>/dev/null || :)
bssid=$(printf '%s\n' "$link" | awk '/^Connected to / {print tolower($3);exit}')
check 'actual 5 GHz BSSID' "$bssid" d8:47:32:27:87:ff
freq=$(printf '%s\n' "$link" | awk '$1=="freq:" {print $2;exit}')
case "$freq" in ''|*[!0-9]*) echo 'FAIL actual uplink frequency unavailable'; bad=1;; *) if [ "$freq" -ge 5000 ] && [ "$freq" -lt 5900 ]; then printf 'PASS actual uplink frequency: %s MHz\n' "$freq"; else printf 'FAIL actual uplink frequency: %s MHz\n' "$freq"; bad=1; fi;; esac
for radio in 0 1; do
  check "Cart AP $radio SSID" "$(get wireless.default_radio$radio.ssid)" HBNF-Cart
  ap=$(iw dev wlan$radio info 2>/dev/null | awk '$1=="type" {print $2;exit}')
  check "Cart AP $radio type" "$ap" AP
 done
if uci -q show repeater 2>/dev/null | grep -qE "^repeater\.[^=]+\.ssid='HBNFHotspot'$"; then echo 'PASS hotspot profile retained'; else echo 'FAIL hotspot profile not found'; bad=1; fi
if ping -c 3 -W 2 1.1.1.1 >/dev/null 2>&1; then echo 'PASS internet reachability'; else echo 'FAIL internet reachability'; bad=1; fi
if [ "$bad" -eq 0 ]; then echo 'HOME CHECK PASS (point-in-time only; field failover not tested)'; else echo 'HOME CHECK FAIL (no config was changed)'; fi
exit "$bad"
