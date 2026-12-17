-- Live Glow payout projection, read-only, additive. No new table, no write path, no secrets.
-- Reuses the exact pool/tie math already live and owner-confirmed in hbnf_matrix_feed_v2
-- (pool := paid players * 7; tiebreak via wk.tiebreakerWinner) and the existing running
-- ace-pot ledger (hbnf_ace_pots_v1), so this never diverges from either. Entry fee ($10)
-- and the $7/$3 split are owner-confirmed (DECISIONS_ARCHIVE_20261203.md 2026-11-11); this
-- function surfaces that live/pre-final instead of requiring a calculator, per the
-- unified-operations handoff. Drop this function to revert; nothing else depends on it yet.

create or replace function public.hbnf_glow_payout_v1(p_date text default null)
returns jsonb
language plpgsql
stable
set search_path to 'public', 'pg_catalog'
as $function$
declare
  d text := coalesce(p_date, to_char(now() at time zone 'America/Los_Angeles', 'YYYY-MM-DD'));
  root jsonb; wk jsonb; paid int; pool int; best int; tbw text; wins int; leaders jsonb;
  locked boolean; entry_fee numeric; ace_cur int; cnt int;
begin
  select state_json into root from public.league_state where id=1;
  if root is null then return jsonb_build_object('active', false); end if;
  wk := root #> array['glow','weeks', d];
  if wk is null or jsonb_typeof(wk->'players') <> 'array' then
    return jsonb_build_object('active', false);
  end if;

  select coalesce(sum(partners), 0), count(*) filter (where n > 0)
    into paid, cnt
    from public.hbnf_glow_teams_v1(wk) where nm <> '';
  if cnt = 0 then return jsonb_build_object('active', true, 'started', false); end if;

  entry_fee := nullif(wk->>'entryFee','')::numeric;
  pool := paid * 7;
  locked := coalesce((select bool_and(n >= 18) filter (where n > 0) from public.hbnf_glow_teams_v1(wk) where nm <> ''), false)
            or coalesce((wk->>'scoresLocked')::boolean, false);

  select min(tp) into best from public.hbnf_glow_teams_v1(wk) where nm <> '' and n > 0;
  tbw := coalesce(wk->>'tiebreakerWinner','');
  select count(*) into wins from public.hbnf_glow_teams_v1(wk)
    where nm <> '' and n > 0 and tp = best
      and (tbw = '' or pid = tbw or not exists(
        select 1 from public.hbnf_glow_teams_v1(wk) x where x.pid = tbw and x.tp = best));
  select coalesce(jsonb_agg(nm order by o), '[]'::jsonb) into leaders
    from public.hbnf_glow_teams_v1(wk)
    where nm <> '' and n > 0 and tp = best
      and (tbw = '' or pid = tbw or not exists(
        select 1 from public.hbnf_glow_teams_v1(wk) x where x.pid = tbw and x.tp = best));

  select (public.hbnf_ace_pots_v1()->>'ace')::int into ace_cur;

  return jsonb_build_object(
    'active', true, 'started', true,
    'date', d, 'entryFee', entry_fee, 'players', paid,
    'pool', pool, 'perWinner', round(pool::numeric / greatest(wins,1))::int,
    'leaders', leaders, 'locked', locked, 'acePot', coalesce(ace_cur,0)
  );
end
$function$;

grant execute on function public.hbnf_glow_payout_v1(text) to anon, authenticated, service_role;
