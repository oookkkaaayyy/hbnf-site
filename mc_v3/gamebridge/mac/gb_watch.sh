#!/bin/bash
# Waits for the GameBridge board to be plugged into the Mac, flashes and sets it up, then (once the cart is on
# and its Wi-Fi is in range) publishes Mission Control to the Opal and checks the box answers on the cart network.
# Started in the background by the agent inbox. Log: ~/local-roots/work/gamebridge/watch.log. Gives up after 40 h.
G="$HOME/local-roots/work/gamebridge"; LOG="$G/watch.log"; exec >>"$LOG" 2>&1
echo "== watch start $(date)"; END=$(( $(date +%s) + 40*3600 ))
note(){ osascript -e "display notification \"$1\" with title \"HBNF GameBridge\"" >/dev/null 2>&1 || true; }
base=$(ls /dev/cu.* 2>/dev/null | sort)
flashed=0; tries=0
while [ "$(date +%s)" -lt "$END" ] && [ $flashed = 0 ]; do
  now=$(ls /dev/cu.* 2>/dev/null | sort); new=$(comm -13 <(echo "$base") <(echo "$now") | grep -E "usbserial|wchusbserial|SLAB|usbmodem" | head -1)
  if [ -n "$new" ]; then
    sleep 2; echo "-- new port $new $(date)"
    if bash "$G/flash_gamebridge.sh" "$new"; then flashed=1; note "Board flashed. Unplug it and connect it in the cart."; else tries=$((tries+1)); [ $tries -ge 3 ] && { note "Flash failed. Claude has the log."; exit 1; }; sleep 20; fi
  fi
  base="$now"; sleep 3
done
[ $flashed = 1 ] || { echo "watch timed out"; exit 1; }
# publish Mission Control and check the box, when the cart Wi-Fi is up
PUB="$G/publish_ready"; [ -f "$PUB" ] || { echo "no publish_ready file; flash only"; exit 0; }
while [ "$(date +%s)" -lt "$END" ]; do
  # the cart network: join it when it is in range (a failed join leaves the current network as it is)
  if ! curl -s -m 3 http://192.168.77.10/json/info >/dev/null && [ $(( $(date +%s) - ${lastjoin:-0} )) -ge 300 ]; then
    lastjoin=$(date +%s); networksetup -setairportnetwork en0 HBNF-Cart >/dev/null 2>&1 && sleep 10
  fi
  if curl -s -m 3 http://192.168.77.10/json/info >/dev/null; then
    echo "-- cart reachable $(date)"; . "$PUB"
    bash "$HOME/local-roots/work/gamebridge/publish_mc.sh" && echo PUBLISH_OK || echo PUBLISH_FAIL
    for i in $(seq 1 40); do s=$(curl -s -m 2 http://192.168.77.30/s) && { echo "BRIDGE_ONLINE $s"; break; }; sleep 15; done
    [ -n "${s:-}" ] || echo "BRIDGE_NOT_SEEN (board not powered in the cart yet)"
    note "Mission Control updated. Controllers are ready to pair."; exit 0
  fi
  sleep 60
done
echo "cart not seen before timeout"
