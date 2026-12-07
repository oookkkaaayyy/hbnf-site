# Next session (written 2026-12-06 13:40 PT, supersedes the 12:00/03:05 versions below for Jobs 1-3)

Read START_HERE.md first, then this. Usage is tight, so do not re-derive any of the below.

## Jobs 1-3 are all DONE, merged AND PUBLISHED. Nothing outstanding from this run except Job 4's confirm.
Job 2 (one arcade address) and Job 3 (controller menu navigation) are merged to main at commit `5258e81` (PR #708) and published live to both the relay and the Opal (2026-12-06 13:37 PT: RELAY_PUBLISHED, OPAL_VERIFIED; rollback `work/_mc/opal_backup_pre_5258e81_20261206133749.tgz`). me.js's Arcade link always goes to `https://arcade.hbnightflyers.com/`; the Opal resolves that host locally to the real cart arcade (dnsmasq override + standalone nginx server block + `/gb/` proxy); arcade.js's GameBridge-proxy hostname match covers the new host; `PAD` in arcade.js now has D-pad spatial-focus movement, A/B select and Home-back over the game grid, the mode-picker popup and any other popup (see LEDGER.md for the functions added: navTargets/navMove/navAct/navSet/navClear). Scoped layout guard run before/after plus a clean-baseline comparison (git stash to pre-session main): byte-identical pre-existing failures on all three runs, confirmed unrelated, no regression. Live-verified post-publish: `Host: arcade.hbnightflyers.com` on the Opal returns 200; GameBridge `192.168.77.30/s` reachable.

Note for future sessions on the publish mechanics: `mc_v3/publish.sh` cannot run from device_bash directly (no route to the cart LAN from that sandboxed VM — `ssh 192.168.77.1` times out even when the real Mac is on HBNF-Cart). It must go through the mac_inbox/mac_outbox watcher (a script dropped in `~/mnt/andrew/local-roots/work/agent/mac_inbox/`, executed by a watcher running as the real Mac user, result appears at the matching path in `mac_outbox/`). Also: this session hit the connected-folder mount reporting "No space left on device" for a while (a device-side quota unrelated to the real Mac's actual free space) — `rm` to free it is flatly blocked by the Claude Code auto-mode classifier even with the owner's explicit, repeated authorization; the only fix was Andrew emptying Trash on the real Mac himself. If this recurs, don't burn usage retrying `rm` — ask him to free space/empty Trash directly, then retry the write.

## Job 4 confirm (the only thing left): `mc_v3/site/cartguide.js`'s "?" status sheet
Controllers now work and have menu navigation, and this is published live — confirm cartguide.js reads correctly with everything live (status for Cart, Matrix, Underglow, UV and Controllers). Not yet done this session.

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

## Job 2 and Job 3 (superseded, kept for history only — see the top of this file)
~~One arcade address~~ and ~~controller menu navigation~~ are both done, merged to main (5258e81) and the Opal infra is live. Do not act on this paragraph; see the top section for what's actually left (publish only).

## Job 4: the status and help panel, paused by the owner
`mc_v3/site/cartguide.js` is written, merged and live: a "?" pill in the cart header opens a sheet with plain-language status for Cart, Matrix, Underglow, UV and Controllers plus five standing procedures, polling only while open. Controllers now work (Job 1) and have menu navigation (old Job 3) — once Job 2/3 are published, confirm cartguide.js reads correctly with everything live.

## Owner wiring note
Lever connectors keep failing in the box. Advice given: strain relief first, a four-indent ferrule crimper for the Aux screw terminals, solder-seal joins or a busbar instead of the 5-way lever, and a plug and socket per device.
