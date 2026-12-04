# HBNF Supabase (phcpbvuqibyarpfrftgx) outage runbook and permanent fix (2026-12-01)

Plan: free tier, Nano compute. Owner rule: no paid upgrade, keep monthly cost flat.

## Incident history (same weakness, different triggers)
- 2026-11-26 13:10 PT to 11-27 14:00: disk IO budget exhausted by the cart bridge polling full state every second. Fix: cheap rev RPC, slower polls (LEDGER 2026-11-27).
- 2026-11-28 14:30 UTC to 01:30 UTC: pg_cron job 15 (Good Work digests) made blocking http calls inside Postgres. Fix: job */5, statement_timeout, Good Work moving to D&U.
- 2026-12-01 about 06:00 PT to 13:35 PT: instance wedged (REST 504/522, SQL connection timeout, metrics unavailable, auth endpoint still answered). Traffic was only about 2 req/s but ordinary reads averaged over 2 s. Owner pressed Restart project at 13:35; REST returned 200 about 13:37.

## Root cause
Every viewer and device read Supabase directly, so a tiny instance took all load. Restarts do not refund IO budget.

## Permanent fix (live 2026-12-01)
hbnf-edge serves a cached read proxy at https://hbnightflyers.com/_sb/* (CORS open). Anonymous reads only (apikey equals bearer); everything else passes straight through uncached. Per-route TTL seconds: league_state 6, hbnf_league_names 30, arcade_agg 15, arcade_live_names 15, hbnf_oneoff_status 5, hbnf_oneoff_active 5, hbnf_glow_event_public 10, hbnf_glow_tag_projection_v1 10, hbnf_udisc_glow_event_bindings 15, hbnf_suggestions 20, player_avatars 60. 4.5 s upstream timeout, stale copy served on any error or timeout (response header x-hb-cache: hit, miss, stale, bypass, error). Source of the additions: PROJECT_MEMORY/EDGE_PATCH_db_proxy_20261201.js. Clients using it: home and /glow HTML (rewritten by the edge), mc_v3/site board.js, dash.js, mapx.js, me.js, arcade.js, round/index.html, messages.html, stats/hbprofile.js, stats/hbstats.js, and local-roots /hbnf-season. RULE: new public reads go through /_sb/, never directly to supabase.co. Add the route to __SBC in hbnf-edge to cache it. Not cached on purpose: per-user calls (arcade_me), cart bridge polling and control RPCs (cart_*), hbnf_matrix_feed_v2 (time sensitive).

## If it wedges again
1. Symptom check: curl -H "apikey: <anon>" https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/league_state?select=updated_at&id=eq.1 ; 521/522/504 or timeouts means DB down. Via the proxy the site keeps showing the last cached copy.
2. Supabase MCP get_issues (health) and query_logs with source edge_logs, group by status per 30 minutes, to find the start.
3. Owner presses Restart project: Supabase dashboard, project phcpbvuqibyarpfrftgx, Settings, General, Restart project (the auto-mode classifier blocks Claude from clicking it). Takes about 2 minutes; REST can return 521 briefly after.
4. After recovery check pg_stat_statements and cron.job for new heavy callers; do not add per-viewer direct reads.
5. Egress and log ingestion are on the free plan (grace until 2026-12-09); watch both.

## Rollback of the proxy
Cloudflare Workers, hbnf-edge, Versions: previous content version before the proxy (era 0720db82 and e3aaa052 chain); or remove the route check by re-uploading the prior content.

## 2026-12-02
Wedged from about 01:35 PT (REST 522, SQL connection timeout, status still ACTIVE_HEALTHY). Still down at 03:50 PT. hbnf-edge now serves saved copies first (EDGE_PATCH_stale_first_20261202.js). hbnf_league_names has no saved copy until the database returns.

## 2026-12-02 findings (owner restarted; back 11:45 PT)
- Cause of disk IO drain: memory exhaustion on the free Nano (about 450 MB RAM). Dashboard, Observability, Database, Last 24 hours: memory commitment 1.27 GB marked SEVERE, swap climbing steadily until the wedge. DB is 81 MB; checkpoint writes tiny; healthy-hour cron runs take milliseconds. Which service grows is not visible. "Healthy" status is not reliable.
- NOT permanently fixed. Restart clears it temporarily. No $0 setting proven to fix it.
- Org over quota: Log Query 126%, Log Ingestion 107%; restrictions (HTTP 402) from 2026-12-09 if still over. Do not run log queries (query_logs) unless essential.
- Recommended permanent fix, awaiting owner: move league data and public reads off this Supabase project to Cloudflare free storage.
- Unused data seen, not deleted: hbnf_internal.cart_telemetry 33 MB (11-26 debug), hbnf_temp_package_chunks 12 MB. Not an IO cause by itself.
- Loading: hbnf-edge c36d806a (rollback 62086707) keeps a durable league copy in KV hbnf-snapshots (binding SNAP, refreshed at most every 15 min) and paints the device's saved copy before any network wait.

