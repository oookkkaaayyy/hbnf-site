# Good Work migration HBNF -> D&U (2026-11-28)

Done on D&U (wtymjxscneufjlkkywyg):
- job_search schema, 14 job_search functions, all 55 public.good_work_* functions (anon revoked, authenticated granted except trigger/digest ones).
- Digest contracts: candidates, claim, counts, store payload; payload_json column; service_role grants.
- Data copied: 28 jobs, 24 scores, 4 profiles, 4 members, feedback, enrollment; users Jenny and Marian copied with identities; Andrew mapped to existing D&U user df4c793f (same email).
- 5 auth.users triggers installed; allowlist variant passes through non-Good-Work users (never blocks D&U users).
- save_discovered_job_for_profile ported WITHOUT the blocking VeritaHire http_get status check (no http extension on D&U); ChatGPT/Edge Function should verify openness instead.
- Edge Function good-work-daily-digest deployed (verify_jwt false), version 1.
- Vault secret good_work_digest_cron_secret created on D&U.

Pending: Edge secrets RESEND_API_KEY, RESEND_FROM_EMAIL, GOOD_WORK_DAILY_DIGEST_CRON_SECRET (owner enters); expose job_search in D&U API settings; Auth settings (site URL, redirects, SMTP, magic-link template); D&U cron (5 min, pg_net, 8000 ms); port job-search-ingest-public; ChatGPT build with D&U URL and publishable key; HBNF cleanup only after verified cutover.
