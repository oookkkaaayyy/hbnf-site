# NEXT SESSION HANDOFF (2026-12-05 16:50 PT)

FIRST: confirm the GameBridge link (18:35 check: board offline, likely unpowered; read ~/local-roots/work/gamebridge/link.log, written by link_watch.sh). Board runs gb4 (talks to the Elite through the Opal 192.168.77.1:8010). With controller 1 on (Home button), GET 192.168.77.30/s from the Mac on HBNF-Cart must show "cart":1; then owner feel test Pong 2P on controllers. If "cart":0: on the Opal check `iptables -t nat -S PREROUTING | grep 8010` and curl 192.168.77.1:8010/json/info from the Mac. Rollback board: OTA work/gamebridge/gamebridge_gb3.ino.bin.
Done this session: Opal isolation fixed at source, 8010 forward, gb4 OTA, owner felt vibration (gb3 /buzz), PRs 666 and 676 merged. Details LEDGER 2026-12-05 16:50.
Then arcade lane item 3: owner phone test results of the feel pass, then challenge and leaderboard clarity, then polish of all 15 games.
Older entries: NEXT_SESSION_ARCHIVE_20261203.md and git history (previous entry 2026-12-05 16:30 in git).

## Still open from before
- Disk IO verdict after the 12-08 Glow round (trig_014aFCxMeeHwLWf2FiCjjPNd, 12-09 09:20 PT).
- Opal switch_interval 45 unproven until a power-up. Mac disk about 98 percent full. 569 merged branches.

## Gotchas
- Opal: `wifi reload` does not regenerate hostapd confs; use `wifi down; wifi up` (drops cart Wi-Fi about 30 s; warn the owner first).
- Never read Supabase logs. Mac scripts: write a new unique .sh to work/agent/mac_inbox, read mac_outbox/<name>.out.
