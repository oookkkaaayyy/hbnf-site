# One-off rounds: started by trigger, no idle polling (2026-12-03)
Worker hbnf-oneoff version f0c44554-15a6-4e26-b951-8deb6cecaca1 (previous f3d6a38f-a5a3-4042-a40a-885cd72594bc). KV hbnf-oneoff-state (1bfa173364ad4a25bcf557bdd7cbaf94, binding STATE).
Supabase migration oneoff_wake_on_start: trigger hbnf_oneoff_wake (after insert, status active) posts to https://hbnf-oneoff.azworker.workers.dev/wake.
Cron every minute reads the KV flag only; checks Supabase when set, plus a backup check at minute 0 and 30. 30 s updates while active.
Tested: /wake returns 200 idle; trigger enqueues one request (rolled back test); idle minutes make 0 Supabase requests. NOT tested: a real UDisc round end to end.
Rollback: deploy f3d6a38f; drop trigger hbnf_oneoff_wake on public.hbnf_oneoff_rounds.

# HAZARD: main worker hbnf
Latest uploaded version bdcc46b1 (the regressed 11-20 wrangler upload, missing vars) differs from deployed 1fedce2a. Never PUT content, PATCH settings or upload a version on hbnf: any of these builds on bdcc46b1. Cron schedule changes are safe.
