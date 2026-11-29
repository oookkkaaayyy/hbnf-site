# Supabase usage audit (2026-11-28 PT evening)

Org xmehsvjpfifrybhomipp, current cycle: Egress 0.637/5 GB (13%), Cached egress <1%, Log ingestion 0.949/1 GB (95%), Log query 73/100 GB. Dec 9 restriction applies if the org stays over quota; log ingestion is the one at risk.

HBNF project (phcpbvuqibyarpfrftgx), last 24 h: edge_logs 33,098 rows (API gateway), postgres_logs 2,501, postgrest 1,203, function_edge 771. Idle baseline about 740 requests/hour.
Top sources by request count per 24 h:
- Opal bridge (curl/7.63.0): hbnf_cart_bridge_rev_v1 5,450; hbnf_matrix_feed_v2 4,686; hbnf_cart_job_poll_v1 4,305; hbnf_cart_bridge_report_v1 2,657; hbnf_cart_telemetry_v1 1,351 (about 18,400 total, roughly 55 percent of all log volume).
- Browsers (iPhone, Mac Chrome, iPad mini iOS 12): hbnf_oneoff_status 2,878 plus 1,249 OPTIONS; hbnf_matrix_feed_v2 about 1,800.
- Server side (Cloudflare worker cron): hbnf_oneoff_active 2,214; hbnf_udisc_glow_event_bindings GET 2,973; hbnf_oneoff_ingest 486.
D&U project (wtymjxscneufjlkkywyg): about 2,300 log rows per 24 h, healthy; digest cron returns 200.

Actions 2026-11-28:
- HBNF cron job 15 (good_work_send_daily_digests) moved from */30 to 17,47 so it no longer starts at the same second as jobs 1, 8, 9, 11 (cron "job startup timeout" failures were about 2 to 5 percent). Rollback: select cron.alter_job(15, schedule:='*/30 * * * *'). Job 15 is deleted after Good Work cutover.
- 24 h earlier avg run times were 24 to 166 s (DB hang aftermath); now 0.3 to 3 s.

Not done: lowering Opal bridge poll intervals (needs ssh to the Opal bridge script; the sandbox classifier denied use of the Opal ssh key this session) and browser/worker poll intervals (oneoff_status, oneoff_active, udisc bindings). Owner approval or a Mac-side session is needed. Target: cut idle polling by half, which keeps log ingestion under 1 GB per cycle.
