# NEXT SESSION HANDOFF (2026-12-05 16:30 PT)

FIRST: Opal Wi-Fi client isolation blocks the GameBridge (LEDGER 16:30, fix path a then b). Live now: cart g164 (verified), Mission Control and phone arcade 7451ade (arcade version 1c427784), GameBridge gb3. PR 666 (controller chat) and 676 (vibration, stacked) still open: merge 666 then 676 once the link works. Owner feel test after: pair, /buzz?p=1, then Pong 2P on controllers. Arcade lane item 3 (owner phone test results, then challenge and leaderboard clarity, polish of 15 games) waits on his results.
. The only current entry. Older: NEXT_SESSION_ARCHIVE_20261203.md and git history.

## Live state
- Cart firmware g163 (rollback fw_g161.bin). Relay and Opal Mission Control 21563ab (Opal rollback work/_mc/opal_backup_pre_21563ab_20261203201632.tgz). Router usage cuts installed (agent idle 300 s, cart bridge and telemetry off, relay 45 s idle). Opal hold LIFTED 12-03 20:21; do not re-run cart_update_g163.sh or cart_router_usage.sh. Opal uplink address 192.168.68.87.
- hbnf-arcade 1709721b (main 6ada786: feel pass + mph), rollback Cloudflare version 246f8658; deploy via Mac runner wrangler (agent/mac_inbox). Cart relay and Opal on 6ada786 (Opal rollback work/_mc/opal_backup_pre_6ada786_20261205135410.tgz). hbnf v441 5d2dc545 (rollback 1fedce2a). hbnf crons: "* 0-7 * * WED", "* 23 * * TUE", "0 18 * * *" (UTC).
- Supabase HBNF: Disk IO budget at 0 percent (12-04 01:20 PT); not fixed; see DISK_IO_20261204.md. Uptime since 2026-12-02 19:45 UTC. Mac recorder STOPPED 12-04 04:41 UTC.
- Supabase cron (HBNF): hbnf-glow-autoclose */5, hbnf-hourly-checks :07, cron log cleanup 09:17 UTC, daily backup 10:05 UTC, ingest catch-up Wed 05,06 UTC. hbnf-matrix-live-cycle exists only in Matrix event mode.

## Open, in order
0. Controllers: GameBridge gb1 BUILT, tested on the host and STAGED (LEDGER 23:35). Mac watcher gb_watch.sh (started 12-04 23:24 PT, 40 h) flashes the board automatically when Andrew plugs it into the Mac by USB-C, then publishes Mission Control (publish_ready file) and checks http://192.168.77.30/s once the cart is reachable. Read ~/local-roots/work/gamebridge/watch.log for state. Remaining: physical install (Typheoniks pigtail on TOBSUN fused 5 V + output minus, USB-C to board), pairing (hold controller sync button until LEDs flash fast), latency and play test on the cart. Scheduled check Sat 12-05 18:30 PT (trig_01Py4sMHqks3Shf3JnPzbwWv).
1. Disk IO: HOLDING on a quiet day (12-05 about 4.1 MB/s vs 5 MB/s baseline, 0 stalls since the 12-04 01:36 restart). Final verdict after the 12-08 Glow round: check fires into the original session 12-09 09:20 PT (trig_014aFCxMeeHwLWf2FiCjjPNd). Recorder running on the Mac (restart with bash ~/local-roots/work/_mc/db_recorder.sh after any reboot). If the round night goes over baseline: staged Cloudflare D1 plan (DISK_IO_20261204.md option 2).
2. Cart parity: g164 built, flash and deploy run automatically by Mac watcher fl164b_watch.sh when the cart is on; read work/fl164.result (OK / PARTIAL / FAIL). Main 7451ade already has the single rule set. Older note: (g164 BUILD started 14:15, see LEDGER; flash when Andrew has the box back together and Elite + Opal are on): Elite firmware g163 still runs Grand Prix qualifying + 4 laps and Pong to 11; phone engine runs 3 laps and Pong to 7 (client flags GP3/PW in arcade.js keep text correct per engine). Build g164 from mc_v3/games/src/hbnf_games.h and flash with rollback fw_g163 when the cart is on; then set GP3/PW to the new rules everywhere.
3. Owner phone test of the arcade feel pass: sound (ring switch on), Pause sheet Sound toggle, Grand Prix 3 laps in mph, Pong to 7, uniform gesture marks, Breakout serve cue, challenge share and landing, Pause/Resume.
4. Checks: 12-04 10:20 PT hbnf daily timer fired; 12-06 Supabase usage dashboard; 12-08 16:12 PT Glow round sync; 12-09 restriction date (risk is Egress only, 1.55/5 GB, safe).
5. Opal switch_interval 45 unproven until a power-up.
6. Mac disk about 98 percent full (personal media and app data).
7. 569 merged branches: bulk delete blocked by a safety check; owner may tick "Automatically delete head branches".

8. Controller vibration: gb3 built and tested (PR 676 stacked on 666); Mac watcher gb3_ota_watch.sh uploads it when the board answers; read work/gamebridge/gb3_ota.log. Owner feel test pending. Merge 666 then 676.
9. Phone arcade feel pass is live (6ada786); owner phone test pending (ring switch on for sound).

## Gotchas
- Never read Supabase logs (OWNER_RULES SUPABASE LOGS). Diagnose with pg_stat_statements deltas, pg_stat_io, cron.job_run_details, the recorder and the Infrastructure page.
- Dashboard Observability IOPS/throughput charts often fail to load; the Infrastructure page balance and the recorder are reliable.
- Terminal is click-only for computer use; Claude cannot start Mac scripts there. device_bash is a Linux VM that sees ~/local-roots only after folder access.
- The session permission check denies merges Andrew has not named and the dashboard Restart project click.
