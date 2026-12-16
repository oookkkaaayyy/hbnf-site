-- Checks for glow_live_slots_20261216.sql, run right after it in the same migration.
-- Everything this writes (a test week under a date key that can never collide with
-- a real event, and league_state.updated_at) runs inside a subtransaction that is
-- always rolled back via the raise/catch pattern below, same as the Quick Round
-- SQL checks. Nothing here is applied.
create or replace function pg_temp.gls_check() returns void language plpgsql as $t$
declare
  d text := 'TEST-20991231'; before_json jsonb; before_upd timestamptz; r jsonb; teams jsonb;
begin
  if not current_setting('plpgsql.check_asserts')::boolean then raise exception 'plpgsql.check_asserts is off'; end if;
  select state_json, updated_at into before_json, before_upd from league_state where id = 1;

  -- The staleness gate itself (`upd < now() - interval '60 minutes'`) is the identical
  -- expression already live and proven in hbnf_matrix_feed_v2 against this same column.
  -- It cannot be exercised here by backdating updated_at: zzz_hbnf_enforce_league_state_revision
  -- forces new.updated_at to clock_timestamp() (or later) on every UPDATE OF state_json,
  -- which is itself the server-side guarantee this function's freshness check relies on
  -- (a client, or this test, cannot fake a fresh write as stale or a stale one as fresh).

  -- fresh data, no week for this date: inactive
  r := hbnf_glow_live_slots_v1('TEST-NO-SUCH-DATE-20991230');
  assert (r->>'active')::boolean = false, 'missing week is inactive';

  -- fresh data, a real-shaped week: active, n derived from scorecardText.holePars, one slot
  -- array per team, values sanitized to int-or-null regardless of how they were stored,
  -- a removed team dropped, an unnamed team dropped, and team name sanitized the same
  -- way hbnf_glow_teams_v1 does (so client-side name matching keeps working unchanged).
  update league_state set
    state_json = jsonb_set(before_json, array['glow','weeks',d], (
      '{"scorecardText":{"holePars":[3,3,3,3,3]},"players":['
      || '{"id":"T1","name":"  Andy  /  Quin\u00ae  ","scores":["3",2,"",null,"7x"]},'
      || '{"id":"T2","name":"Ben / Cole","scores":[1,"","2",3,"4"]},'
      || '{"id":"T3","name":"Removed Team","scores":["3","3","3","3","3"],"removed":true},'
      || '{"id":"T4","name":"   ","scores":["3","3","3","3","3"]}'
      || ']}')::jsonb),
    updated_at = now()
    where id = 1;
  r := hbnf_glow_live_slots_v1(d);
  assert (r->>'active')::boolean = true, 'fresh real-shaped week is active';
  assert (r->>'n')::int = 5, 'n from scorecardText.holePars';
  teams := r->'teams';
  assert jsonb_array_length(teams) = 2, 'removed and unnamed teams dropped';
  assert teams->0->>'pid' = 'T1' and teams->0->>'nm' = 'Andy/Quin', 'T1 name sanitized same as hbnf_glow_teams_v1';
  assert teams->0->'scores' = '[3,2,null,null,null]'::jsonb, 'T1 slots: numeric kept, blank/null/out-of-range all null, never padded with a guess';
  assert teams->1->'scores' = '[1,null,2,3,4]'::jsonb, 'T2 slots: a real shotgun-style gap stays a gap at its own index, not shifted';

  -- a non-array scores field never errors, it is treated as every slot empty
  -- (keeps scorecardText from the prior write so n stays 5 here; the no-layout-yet
  -- fallback to 18 is its own, separate check below)
  update league_state set
    state_json = jsonb_set(before_json, array['glow','weeks',d], '{"scorecardText":{"holePars":[3,3,3,3,3]},"players":[{"id":"T5","name":"No Scores Yet","scores":{}}]}'::jsonb),
    updated_at = now()
    where id = 1;
  r := hbnf_glow_live_slots_v1(d);
  assert r->'teams'->0->'scores' = '[null,null,null,null,null]'::jsonb, 'non-array scores is every slot empty, not an error';

  -- n falls back to 18 when the layout has not been recorded yet
  update league_state set
    state_json = jsonb_set(before_json, array['glow','weeks',d], '{"players":[{"id":"T1","name":"A / B","scores":["3"]}]}'::jsonb),
    updated_at = now()
    where id = 1;
  r := hbnf_glow_live_slots_v1(d);
  assert (r->>'n')::int = 18, 'n defaults to 18 with no recorded holePars';
  assert jsonb_array_length(r->'teams'->0->'scores') = 18, 'slot array padded to the 18-hole default length';

  -- anon (the browser key) can call this and only this; it cannot read league_state directly
  assert has_function_privilege('anon', 'public.hbnf_glow_live_slots_v1(text)', 'execute'), 'anon grant';
  assert not exists (select 1 from pg_policies where tablename = 'league_state' and cmd = 'SELECT' and 'anon' = any(roles)), 'no anon read policy on league_state';

  -- restore exactly what was there before any of the above, belt-and-suspenders alongside the rollback
  update league_state set state_json = before_json, updated_at = before_upd where id = 1;
end
$t$;
do $w$
begin
  begin
    perform pg_temp.gls_check();
    raise exception using errcode = 'GLSOK', message = 'glow live slots checks passed';
  exception when sqlstate 'GLSOK' then
    raise notice 'GLOW LIVE SLOTS SQL CHECKS PASSED (all rows rolled back)';
  end;
end
$w$;
drop function pg_temp.gls_check();
