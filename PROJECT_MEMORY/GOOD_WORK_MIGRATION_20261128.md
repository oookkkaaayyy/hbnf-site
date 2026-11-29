# Good Work migration HBNF -> D&U (2026-11-28)

Canonical record for this migration. Mirror lines for LEDGER, DECISIONS, SESSION_LOG and INVENTORY are below (the large files are not rewritten from this tool; fold these in at the next normal edit).

## LEDGER
2026-11-28 | Good Work backend live on D&U (wtymjxscneufjlkkywyg), NOT yet cut over (front end still ChatGPT build pending). DONE: job_search schema and 12 job_search functions (anon and public execute revoked, 0 anon); 55 public.good_work_* functions (anon revoked); digest contracts (candidates, claim, counts, store payload, payload_json column, service_role grants); data copied (28 jobs, 24 scores, 4 profiles, 4 members, 1 feedback, Becca enrollment expiring 2026-11-29 04:46 UTC); users Jenny and Marian copied, Andrew mapped to existing D&U user df4c793f; 5 auth.users triggers (D&U-safe allowlist variant never blocks non-Good-Work users); Edge Functions good-work-daily-digest (verify_jwt false, cron-secret header) and job-search-ingest-public (verify_jwt true, CORS for goodworkgreatjob.com origins) deployed; pg_cron job 14 every 5 min via pg_net, 8000 ms timeout; Edge secrets RESEND_API_KEY, RESEND_FROM_EMAIL, GOOD_WORK_DAILY_DIGEST_CRON_SECRET entered by owner; Data API exposes job_search; Auth redirect URLs (5), custom SMTP via Resend (sender updates@mail.goodworkgreatjob.com), magic-link template uses ConfirmationURL.
PENDING: ChatGPT front end build against D&U URL and publishable key; live sign-in email test; re-diff HBNF function definitions at cutover; remove HBNF Good Work cron job 15 and functions only after verified cutover and owner confirmation (keep rollback); egress and log-ingestion reduction before 2026-12-09.

## DECISIONS
2026-11-28 | Good Work moves to D&U with async email and search (Edge Function plus pg_cron/pg_net), no blocking HTTP inside the database, no Supabase Pro | Andrew delegated, Claude decided
2026-11-28 | save_discovered_job_for_profile no longer calls VeritaHire synchronously (no http extension on D&U); openness checks belong to the Edge Function or front end | Claude
2026-11-28 | D&U handle for Andrew's Good Work profile is existing auth user df4c793f (same email as HBNF user) | Claude

## INVENTORY
D&U Edge Functions added: good-work-daily-digest (v1), job-search-ingest-public (v1). D&U cron: job 14 good-work-daily-digest (*/5). D&U vault: good_work_digest_cron_secret. Resend: sender domain mail.goodworkgreatjob.com, SMTP key entered in Supabase Auth by owner; old digest keys to be deleted by ChatGPT.

## SESSION_LOG
2026-11-28 | Claude | Good Work migration to D&U: backend, data, auth, Edge Functions, cron, SMTP built and verified by query; security grants tightened (job_search functions revoked from anon). Next: ChatGPT front-end build, live sign-in test, cutover and HBNF cleanup.

## Notes for ChatGPT
- Config: VITE_SUPABASE_CONFIG = {"url":"https://wtymjxscneufjlkkywyg.supabase.co","publishableKey":"sb_publishable_rimiZU1rSfq1nCEOUBw3ew_1j_GuZUx"}
- Becca enrollment expires 2026-11-29 04:46 UTC; re-issue if needed.
- Delete the old Resend digest keys.