## 2026-12-02 13:25 PT review: is Dyed & Unattached (also Good Work) the cause? No.
- Each Supabase project has its own server (docs, Compute and Disk); memory and disk IO are not shared. Only usage quotas are organization-wide.
- D&U: up since 2026-08-19 without restart, 32 MB, almost no disk block reads in top queries, memory flat over 24 h (commitment 1.17 GB, same range as HBNF, so that figure alone is not proof of exhaustion; HBNF differs by rising swap/used memory).
- Current cycle share, HBNF vs D&U: egress 1.34 vs 0.10 GB; log ingestion 1.03 vs 0.05 GB; log query 120 vs 21 GB. Previous cycle HBNF egress 7.1 GB (over the 5 GB limit by itself): that is what started the grace period (banner says Egress Exceeded), not the log figures.
- Dashboard shows log limits 100 GB query / 1 GB ingest; docs say 1,000 / 5 GB and enforcement not yet live. Unresolved conflict.

## 2026-12-02 13:26 PT: Cloudflare Workers free limit (100,000 requests/day, account-wide, resets 00:00 UTC) EXCEEDED
- Today at about 13:25 PT: hbnf-cart-remote 58k, hbnf-edge 35k, hbnf 10k, others 5k. Main driver: a Mission Control tab left open in Chrome on the Mac while the cart was powered: /api/watch plus Opal /api/agent every ~3 s each. Sites stayed up (checked 13:27 to 13:35).
- Fix: hbnf-cart-remote cece3b1b (rollback e252ccb0): with a viewer but no command in the last 2 min the agent is held 10 s instead of 2.5 s; commands still go at once. Measured 5 state updates per 60 s (was about 20). Repo mc_v3/remote/worker.js lags the deployed script.
- Migration of Supabase to Cloudflare PAUSED: it would spend the same capped request budget. Only stage done: hbnf-edge e9880b71 (rollback c36d806a) keeps a KV copy of league_state, glow bindings and avatars reads, used only when the database cannot answer (tested in a local harness, live success path unchanged; failure path not exercised live; KV keys appear after first uncached reads).
- Before any new Cloudflare load: check Workers usage by script (GraphQL workersInvocationsAdaptive).

## 2026-12-02 14:20 PT root cause attempt (not identified)
- Dec 2 freeze began 01:38 PT: first failure "job startup timeout" (pg_cron could not start a job). Last checkpoint log 01:34 PT.
- 00:34 to 01:34: checkpoints small (10 to 168 buffers); no out-of-memory, kill or fork errors in postgres_logs. Cron healthy before onset. Dec 1 freeze began about 06:00 PT with no daily job scheduled then.
- Since restart: cron jobs average under 0.1 s, no temp files, no replication slots, memory flat over the last hour. shared_buffers 224MB, work_mem, max_connections identical to healthy D&U.
- So no query, job or write spike is shown as the trigger. Per-process memory is not visible. Free plan dashboard could not show the onset window this pass.
- Proposed next step (not built): record the project metrics endpoint every 5 min off-database to see memory, swap, CPU and IO before the next freeze.

- 2026-12-02: database recorder built (scripts/db_recorder/db_recorder.sh; Mac copy ~/local-roots/work/_mc/db_recorder.sh; output _mc/db_metrics/YYYYMMDD.prom, UTC). Owner pastes the secret key himself; key in ~/.hbnf-private/metrics_key. Starts once he runs it; restart after any Mac reboot. A session search of the Mac for existing keys was blocked by the permission check; do not retry.

- 2026-12-02 14:28 PT: recorder confirmed live. Baseline about 2.7 h after restart: RAM 406 MiB, available 230 MiB, swap used 329 of 1024 MiB, load 0.09. Next: read ~/local-roots/work/_mc/db_metrics (lines starting "@" mark samples; FAIL = server not answering) over the next days and compare swap and available memory.

