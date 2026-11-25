# 2026-11-25 session: verification pass (Claude.ai, device_bash on the Mac VM, no Claude Code)

## Merged
- PR 238 (handoff rewrite) squash 4d3fe72. PR 237 (weekly guard, pre-push hook) checks: check green, guard still running at 00:40 PT; merge when green.

## Opal Wi-Fi verification (2026-11-25 00:23 PT, ssh via opal_id)
- Uptime 2:36 (boot about 21:47 PT 2026-11-24, after the repeater restart). Uplink Frontier3920 on 5 GHz ch 36; HBNF-Cart AP wlan1 ch 36 (same), wlan0 2.4 GHz ch 4. Last gl-repeater switch in syslog.persist: 21:23:06 on 2026-11-24, no switch since. hbnf_health.log every 5 min, memory free 10 to 13 MB, temp 71 to 72 C, no gaps.
- Verdict: stable for 2.5 h at home; the iPhone hotspot path still needs a field test away from home.

## Supabase Disk IO (project phcpbvuqibyarpfrftgx, 08:23 UTC)
- cron jobs: ace-parity and consistency every 30 min, glow-stage-next hourly, glow-autoclose 5 min, matrix-live-cycle 2 min, daily backup, log cleanup. cron.job_run_details: 1515 runs in 24 h (3182 total); matrix-live-cycle (720) and autoclose (288) are the bulk.
- pg_stat_user_tables (since stats start): cart_device_observed 1924 updates (2 live rows, 41 dead), league_state 40 updates, subscription (realtime) 1504 ins/del. Nothing else material. Heartbeat throttle is working.
- Not changed: matrix-live-cycle stays 2 min because it carries score and TAGS delivery during rounds.

## Matrix audio config (LEDGER correction)
- LEDGER g73 line (AGC 3, gain 200, squelch 0) is stale. Live and correct: AGC 0, gain 20, squelch 3, scale 0 (g74e config, verified with real music; see sessions/2026-11-24_matrix_audio_resume_blocked.md). No physical test was needed or run.
- Arch 3 beat depth is already 0.55 in g84d source (hbnfBeatDepthMul line 767), so the kernel 22 coupling change from the 11-24 note is already in source. Clean silent-replay measurements showed 0 s black on kernels 17, 19, 21, 24, 25, 27, so no black-gap fix is pending.

## Blocker (permission, not technical)
- Firmware build tree lives in ~/g28_build on the Mac. The permission classifier denied folder access to ~/g28_build, ~/.platformio and ~/pio_venv on 2026-11-25 00:30 PT. Not worked around. VM has network to pypi, PlatformIO registry and GitHub, so a from-scratch tree is possible but needs the vendor and usermod files that only exist in g28_build.
- Remaining Matrix work that needs a build: UV bar and rim control polish, ACE/WIN/GLOW/TAGS polish, onset tuning on kernels 17/19/22.
