#!/bin/sh
# Run on Opal via the existing Mac SSH connection. Keep output private.
# Read-only; does not change radios, Wi-Fi profiles, DHCP, or services.
set -eu
seconds=${1:-600}
case "$seconds" in ''|*[!0-9]*) echo 'Duration must be 30-900 seconds' >&2; exit 2;; esac
[ "$seconds" -ge 30 ] && [ "$seconds" -le 900 ] || { echo 'Duration must be 30-900 seconds' >&2; exit 2; }
umask 077
log=$(mktemp /tmp/hbnf-drop.XXXXXX)
pid=''
cleanup(){ if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || :; wait "$pid" 2>/dev/null || :; fi; rm -f "$log"; }
trap cleanup EXIT
trap 'exit 130' INT HUP TERM
# Preserve real events even if the system log rolls over. Bound local disk use.
(ulimit -f 1024; exec logread -f) > "$log" 2>/dev/null & pid=$!
get(){ uci -q get "$1" 2>/dev/null || :; }
printf 'BEGIN %s\n' "$(date)"
for k in auto smart_reconnect switch_interval; do printf '%s=%s\n' "$k" "$(get "repeater.@main[0].$k")"; done
start=$(date +%s)
while [ "$(($(date +%s)-start))" -lt "$seconds" ]; do
 printf '\nSAMPLE %s\n' "$(date '+%Y-%m-%d %H:%M:%S %z')"
 uptime
 for radio in wlan0 wlan1; do
  printf 'AP %s\n' "$radio"
  iw dev "$radio" info 2>/dev/null | grep -E 'type |channel |ssid ' || :
  iw dev "$radio" station dump 2>/dev/null | grep -E '^Station|inactive time:|connected time:|signal:|tx retries:|tx failed:' || :
 done
 for sta in sta0 sta1; do printf 'UPLINK %s\n' "$sta"; iw dev "$sta" link 2>/dev/null || :; done
 if ping -c 1 -W 1 192.168.77.10 >/dev/null 2>&1; then echo 'Elite LAN reachable'; else echo 'Elite LAN unreachable'; fi
 if ping -c 1 -W 1 1.1.1.1 >/dev/null 2>&1; then echo 'Internet IP reachable'; else echo 'Internet IP unreachable'; fi
 sleep 5
done
kill "$pid" 2>/dev/null || :; wait "$pid" 2>/dev/null || :; pid=''
printf '\nEVENTS (private, inspect before sharing)\n'
grep -Ei 'hostapd|wpa_supplicant|netifd|deauth|disassoc|repeater|DHCP|wlan[01]|sta[01]|channel switch|siflower' "$log" | grep -Eiv 'password|passphrase|psk=|key=' || :
printf 'END %s\n' "$(date)"
