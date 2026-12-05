# NEXT SESSION HANDOFF (2026-12-04 01:45 PT). The only current entry. Older: NEXT_SESSION_ARCHIVE_20261203.md and git history.

## Live state
- Cart firmware g163 (rollback fw_g161.bin). Relay and Opal Mission Control 21563ab (Opal rollback work/_mc/opal_backup_pre_21563ab_20261203201632.tgz). Router usage cuts installed (agent idle 300 s, cart bridge and telemetry off, relay 45 s idle). Opal hold LIFTED 12-03 20:21; do not re-run cart_update_g163.sh or cart_router_usage.sh. Opal uplink address 192.168.68.87.
- hbnf-arcade 59089dbe (3a98441), rollback Mac work/hbnf-arcade/worker_prev_3a98441.js. hbnf v441 5d2dc545 (rollback 1fedce2a). hbnf crons: "* 0-7 * * WED", "* 23 * * TUE", "0 18 * * *" (UTC).
- Supabase HBNF: Disk IO budget at 0 percent (12-04 01:20 PT); not fixed; see DISK_IO_20261204.md. Uptime since 2026-12-02 19:45 UTC. Mac recorder STOPPED 12-04 04:41 UTC.
- Supabase cron (HBNF): hbnf-glow-autoclose */5, hbnf-hourly-checks :07, cron log cleanup 09:17 UTC, daily backup 10:05 UTC, ingest catch-up Wed 05,06 UTC. hbnf-matrix-live-cycle exists only in Matrix event mode.

## Open, in order
0. Controllers: GameBridge gb2 BUILT, tested on the host and STAGED (LEDGER 12-05 01:35: seats by Bluetooth address; flasher on ~/pio_venv). Mac watcher gb_watch.sh (started 12-04 23:24 PT, 40 h) flashes the board automatically when Andrew plugs it into the Mac by USB-C, then publishes Mission Control (publish_ready file) and checks http://192.168.77.30/s once the cart is reachable. Read ~/local-roots/work/gamebridge/watch.log for state. Remaining: physical install (Typheoniks pigtail on TOBSUN fused 5 V + output minus, USB-C to board), pairing (hold controller sync button until LEDs flash fast), latency and play test on the cart. Scheduled check Sat 12-05 18:30 PT (trig_01Py4sMHqks3Shf3JnPzbwWv).
1. Disk IO 24 h test RUNNING: restarted 12-04 01:36 PT by Claude (owner authorized). Checks fire into this session 12-04 11:50 PT (messages Andrew only on a stall) and 12-05 09:20 PT (result to Andrew, moved from 01:50 at his request). Recorder restarted by Andrew 12-04 01:40 PT (first sample 09:40 UTC). Result rule: DISK IO BALANCE rising or above 0 with no stall = cuts were enough (record DONE); back at 0 or a stall = no $0 Supabase fix, prepare the staged D1 plan (DISK_IO_20261204.md option 2).
2. Republish arcade guides to the cart: mc_v3/publish.sh when the Mac is on cart Wi-Fi and no other chat uses the Opal (cart still 21563ab).
3. Owner grading of arcade guides (3a98441). Not tried on a physical phone.
4. Checks: 12-04 10:20 PT hbnf daily timer fired; 12-06 Supabase usage dashboard; 12-08 16:12 PT Glow round sync; 12-09 restriction date (risk is Egress only, 1.55/5 GB, safe).
5. Opal switch_interval 45 unproven until a power-up.
6. Mac disk about 98 percent full (personal media and app data).
7. 569 merged branches: bulk delete blocked by a safety check; owner may tick "Automatically delete head branches".

## Gotchas
- Never read Supabase logs (OWNER_RULES SUPABASE LOGS). Diagnose with pg_stat_statements deltas, pg_stat_io, cron.job_run_details, the recorder and the Infrastructure page.
- Dashboard Observability IOPS/throughput charts often fail to load; the Infrastructure page balance and the recorder are reliable.
- Terminal is click-only for computer use; Claude cannot start Mac scripts there. device_bash is a Linux VM that sees ~/local-roots only after folder access.
- The session permission check denies merges Andrew has not named and the dashboard Restart project click.
