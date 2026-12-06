# Next session (written 2026-12-05 21:45 PT)

Read START_HERE.md first, then this.

## Owner action waiting (physical, highest priority)
The Aux SP803E (UV controller, 192.168.77.11) has no power. It is not on the cart Wi-Fi at all: no association attempt, no WLED fallback AP, incomplete ARP, while the GameBridge, iPad and Mac are all associated on the same radio. The Elite is asking for full UV (rim and bar mode solid, level 255). Today's two UV USB-socket pigtail swaps are the prime suspect; check that feed and the Aux's own power connector.
Nothing else is needed from Claude first: the Opal runs `/root/hbnf_uv_restore.sh` every 5 minutes from cron. The moment the Aux answers it sets on, bri 255 and both segments to 255, writes before/after plus the Aux info line to `/root/hbnf_uv_restore.log`, then deletes its own cron entry. Read that log to confirm. The earlier Mac-side retry (`work/_mc/uvfix_retry.sh`) did not survive its process group and is superseded.

## Also waiting on the owner
- Eyes on the iPad mini (iOS 12) arcade: previews visible, game surface filling the screen, Pause label not overlapping its icon, controller chip in the header. The fix is live on both surfaces but iOS 12 Safari itself was never verified from here.
- GameBridge end-to-end: pair a controller, start a game, then read 192.168.77.30/s and expect `cart":1`. The board is online (gb4, rssi -51) and the Opal DNAT to the Elite returns 200, so only the controller press is missing.

## Open technical item
Keep the home uplink on 5 GHz so the cart ESPs own the 2.4 GHz radio. gl-repeater (auto=1, smart_reconnect=1, switch_interval=45) picks the stronger 2.4 GHz Frontier BSSID and rewrites wireless.sta within about a minute, so uci edits and a repeater BSSID pin both fail. hbnf_netwatch.sh v3 is monitor-only, so turning repeater auto off would remove the HBNFHotspot failover at the course. Needs a design, not another uci attempt.

## Traps recorded today
- Opal nginx: a new file in /etc/nginx/gl-conf.d only takes effect after `/etc/init.d/nginx restart`. `reload` and `kill -HUP` do not load it, the pid file goes stale, and `nginx -T` shows the new config while the workers still run the old one.
- Aux UV wiring: bar UV = PWM1 (pin 27, bus2), rim UV = PWM3 (pin 25, bus1). The 2026-11-15 Drive wiring record saying "bar on PWM2" is stale.

## Then
Arcade lane item 3: owner phone results of the feel pass, then challenge and leaderboard clarity, then polish of all 15 games.
Older entries: NEXT_SESSION_ARCHIVE_20261203.md and git history.
