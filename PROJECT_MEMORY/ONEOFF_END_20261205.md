# One-off live round end (2026-12-05)

## Incident
Round 22 (Start on Cart, scorecard_y8s5ki347r3v28i44copfnlf, started 16:59 PT, last score 17:29 PT). Andrew finished it in UDisc (endDate 18:19 PT) and deleted the card; site and Matrix still showed it live at 18:23. Cleared 18:24 PT.

## Root cause
- hbnf-oneoff fetched the scorecard page every 30 s but only parsed the score table. UDisc's page state carries isFinished, endDate and isDeleted; the worker never read them.
- The database ended a round only when every player had 18 holes (then 10 min) or after 60 min without a score change. A short round never reaches 18, so it waited the full hour (would have ended 18:29).
- A missing card (UDisc answers HTTP 500 with a 'Page not found' page) was stored as last_error and polled forever until the idle hour.
- hbnf-glow-autoclose finalizes league Glow tags only; it never touched hbnf_oneoff_rounds.
- If two rounds were ever active, the poller only watched the newest; the older one could stay live.

## Fix (live)
- Worker 10535705: UDisc finished -> save final scores, end (udisc_finished). Deleted -> end (udisc_deleted). 404/410 or 500 'Page not found' -> end (udisc_missing). Event rounds: export 404 -> end.
- DB rule _hbnf_oneoff_end_reason, in order: superseded (newer active round), complete (all 18, 2 min), udisc_missing (never readable, 3 min), idle (no score change 30 min, includes zero-score rounds), udisc_error (15 min), no_poll (20 min), max_age (6 h); manual End stores 'manual', Start on Cart replacing stores 'replaced'.
- Read-time: hbnf_oneoff_status (site), hbnf_oneoff_feed and hbnf_matrix_feed_v2 (Matrix relay) apply the rule, so the display clears at the threshold even if nothing writes.
- Write-time: hbnf_oneoff_close_stale from every worker tick, Start on Cart, and the existing 5-min job 8. It also re-wakes the poller when an active round has not been polled for 2 min (covers a missed wake; the half-hourly backup was the old gap).
- Matrix: Opal hbnf_relay.sh posts the feed every 15 s; an inactive feed posts active:false to the Elite. Verified liveActive false at 18:35.
- Glow and Skins: hbnf_matrix_feed_v2 hides the league week display once league_state has had no write for 60 min (abandoned or long-finished league rounds no longer stay up until midnight).

## Timing
UDisc finished or deleted: next poll (30 s) plus relay (15 s), under a minute. Measured: 1.5 s and 0.6 s from wake. Timers as above.

## Usage
No new cron, no new polling. Closer adds one indexed query to the existing 5-min job (about 20 ms). Rounds now stop polling as soon as UDisc says finished.

## Rollback
Worker: deploy Cloudflare version f0c44554. DB: block at the end of mc_v3/sql/oneoff_round_end_20261205.sql.
