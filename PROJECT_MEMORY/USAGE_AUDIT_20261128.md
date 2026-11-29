# Supabase usage audit (2026-11-28 PT evening)

Org xmehsvjpfifrybhomipp, current cycle: Egress 0.637/5 GB (13%), Cached egress <1%, Log ingestion 0.949/1 GB (95%), Log query 73/100 GB. Dec 9 restriction applies if the org stays over quota; log ingestion is the one at risk.

HBNF project (phcpbvuqibyarpfrftgx), last 24 h before changes: edge_logs 33,098 rows (API gateway), postgres_logs 2,501, postgrest 1,203, function_edge 771. Idle baseline about 740 requests/hour.
Top sources by request count per 24 h:
- Opal (curl/7.63.0): hbnf_cart_bridge_rev_v1 5,450; hbnf_matrix_feed_v2 4,686; hbnf_cart_job_poll_v1 4,305; hbnf_cart_bridge_report_v1 2,657; hbnf_cart_telemetry_v1 1,351 (about 18,400, roughly 55 percent).
- Browsers (iPhone, Mac Chrome, iPad mini iOS 12): hbnf_oneoff_status 2,878 plus 1,249 OPTIONS; hbnf_matrix_feed_v2 about 1,800.
- Server side (Cloudflare worker cron): hbnf_oneoff_active 2,214; hbnf_udisc_glow_event_bindings GET 2,973; hbnf_oneoff_ingest 486.
D&U project (wtymjxscneufjlkkywyg): about 2,300 log rows per 24 h, healthy.

## Changes 2026-11-28 (owner approved Opal SSH, 19:41 PT)
Opal 192.168.77.1 scripts, backups beside each as `<name>.bak_20261128`, patched copies on the Mac in ~/local-roots/work/opal_patch/usage_20261128/. Rule applied: no added latency for cart control from the site; only idle backoff.
- hbnf_relay.sh (Matrix score feed): sleep 15 only while the feed says active, else 45. Matrix score display can start up to 45 s after a round goes live.
- hbnf_agent.lua (Mac agent job poll): idle sleep 15 to 30 (active stays 2 s).
- hbnf_telemetry.lua: flag check while disabled 60 to 120 s.
- hbnf_cartbridge.lua: status report every 90 s instead of 30 s, and immediately when the applied revision changes. Revision poll left at 10 s so site control stays fast.
Expected saving about 8,000 of 33,000 requests per day (about 24 percent). Services restarted and verified running; all calls returned 200 afterwards. Rollback: on the Opal `cp /root/<name>.bak_20261128 /root/<name>` then `/etc/init.d/hbnf-<cartbridge|agent|telemetry|relay> restart`.
- HBNF cron job 15 (old Good Work digest): moved to 17,47 then DISABLED (active=false) after Good Work went live on D&U, to prevent duplicate emails. Rollback: select cron.alter_job(15, active:=true). Deletion of job 15 and HBNF Good Work functions awaits owner confirmation.

## Not done
Browser and worker polling (oneoff_status, oneoff_active, udisc bindings) not changed; live worker is in use for the Dec 1 round. Measure the new request rate after 24 h (target under 25,000 per day) and decide whether more is needed.
