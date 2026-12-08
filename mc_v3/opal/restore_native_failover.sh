#!/bin/sh
# One-time restore of the documented Nov25/Dec3 native repeater policy.
# Run on Opal, not on Mac. No radio reload, wireless edits, profile replacement,
# password output, competing switcher, or restart if policy already matches.
set -eu
p='repeater.@main[0]'
get() { uci -q get "$p.$1" 2>/dev/null || :; }
if ! uci -q show repeater | grep -qE "^repeater\\.[^=]+\\.ssid='HBNFHotspot'$"; then
  echo 'STOP: saved HBNFHotspot profile not found; leave current network unchanged.'
  exit 1
fi
if [ -n "$(uci -q changes repeater)" ]; then
  echo 'STOP: another repeater configuration edit is pending.'
  exit 1
fi
if [ "$(get auto)" = 1 ] && [ "$(get smart_reconnect)" = 1 ] && [ "$(get switch_interval)" = 45 ] && [ "$(get disabled)" != 1 ]; then
  echo 'ALREADY RESTORED: auto=1 smart_reconnect=1 switch_interval=45; hotspot saved. No restart.'
  exit 0
fi
umask 077
d=$(mktemp -d /root/opal_native_restore_$(date +%Y%m%d_%H%M%S).XXXXXX)
cp /etc/config/repeater "$d/repeater.current"
cp /etc/config/wireless "$d/wireless.current"
chmod 600 "$d/repeater.current" "$d/wireless.current"
printf 'Rollback: %s\n' "$d"
if ! { uci set "$p.auto=1" && uci set "$p.smart_reconnect=1" && uci set "$p.switch_interval=45" && { [ "$(get disabled)" != 1 ] || uci set "$p.disabled=0"; } && uci commit repeater; }; then
  uci revert repeater
  echo 'STOP: configuration commit failed; see rollback.'
  exit 1
fi
/etc/init.d/repeater restart
printf 'RESTORED: auto=%s smart_reconnect=%s switch_interval=%s\n' "$(get auto)" "$(get smart_reconnect)" "$(get switch_interval)"
echo 'Saved Frontier BSSID and hotspot profiles were not edited.'
