-- Checks for round_tags_live_20261217.sql, run right after it in the same migration.
-- Everything this writes (a test week under a date that can never collide with a real
-- event, one test tag_authority revision bump) runs inside a subtransaction that is
-- always rolled back via the raise/catch pattern below, same as the glow-live-slots
-- SQL checks.
create or replace function pg_temp.rtl_check() returns void language plpgsql as $t$
declare
  d date := '2999-12-31'; before_json jsonb; before_upd timestamptz; r jsonb; eid uuid := gen_random_uuid();
  rev0 bigint; rev1 bigint; current_tag int;
begin
  if not current_setting('plpgsql.check_asserts')::boolean then raise exception 'plpgsql.check_asserts is off'; end if;
  select state_json, updated_at into before_json, before_upd from league_state where id = 1;

  -- missing week: inactive
  r := hbnf_round_tag_status_v1('2999-12-30'::date, 'glow');
  assert (r->>'active')::boolean = false, 'missing week is inactive';

  -- a real-shaped week with two teams / four players, none tagged yet
  update league_state set
    state_json = jsonb_set(before_json, array['glow','weeks', d::text],
      '{"players":[{"id":"T1","name":"Testalpha / Testbeta"},{"id":"T2","name":"Testgamma / Testdelta"},{"id":"T3","name":"Testremoved","removed":true}]}'::jsonb),
    updated_at = now()
    where id = 1;

  r := hbnf_round_tag_status_v1(d, 'glow');
  assert (r->>'active')::boolean = true, 'real week is active';
  assert jsonb_array_length(r->'rows') = 4, 'four resolved players';
  assert (select bool_and(row->>'status'='unknown' and row->>'tag_number' is null) from jsonb_array_elements(r->'rows') row), 'no entries yet: all unknown';

  select revision into rev0 from hbnf_tag_authority_state where id = 1;

  -- mark one player untagged; must not touch their official current tag
  select tag_number into current_tag from hbnf_current_tag_entries where player_key = 'testalpha';
  r := hbnf_mark_round_untagged_v1(d, 'glow', 'Testalpha', eid);
  assert r->>'status' = 'saved', 'untagged write saved';
  assert (r->'entry'->>'status') = 'untagged', 'entry status is untagged';
  assert (r->'entry'->'tag_number') = 'null'::jsonb, 'entry tag_number cleared';
  assert not exists(select 1 from hbnf_current_tag_entries where player_key='testalpha' and tag_number is distinct from current_tag), 'official current tag untouched';

  select revision into rev1 from hbnf_tag_authority_state where id = 1;
  assert rev1 = rev0 + 1, 'authority revision bumped once';

  r := hbnf_round_tag_status_v1(d, 'glow');
  assert (
    select row->>'status' from jsonb_array_elements(r->'rows') row where row->>'player' = 'Testalpha'
  ) = 'untagged', 'status read-back shows untagged';

  -- idempotent retry with the same client_edit_id: no second revision bump
  r := hbnf_mark_round_untagged_v1(d, 'glow', 'Testalpha', eid);
  assert r->>'status' = 'saved' and (r->>'idempotent')::boolean = true, 'retry with same edit id is idempotent';
  assert (select revision from hbnf_tag_authority_state where id = 1) = rev1, 'idempotent retry does not bump revision again';

  -- invalid input fails closed
  begin
    perform hbnf_mark_round_untagged_v1(d, 'glow', '', gen_random_uuid());
    assert false, 'empty player name must raise';
  exception when others then null;
  end;
  begin
    perform hbnf_mark_round_untagged_v1(d, 'bogus', 'Testalpha', gen_random_uuid());
    assert false, 'invalid event_type must raise';
  exception when others then null;
  end;

  -- anon (the browser key) can call both and only these; neither grants raw table access
  assert has_function_privilege('anon', 'public.hbnf_round_tag_status_v1(date,text)', 'execute'), 'anon grant: status';
  assert has_function_privilege('anon', 'public.hbnf_mark_round_untagged_v1(date,text,text,uuid)', 'execute'), 'anon grant: mark untagged';
  -- hbnf_round_tag_entries already carries pre-existing open anon RLS policies
  -- (public read/insert/update/delete), from before this change, for the legacy
  -- admin SPA. Not introduced or widened here; not re-asserted.

  -- restore exactly what was there before any of the above, belt-and-suspenders alongside the rollback
  update league_state set state_json = before_json, updated_at = before_upd where id = 1;
end
$t$;
do $w$
begin
  begin
    perform pg_temp.rtl_check();
    raise exception using errcode = 'RTLOK', message = 'round tags live checks passed';
  exception when sqlstate 'RTLOK' then
    raise notice 'ROUND TAGS LIVE SQL CHECKS PASSED (all rows rolled back)';
  end;
end
$w$;
drop function pg_temp.rtl_check();
