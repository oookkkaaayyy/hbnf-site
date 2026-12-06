# Next session (written 2026-12-06 03:05 PT, supersedes the 00:50 version below for Job 1)

Read START_HERE.md first, then this. Usage is tight, so do not re-derive any of the below.

## Job 1 is DONE. GameBridge works: cart:1 confirmed live, 0 fails across 36+ sends (PR #706, commit f28a4b7).
Root cause was never the network, never client isolation, never socket exhaustion, and the buf[400]->1024 guess in PR #705 was also not it (real reply is ~90 bytes). The actual bug: `gb_net.h` only called `apply()` on a full buffer or EOF; the Elite holds idle connections open ~3s after replying instead of closing, so the board's own 1500ms timeout always fired first and discarded the reply. Fixed to apply on seeing `\r\n\r\n`. Also cleared stale Bluetooth bonds (POST /forget) left over from the gb2/gb3/gb4 flash-flopping, which were making the controller loop "searching" forever; it then needed one long (3-5s) Home-hold to drop its own stale link and re-pair. Controller menu navigation (old Job 3) and the one-arcade-address work (old Job 2) are the real remaining work now — do not re-open Job 1 unless `cart:0` recurs.

Build toolchain for this firmware now exists and works: see the LEDGER entry 2026-12-06 02:58/03:05 for the exact arduino-cli + python-esptool-shim setup on Andrew's Mac at `~/local-roots/work/gbbuf/toolchain/`. Reuse it; do not rediscover it.

## Known good, do not touch
- Opal uplink: Frontier 5 GHz, `wireless.sta` device radio1 / ifname sta1 / bssid d8:47:32:27:87:ff, `repeater.@main[0].auto=0` and `smart_reconnect=0`, `hbnf_netwatch.sh` monitor-only. sta1 and wlan1 on channel 36, wlan0 alone on channel 4. Backups /root/wireless.working_5g_20261206 and /root/repeater.working_5g_20261206. KNOWN GAP: no automatic HBNFHotspot failover at the course; design it, do not improvise another uci change.
- Elite 192.168.77.10 is on ETHERNET to the Opal LAN port. Keep it there.
- UV works. Aux boot preset 1 "HBNF AUX UV full startup" with cfg def.ps=1 keeps both channels on through a power cycle.
- Mission Control 763c6a5 live on Opal and relay. Phone arcade worker version 903af5e2 (rollback 1c427784).
- Opal `/gb/` proxies to the board and `/etc/nginx/gl-conf.d/hbnf-gb.conf` is in sysupgrade.conf. New gl-conf.d files need `/etc/init.d/nginx restart`, never reload.

## NEVER do this again
Do not put `networksetup -setairportnetwork` in an agent inbox job, in a loop or otherwise. A retry loop of mine pulled Andrew off his Wi-Fi every ten seconds for about half an hour on both networks and cost most of a night.

## Job 1 (superseded, kept for history only — see the top of this file)
~~The board has never completed a request to the Elite~~ — it does now. This paragraph is left for history; do not act on it.

## Job 2: one arcade (owner decision 2026-12-06 00:36)
Two arcades is not acceptable. The cart arcade (Opal, drives the Matrix, uses the controllers) and the phone arcade (Cloudflare, plays on the device) must become one address. The Opal already DNS-overrides control.hbnightflyers.com to 192.168.77.1 in /etc/config/dhcp; do the same for the arcade address and serve the cart arcade for that host, so any device on HBNF-Cart gets the real arcade and anyone off it gets the phone version. Then phase the standalone cart controls page out in favour of the tray.

## Job 3: controller navigation of the menus
With a controller connected, the D-pad moves through the game list, A or B selects and starts, Home leaves. Today only A/B/Plus (ready, rematch) and Home (exit) exist, in `PAD` in mc_v3/site/arcade.js.

## Job 4: the status and help panel, paused by the owner
`mc_v3/site/cartguide.js` is written, merged and live: a "?" pill in the cart header opens a sheet with plain-language status for Cart, Matrix, Underglow, UV and Controllers plus five standing procedures, polling only while open. Andrew paused it to deal with the Opal. Confirm it reads correctly once the controllers work.

## Owner wiring note
Lever connectors keep failing in the box. Advice given: strain relief first, a four-indent ferrule crimper for the Aux screw terminals, solder-seal joins or a busbar instead of the 5-way lever, and a plug and socket per device.
