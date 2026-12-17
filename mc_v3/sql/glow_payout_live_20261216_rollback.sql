-- Rollback for glow_payout_live_20261216.sql: drops the additive, read-only payout
-- projection function. Safe at any time; nothing else in the schema depends on it.
drop function if exists public.hbnf_glow_payout_v1(text);
