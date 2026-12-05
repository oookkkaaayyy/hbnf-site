#!/bin/bash
# GameBridge watcher (LaunchAgent com.hbnf.gamebridge, survives restarts; removes itself when finished or at the deadline).
# 1) Waits for the board on USB, flashes and sets it up (flash_gamebridge.sh), notifying at each step.
# 2) Waits for the cart: the Opal joins the home Wi-Fi at 192.168.68.87 when the cart is on. Only then the Mac joins
#    HBNF-Cart (a known network with internet through the Opal), publishes Mission Control and checks 192.168.77.30.
# Purely local: a USB port listing every 3 s, then one LAN ping a minute. No cloud or Claude usage. Log: watch.log.
G="$HOME/local-roots/work/gamebridge"; LOG="$G/watch.log"; exec >>"$LOG" 2>&1
PL="$HOME/Library/LaunchAgents/com.hbnf.gamebridge.plist"
note(){ osascript -e "display notification \"$1\" with title \"Cart controllers\"" >/dev/null 2>&1 || true; echo "NOTE $1"; }
finish(){ echo "== watch end $(date): $1"; rm -f "$PL"; launchctl bootout "gui/$(id -u)/com.hbnf.gamebridge" >/dev/null 2>&1; exit 0; }
DL="$G/.deadline"; [ -s "$DL" ] || echo $(( $(date +%s) + 44*3600 )) > "$DL"; END=$(cat "$DL")
echo "== watch start $(date) (deadline $(date -r "$END"))"
usbnames(){ ioreg -p IOUSB -l -w0 2>/dev/null | grep -o '"USB Product Name" = "[^"]*"' | sort; }
if [ ! -e "$G/.flash_done" ]; then
  base=$(ls /dev/cu.* 2>/dev/null | sort); ubase=$(usbnames); tries=0; hinted=0
  while [ ! -e "$G/.flash_done" ]; do
    [ "$(date +%s)" -lt "$END" ] || finish "deadline, board never plugged in"
    now=$(ls /dev/cu.* 2>/dev/null | sort)
    new=$(comm -13 <(echo "$base") <(echo "$now") | grep -E "usbserial|wchusbserial|SLAB|usbmodem" | head -1)
    if [ -z "$new" ] && [ $hinted = 0 ]; then
      un=$(comm -13 <(echo "$ubase") <(usbnames) | grep -iE "serial|uart|cp210|ch34|ch910|usb2" | head -1)
      [ -n "$un" ] && { sleep 8; ls /dev/cu.* | grep -qE "usbserial|wchusbserial|SLAB" || { note "Board seen but macOS made no serial port. Claude has the log."; echo "USB device without port: $un"; hinted=1; }; }
    fi
    if [ -n "$new" ]; then
      sleep 2; echo "-- new port $new $(date)"; note "Board found. Flashing, about a minute. Leave it plugged in."
      bash "$G/flash_gamebridge.sh" "$new"; rc=$?
      if [ $rc = 0 ]; then touch "$G/.flash_done"; note "Board ready. Unplug it and connect it in the cart."; break
      elif [ $rc = 8 ]; then note "Hold the button marked BOOT (or IO0) beside the board USB-C socket for 5 seconds, then let go."; sleep 2; bash "$G/flash_gamebridge.sh" "$new" && { touch "$G/.flash_done"; note "Board ready. Unplug it and connect it in the cart."; break; }
      fi
      tries=$((tries+1)); [ $tries -ge 3 ] && { note "Flash did not finish. Claude has the log."; finish "flash failed 3 times"; }
      sleep 15
    fi
    base="$now"; sleep 3
  done
fi
[ -f "$G/publish_ready" ] || finish "flashed; no publish_ready"
. "$G/publish_ready"; lastjoin=0
while [ "$(date +%s)" -lt "$END" ]; do
  if curl -s -m 3 http://192.168.77.10/json/info >/dev/null; then
    echo "-- cart reachable $(date)"
    if [ ! -e "$G/.publish_done" ]; then bash "$G/publish_mc.sh" && { touch "$G/.publish_done"; echo PUBLISH_OK; } || echo PUBLISH_FAIL; fi
    s=""; for i in $(seq 1 60); do s=$(curl -s -m 2 http://192.168.77.30/s) && [ -n "$s" ] && { echo "BRIDGE_ONLINE $s"; break; }; sleep 15; done
    if [ -e "$G/.publish_done" ] && [ -n "$s" ]; then note "Cart controllers ready. Pair the controllers."; finish "done"; fi
    [ -e "$G/.publish_done" ] || { note "Mission Control publish failed. Claude has the log."; finish "publish failed"; }
    note "Mission Control updated. The board is not answering on the cart Wi-Fi yet."; sleep 300; continue
  fi
  now=$(date +%s)
  if ping -c1 -t2 192.168.68.87 >/dev/null 2>&1 || [ $(( now - lastjoin )) -ge 1800 ]; then
    if [ $(( now - lastjoin )) -ge 120 ]; then lastjoin=$now; echo "-- joining HBNF-Cart $(date)"; networksetup -setairportnetwork en0 HBNF-Cart >/dev/null 2>&1; sleep 10; fi
  fi
  sleep 60
done
finish "deadline, cart not reachable"