2026-12-03 16:10 PT | Supabase usage, read from dashboard (cycle 11-20 to 12-20): Log Query 144.5/100 GB, Log Ingestion 1.10/1 GB, Egress 1.53/5 GB, grace ends 12-09. Dashboard text: log ingestion billing starts early 2027; log query enforcement not yet announced; grace was triggered by Egress, now on track under limit (about 3.4 GB). Log overage NOT permanently fixed. Fixed: layout guard and studio regressions no longer open live Supabase WebSockets (page.route does not cover them). Remaining drivers (24 h about 25k log rows): Opal cart polling about 9k, server-side udisc bindings and oneoff_active about 5.5k, realtime websocket upgrades about 3.3k (mostly automated browsers). Proposed, awaiting owner: idle-only backoff for those. RULE: no query_logs for routine checks (it adds to Log Query).

2026-12-03 15:58 PT | DONE LIVE: hbnf-oneoff skips the second per-minute check when no one-off round is active (version f3d6a38f-a5a3-4042-a40a-885cd72594bc, rollback e8dde5a3-f73c-4f00-be90-3a9fbe06087f; analytics: subrequests 2 to 1 per minute, 0 errors; saves about 1,440 log rows/day). PENDING (cart router reachable tonight): bash ~/local-roots/work/cart_router_usage.sh (idle relay 45 to 120 s, agent job poll 30 to 120 s, telemetry flag 120 to 600 s; cartbridge control polling untouched; router backups *.bak_20261203). NOT changed: hbnf main worker cron (small gain, risk to live site before 12-08 round). Expected total about 3,800 of about 25,000 rows/day (15%): will NOT by itself bring log ingestion under 1 GB.

2026-12-03 16:55 PT | DONE LIVE (no code change to hbnf main worker): hbnf cron schedule changed from '* * * * *' to '*/5 * * * *' plus '* 0-7 * * WED' (UTC; every minute only during Tuesday round windows). Rollback: PUT workers/scripts/hbnf/schedules [{cron:'* * * * *'}]. Confirmed 00:45 and 00:50 UTC runs. A round bound on any other day syncs every 5 min: add its day to the cron. hbnf-oneoff idle memo 270 s (version bc4d5459-0172-4f99-a833-2cf0f9a504d8, rollback f3d6a38f), skips only part of idle minutes. FOUND DEAD: Opal cart bridge (desired state unchanged since 11-22, no writer in any worker or DB stats) and telemetry (flag expired 11-26). PENDING router: bash ~/local-roots/work/cart_router_usage.sh retires both, agent idle 300 s, relay idle 120 s (supersedes the 15:58 values). Estimated total cut about half; under 1 GB/month is NOT yet proven; dashboard check scheduled 12-06. RULE: no new polling of Supabase from any device or cron without an idle interval of 120 s or more and a logged row estimate.

2026-12-03 17:05 PT | Owner: live rounds must be LIVE. Supersedes 16:55: hbnf cron now '* 0-7,23 * * *' plus '*/5 8-22 * * *' (UTC; every minute every day 3pm to midnight PT, winter and summer). hbnf-oneoff idle memo reverted (version f3d6a38f; first score within 60 s, 30 s while active). Router script no longer slows hbnf_relay (matrix scores stay 45 s idle, 15 s active). Estimated total cut now under half (about 45 percent). Do not trade live-round freshness for quota.

2026-12-03 17:20 PT | DONE LIVE: one-off scoring starts from 'Start on cart' by database trigger; no idle polling (see ONEOFF_WAKE_20261203.md). hbnf main worker NOT changed (latest uploaded version is the regressed one; unsafe). Glow schedule unchanged since 17:05.

## 2026-12-04 correction (see DISK_IO_20261204.md)
- The cached read proxy (2026-12-01) is resilience, not the permanent fix. The disk IO is memory swapping on the 406 MB Nano: 7 to 10 MB/s on the system disk vs the 5 MB/s baseline; Postgres reads from disk are negligible.
- Stalls happen when the daily Disk IO budget is empty (dashboard: Settings, Infrastructure, DISK IO BALANCE). 12-03 recovered without a restart.
- Measure with: python3 scripts/db_recorder/analyze.py ~/local-roots/work/_mc/db_metrics <start UTC> <end UTC>. Under 5 MB/s read+write sustained means the budget refills.
