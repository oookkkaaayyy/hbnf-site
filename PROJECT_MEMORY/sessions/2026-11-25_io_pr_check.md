# 2026-11-25 Supabase IO re-measure and PR check

- Dashboard IO charts did not load; measured via pg_stat_user_tables instead.
- Top writers since stats reset: subscription 4952, cart_device_observed 2100, cron job_run_details 1730. All low; no write-heavy cause found.
- Cron: matrix-live-cycle every 2 min (jobid 1), glow-autoclose */5, consistency-check and ace-parity-check */30, others daily/hourly. No changes made.
- Open PRs in hbnf-site: 244 (glow refresh), 233 (draft), 197 (draft). No stale Local Roots PRs open here; nothing closed. Other agents' PRs left alone.
- Pending, not started: glow buy-tag caller readiness check, unsent-draft queue deploy check (hbnf-edge only), Matrix daytime audio tuning, course layout data and Safari repository (coordinate via PRs).
