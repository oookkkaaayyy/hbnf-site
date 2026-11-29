# Good Work migration HBNF -> D&U (2026-11-28)

Canonical record for this migration. Mirror lines for LEDGER, DECISIONS, SESSION_LOG and INVENTORY are below (the large files are not rewritten from this tool; fold these in at the next normal edit).

## LEDGER
2026-11-28 19:50 PT | Good Work | LIVE on D&U (wtymjxscneufjlkkywyg). ChatGPT released Site v53 (v52 blank page fixed: static build lacked the D&U config); real sign-in link opened Rebecca's dashboard with 11 matches; 27 checks passed. Claude verified in Chrome: goodworkgreatjob.com renders the dashboard, every Supabase call goes to D&U and returns 200. D&U sign-in recorded 2026-11-29 03:22 UTC.
Backend DONE: job_search schema and 12 job_search functions (anon and public execute revoked); 55 public.good_work_* functions (anon revoked); digest contracts; data copied (28 jobs, 24 scores, 4 profiles, 4 members, 1 feedback, Becca enrollment); users Jenny and Marian copied, Andrew mapped to existing D&U user df4c793f; 5 auth.users triggers (D&U-safe allowlist); Edge Functions good-work-daily-digest (verify_jwt false, cron-secret header) and job-search-ingest-public (verify_jwt true); pg_cron job 14 every 5 min via pg_net (8000 ms); Edge secrets entered by owner; Data API exposes job_search; 5 Auth redirect URLs; custom SMTP via Resend (updates@mail.goodworkgreatjob.com); magic-link template uses ConfirmationURL.
HBNF side: cron job 15 (old digest) DISABLED, not deleted (rollback: select cron.alter_job(15, active:=true)).
PENDING: delete HBNF job 15, HBNF good_work_* functions and job_search schema after owner confirmation (keep rollback until then); delete old Resend digest keys (ChatGPT cannot without touching HBNF; owner or Claude with confirmation); first scheduled digest send not yet observed (dispatches table 0 rows).

## DECISIONS
2026-11-28 | Good Work moves to D&U with async email and search (Edge Function plus pg_cron/pg_net), no blocking HTTP inside the database, no Supabase Pro | Andrew delegated, Claude decided
2026-11-28 | save_discovered_job_for_profile no longer calls VeritaHire synchronously (no http extension on D&U); openness checks belong to the Edge Function or front end | Claude
2026-11-28 | Andrew's Good Work profile maps to existing D&U auth user df4c793f (same email) | Claude
2026-11-28 | HBNF job 15 disabled at cutover to prevent duplicate digest emails | Claude

## INVENTORY
D&U Edge Functions: good-work-daily-digest (v1), job-search-ingest-public (v1). D&U cron: job 14 good-work-daily-digest (*/5). D&U vault: good_work_digest_cron_secret. Resend: sender domain mail.goodworkgreatjob.com, SMTP key entered in Supabase Auth by owner. Site: goodworkgreatjob.com Site v53 (ChatGPT project), config VITE_SUPABASE_CONFIG points at D&U.

## SESSION_LOG
2026-11-28 | Claude | Good Work migrated to D&U and verified live; HBNF job 15 disabled; Opal poll backoff and usage audit (see USAGE_AUDIT_20261128.md). Next: observe first digest, owner confirm HBNF cleanup, measure request rate after 24 h.
