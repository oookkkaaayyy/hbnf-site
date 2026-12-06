# Next session (2026-12-05 21:45 PT; UV state corrected from 22:45 owner-confirmed record)

Read START_HERE.md first, then this.

## UV completed (do not repeat)
Owner confirmed both lamps and full cart power at 22:45 after loose ground/rim connections were reseated and preset 1 replaced the off-at-boot preset 250. Opal restore cron self-removed. Evidence: LEDGER_ARCHIVE_20261205_POST_COMPACTION.md. Harness redesign is separate physical work, not an open UV outage.

## Also waiting on the owner
- Eyes on the iPad mini (iOS 12) arcade: previews visible, game surface filling the screen, Pause label not overlapping its icon, controller chip in the header. The fix is live on both surfaces but iOS 12 Safari itself was never verified from here.
- GameBridge end-to-end: hold HOME to pair a controller (short HOME reconnects, #699), start a game, then read 192.168.77.30/s and expect `cart":1`. The board is online (gb4, rssi -51) and the Opal DNAT to the Elite returns 200, so only the controller press is missing.

## Open technical item
Keep the home uplink on 5 GHz so the cart ESPs own the 2.4 GHz radio. gl-repeater (auto=1, smart_reconnect=1, switch_interval=45) picks the stronger 2.4 GHz Frontier BSSID and rewrites wireless.sta within about a minute, so uci edits and a repeater BSSID pin both fail. hbnf_netwatch.sh v3 is monitor-only, so turning repeater auto off would remove the HBNFHotspot failover at the course. Needs a design, not another uci attempt.

## Traps recorded today
- Opal nginx: a new file in /etc/nginx/gl-conf.d only takes effect after `/etc/init.d/nginx restart`. `reload` and `kill -HUP` do not load it, the pid file goes stale, and `nginx -T` shows the new config while the workers still run the old one.
- Aux UV wiring: bar UV = PWM1 (pin 27, bus2), rim UV = PWM3 (pin 25, bus1). The 2026-11-15 Drive wiring record saying "bar on PWM2" is stale.

## Then
Arcade lane item 3: owner phone results of the feel pass, then challenge and leaderboard clarity, then polish of all 15 games.
Older entries: NEXT_SESSION_ARCHIVE_20261203.md and git history.
