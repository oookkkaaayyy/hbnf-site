# Opal network recovery handoff — 2026-12-07 PT

## Owner report
Andrew reports the iPad mini dropped HBNF-Cart Wi-Fi at least 4–5 times during a course visit under one hour. He also reports Opal did not automatically use his iPhone hotspot; repeated attempts in the Opal Repeater page eventually worked. He says Claude previously diagnosed and fixed both behaviors. Preserve the HBNF-Cart 2.4 GHz AP and stable Frontier 5 GHz home uplink.

## Read-only live evidence (Opal, 19:38 PT)
- Opal uptime ~40 min; Frontier3920 on `sta1`/radio1, BSSID `d8:47:32:27:87:ff`, channel 44; WAN `192.168.68.75`, gateway `192.168.68.1`, ping to 1.1.1.1 succeeded. HBNF-Cart remains on `wlan0`, 2.4 GHz channel 4.
- Live repeater UCI: `auto=0`, `smart_reconnect=0`, `switch_interval=45`; `gl-repeater` process running. Netwatch v3 is monitor-only and explicitly does not switch uplinks.
- Saved Dec 6 repeater snapshot `/root/repeater.working_5g_20261206`: `auto=1`, `smart_reconnect=1`, `switch_interval=45`, `disabled=0`; SHA256 `58ea345884896317fc752070f0fb48d80e50f864aff24ed1e4fc9157cf551560`. The saved 5 GHz wireless profile SHA256 is `91332cafc7b4e4bf3c119118fe11c2f396a0938dea918153f0cce13e3d2badad`; its station profile matches live Frontier/sta1/BSSID. This snapshot is not established safe for current unattended failover.
- Existing rollback `/root/opal_network_rollback_20261207_144911/` contains the pre-restore `repeater.current` and `wireless.current`, plus saved 5 GHz files and `SHA256SUMS`. Current installed repeater/wireless files have different hashes from `*.current`; compare values before relying on byte equality. Do not overwrite this rollback.
- Current `logread`: gl-repeater scanned at 19:26:32 and 19:27:20; both scans found HBNFHotspot not matched/visible (`not found matched bss for HBNFHotspot`). At 19:27:57 repeater logged `disabled by user`, then connected Frontier at 19:28:07. `/root/hbnf_net.log` recorded prolonged offline checks through 19:26 and `online again` at 19:28:11.
- At 19:38 two clients were associated to wlan0, with association ages ~40 min. Available logs/readback do not establish whether the iPad was among them during earlier drops or prove the drops were caused by repeater scans. Treat iPad AP disassociation and uplink/internet failover as separate symptoms.

## Cause and safety assessment
Automatic hotspot switching is disabled in the current live config, which explains the lack of automatic failover. During tonight’s attempt, the saved hotspot profile was not found in two scans before Frontier returned. That proves the immediate association attempt had no matched hotspot BSS; it does not explain why the phone hotspot was not discoverable. Do not claim the Wi-Fi drops are fixed.

Historical Dec 6 evidence in `LEDGER_ARCHIVE_20261206.md` says repeater rescan/association failures previously took radios off air, and records `auto=0`/`smart_reconnect=0` as a deliberate stability fallback with a documented no-hotspot-failover gap. Therefore do NOT blindly set `auto=1` or run `opal_fix.sh`/`hbnf_uplink_test.sh`: that may reintroduce cart AP interruptions, and those scripts pin Frontier or force radio changes. No live config was changed in this pass.

## Exact next steps for Claude
1. Read this file, `PROJECT_MEMORY/LEDGER.md` Cart lane, `PROJECT_MEMORY/LEDGER_ARCHIVE_20261206.md` (especially the 2026-12-06 00:20 PT note), `PROJECT_MEMORY/LEDGER_ARCHIVE_20261207_1506.md`, and the existing Dec 6/7 network records. Do not repeat generic Opal discovery.
2. Resolve the apparent contradiction against Claude’s prior verified solution by locating its exact source/revision and readback evidence. Determine why the saved profile was configured `auto=1` but live mode was deliberately disabled; do not assume the backup is safe for unattended operation.
3. With the Mac on HBNF-Cart, first take a fresh read-only snapshot of repeater/wireless UCI values, router logs, uplink and wlan0 station ages. Preserve the current config under a new timestamped rollback before any configuration mutation. Never print hotspot keys.
4. Only if the prior tested fix is unambiguously recoverable and preserves the local AP, apply that exact change. Verify the cart AP remains associated throughout, Frontier internet remains usable at home, and a controlled HBNFHotspot failover/recovery succeeds. If the phone hotspot is unavailable to Opal scans, stop and identify the specific iPhone broadcast/discoverability precondition instead of repeated repeater attempts.
5. Distinguish actual iPad 802.11 disassociation from local HTTP/API failures and browser live-status flicker using hostapd events and station ages. Require a sustained field check before claiming resolution.

## Prepared read-only command
Run from the Mac only while it is attached to HBNF-Cart; use the existing private SSH key without displaying it:

```sh
ssh -i /Users/andrew/local-roots/work/opal_patch/keys/opal_id -o IdentitiesOnly=yes -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=5 root@192.168.77.1 'date; uptime; uci -q get repeater.@main[0].auto; uci -q get repeater.@main[0].smart_reconnect; uci -q get repeater.@main[0].switch_interval; uci -q get wireless.sta.ssid; uci -q get wireless.sta.device; uci -q get wireless.sta.ifname; uci -q get wireless.sta.bssid; iw dev sta1 link; iw dev wlan0 station dump | grep -E "^Station|signal:|connected time:"; logread | grep -i -E "hostapd|wlan0|deauth|disassoc|repeater" | tail -50; tail -20 /root/hbnf_net.log'
```

No network changes, reboot, Wi-Fi reload, BSSID pin, firmware flash, pairing change or website deployment occurred during this pass.
