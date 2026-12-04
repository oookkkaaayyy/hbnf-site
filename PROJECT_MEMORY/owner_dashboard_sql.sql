-- Owner dashboard, applied 2026-12-03. Secret values are not stored here.
-- D&U project (migration owner_dashboard): tables public.owner_dash_cache(id int primary key, payload jsonb, built_at timestamptz)
-- and public.owner_dash_notes(key text primary key, value jsonb), RLS on, revoked from anon/authenticated; vault secret owner_dash_hbnf_key.
-- owner_dash_key() and owner_dash_local(): security definer, search_path '', execute granted to service_role only.
create or replace function public.owner_dash_hbnf_key() returns text language sql security definer set search_path to '' as $$ select decrypted_secret from vault.decrypted_secrets where name='owner_dash_hbnf_key' $$;
-- Full current bodies: select pg_get_functiondef(oid) from pg_proc where proname in ('owner_dash_local','hbnf_owner_dash_v1');
-- HBNF project (migration hbnf_owner_dashboard_stats): public.hbnf_owner_dash_v1(p_key text), security definer, granted to anon,
-- raises forbidden unless sha256(p_key) matches the stored hash of the D&U vault key.
