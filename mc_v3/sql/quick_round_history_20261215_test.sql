-- Checks for quick_round_history_20261215.sql, run right after it in the same migration.
-- Everything the checks change (test rounds, a test location, saved rounds moved back in time) runs inside a
-- subtransaction that is always rolled back. A failed check aborts the whole migration, so nothing is applied.
-- Time is moved by setting last_activity_at, so the 60-minute rule is tested without waiting.
create or replace function pg_temp.qr_check() returns void language plpgsql as $t$
declare
  k1 text := 'qrtestkey-aaaaaaaaaaaaaaaaaaaa'; k2 text := 'qrtestkey-bbbbbbbbbbbbbbbbbbbb';
  h jsonb := '[{"hole_n":1,"par":3,"feet":120,"tee":{"id":"pad:main-1","lat":33.70001,"lon":-117.90001,"label":"Pad 1"},"bsk":{"id":"bsk:1","lat":33.70031,"lon":-117.90001,"label":"Basket 1"}},
               {"hole_n":7,"par":4,"feet":null,"tee":{"id":"pad:parking-lot","lat":33.70101,"lon":-117.90101,"label":"Parking Lot"},"bsk":{"id":"bsk:7","lat":33.70161,"lon":-117.90101,"label":"Basket 7"}}]';
  a text; b text; l text; loc uuid; f jsonb; x jsonb; r record; ok boolean; n int; t0 timestamptz;
begin
  if not current_setting('plpgsql.check_asserts')::boolean then raise exception 'plpgsql.check_asserts is off'; end if;
  -- saved rounds are set two hours back so they cannot outrank the test rounds; this is undone with everything else below
  update hbnf_quick_rounds set last_activity_at = least(last_activity_at, now() - interval '2 hours');
  -- a new round with a device key is live, in the feed and in the layout
  a := hbnf_quick_round_upsert(null, '["qrtA1","qrtA2"]', h, '{"0":{"qrtA1":3}}', 'live', true, k1, 0);
  select * into r from hbnf_quick_rounds where id = a;
  assert r.status = 'live' and r.edit_key_hash = encode(extensions.digest(k1,'sha256'),'hex') and r.stats_excluded, 'create';
  f := hbnf_quick_round_feed(); assert f::text like '%qrtA1%', 'feed shows A';
  assert hbnf_quick_round_layout(null)->>'id' = a and hbnf_quick_round_layout(a)->>'id' = a, 'layout A';
  assert jsonb_array_length(hbnf_quick_round_layout(a)->'holes') = 2, 'layout keeps both holes and Parking Lot';

  -- a wrong or missing key cannot change or delete it
  begin perform hbnf_quick_round_upsert(a, '["x"]', h, '{}', 'live', true, k2, 0); raise exception 'no-forbid-1';
  exception when insufficient_privilege then null; end;
  begin perform hbnf_quick_round_upsert(a, '["x"]', h, '{}', 'live'); raise exception 'no-forbid-2';
  exception when insufficient_privilege then null; end;
  begin perform hbnf_quick_round_delete(a, k2); raise exception 'no-forbid-3';
  exception when insufficient_privilege then null; end;
  begin perform hbnf_quick_round_delete(a, null); raise exception 'no-forbid-4';
  exception when insufficient_privilege then null; end;

  -- a newer round takes the feed, while the map asked by id still follows A
  b := hbnf_quick_round_upsert(null, '["qrtB1"]', h, '{"0":{"qrtB1":2},"1":{"qrtB1":5}}', 'live', true, k2, 1);
  update hbnf_quick_rounds set last_activity_at = now() - interval '10 minutes' where id = a;
  assert hbnf_quick_round_feed()::text like '%qrtB1%', 'feed newest B';
  assert hbnf_quick_round_layout(null)->>'id' = b and hbnf_quick_round_layout(a)->>'id' = a, 'layout by id';
  assert (hbnf_quick_round_layout(b)->>'cur')::int = 1, 'layout cur';

  -- the 60-minute rule: 59 minutes is still live, 61 is not
  update hbnf_quick_rounds set last_activity_at = now() - interval '70 minutes' where id = a;
  update hbnf_quick_rounds set last_activity_at = now() - interval '59 minutes' where id = b;
  assert hbnf_quick_round_feed()::text like '%qrtB1%', 'B live at 59';
  update hbnf_quick_rounds set last_activity_at = now() - interval '61 minutes' where id = b;
  assert coalesce(hbnf_quick_round_feed()::text, '') not like '%qrtB1%' and hbnf_quick_round_layout(null) is null, 'B gone at 61';
  update hbnf_quick_rounds set last_activity_at = now() - interval '10 minutes' where id = a;
  f := hbnf_quick_round_feed();
  assert f::text like '%qrtA1%' and f::text not like '%qrtB1%', 'B gone at 61, A shows';
  assert hbnf_quick_round_layout(null)->>'id' = a, 'layout skips stale B';

  -- a sync with no user action does not revive or extend it, it marks it expired and keeps everything
  select last_activity_at into t0 from hbnf_quick_rounds where id = b;
  perform hbnf_quick_round_upsert(b, '["qrtB1"]', h, '{"0":{"qrtB1":2},"1":{"qrtB1":5}}', 'live', false, k2, 1);
  select * into r from hbnf_quick_rounds where id = b;
  assert r.status = 'expired' and r.last_activity_at = t0, 'no revive';
  assert r.scores = '{"0":{"qrtB1":2},"1":{"qrtB1":5}}'::jsonb and r.holes->1->'tee'->>'label' = 'Parking Lot' and r.cur = 1, 'B kept whole';
  -- and on a fresh live round it does not reset the timer
  update hbnf_quick_rounds set last_activity_at = now() - interval '30 minutes' where id = a;
  select last_activity_at into t0 from hbnf_quick_rounds where id = a;
  perform hbnf_quick_round_upsert(a, '["qrtA1","qrtA2"]', h, '{"0":{"qrtA1":3}}', 'live', false, k1, 0);
  select * into r from hbnf_quick_rounds where id = a;
  assert r.status = 'live' and r.last_activity_at = t0, 'sync keeps timer';

  -- every round left alone for an hour drops out, with no job running
  update hbnf_quick_rounds set last_activity_at = now() - interval '61 minutes' where id = a;
  assert coalesce(hbnf_quick_round_feed()::text, '') not like '%qrtA1%', 'A gone';
  select count(*) into n from hbnf_quick_rounds where id = a and status = 'live';
  assert n = 1, 'reads do not write';

  -- history: newest first, marks A expired, returns everything needed to edit and resume
  x := hbnf_quick_round_history(60);
  select * into r from hbnf_quick_rounds where id = a; assert r.status = 'expired', 'history persists expiry';
  select e into f from jsonb_array_elements(x) e where e->>'id' = b;
  assert f->>'status' = 'expired' and (f->>'locked')::boolean and f->'scores' = '{"0":{"qrtB1":2},"1":{"qrtB1":5}}'::jsonb
     and f->'holes'->1->'bsk'->>'lat' is not null and (f->>'cur')::int = 1, 'history row';
  assert x::text not like '%edit_key_hash%' and x::text not like '%' || encode(extensions.digest(k2,'sha256'),'hex') || '%', 'no key in history';

  -- edit an expired round: it changes and stays out of the live views
  perform hbnf_quick_round_upsert(b, '["qrtB1","qrtB2"]', h, '{"0":{"qrtB1":2,"qrtB2":3},"1":{"qrtB1":5}}', 'expired', true, k2, 0);
  select * into r from hbnf_quick_rounds where id = b;
  assert r.status = 'expired' and r.players = '["qrtB1","qrtB2"]'::jsonb and r.cur = 0, 'edit expired';
  assert coalesce(hbnf_quick_round_feed()::text, '') not like '%qrtB%', 'edited round not live';

  -- resume: live again with a fresh timer and all its scores
  perform hbnf_quick_round_upsert(b, '["qrtB1","qrtB2"]', h, '{"0":{"qrtB1":2,"qrtB2":3},"1":{"qrtB1":5}}', 'live', true, k2, 1);
  select * into r from hbnf_quick_rounds where id = b;
  assert r.status = 'live' and r.last_activity_at > now() - interval '1 minute', 'resume';
  assert hbnf_quick_round_feed()::text like '%qrtB2%' and hbnf_quick_round_layout(null)->>'id' = b, 'resumed is live';

  -- pause, finish and the old 'finished' word
  perform hbnf_quick_round_upsert(b, '["qrtB1","qrtB2"]', h, '{}', 'paused', true, k2, 1);
  assert (select status from hbnf_quick_rounds where id = b) = 'paused', 'pause';
  perform hbnf_quick_round_upsert(b, '["qrtB1","qrtB2"]', h, '{}', 'finished', true, k2, 1);
  assert (select status from hbnf_quick_rounds where id = b) = 'finalized', 'finished maps';
  begin insert into hbnf_quick_rounds (id, status) values ('qrt-bad', 'bogus'); raise exception 'no-check';
  exception when check_violation then null; end;

  -- delete with the key; a location that pointed at it loses only the link
  insert into hbnf_pending_locations (kind, lat, lon, suggested_name, source_quick_round_id) values ('tee', 33.7, -117.9, 'qrt check', b) returning id into loc;
  ok := hbnf_quick_round_delete(b, k2); assert ok, 'delete';
  assert not exists (select 1 from hbnf_quick_rounds where id = b), 'deleted';
  assert (select source_quick_round_id from hbnf_pending_locations where id = loc) is null, 'fk set null';
  assert not hbnf_quick_round_delete(b, k2), 'delete twice';

  -- rounds saved before keys existed: the old call shape still works, and the first keyed save claims them
  insert into hbnf_quick_rounds (id, players, holes, scores, status) values ('qrt-legacy', '["qrtL"]', h, '{}', 'live') returning id into l;
  assert hbnf_quick_round_upsert(l, '["qrtL"]', h, '{"0":{"qrtL":4}}', 'live') = l, 'legacy call';
  assert (select edit_key_hash from hbnf_quick_rounds where id = l) is null, 'legacy open';
  perform hbnf_quick_round_upsert(l, '["qrtL"]', h, '{"0":{"qrtL":4}}', 'live', true, k1, 0);
  begin perform hbnf_quick_round_upsert(l, '["x"]', h, '{}', 'live'); raise exception 'no-claim';
  exception when insufficient_privilege then null; end;
  insert into hbnf_quick_rounds (id, players, status) values ('qrt-legacy2', '["qrtM"]', 'expired');
  assert hbnf_quick_round_delete('qrt-legacy2', null), 'legacy delete';

  -- Quick Rounds never reach stats: nothing but the live feed, layout, history, delete, upsert and the location
  -- helper reads this table; no view, trigger or rule uses it; rows default to stats_excluded
  select count(*) into n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.prosrc ilike '%hbnf_quick_round%'
      and p.proname not in ('hbnf_quick_round_upsert','hbnf_quick_round_delete','hbnf_quick_round_history','hbnf_quick_round_feed',
                            'hbnf_quick_round_layout','hbnf_pending_location_create','hbnf_matrix_feed_v2');
  assert n = 0, 'unexpected reader';
  assert not exists (select 1 from pg_depend d join pg_rewrite w on w.oid = d.objid
    where d.refobjid = 'public.hbnf_quick_rounds'::regclass and w.ev_class <> 'public.hbnf_quick_rounds'::regclass), 'view uses table';
  assert not exists (select 1 from pg_trigger where tgrelid = 'public.hbnf_quick_rounds'::regclass and not tgisinternal), 'trigger';
  assert (select column_default from information_schema.columns where table_schema = 'public' and table_name = 'hbnf_quick_rounds'
    and column_name = 'stats_excluded') = 'true', 'stats_excluded default';

  -- the browser key can call the functions but cannot write the table directly
  assert has_function_privilege('anon', 'public.hbnf_quick_round_history(integer)', 'execute')
     and has_function_privilege('anon', 'public.hbnf_quick_round_delete(text,text)', 'execute')
     and has_function_privilege('anon', 'public.hbnf_quick_round_upsert(text,jsonb,jsonb,jsonb,text,boolean,text,integer)', 'execute'), 'grants';
  assert not exists (select 1 from pg_policies where tablename = 'hbnf_quick_rounds' and cmd in ('INSERT','UPDATE','DELETE','ALL')), 'write policy';
end
$t$;
do $w$
begin
  begin
    perform pg_temp.qr_check();
    raise exception using errcode = 'QRPAS', message = 'quick round checks passed';
  exception when sqlstate 'QRPAS' then
    raise notice 'QUICK ROUND SQL CHECKS PASSED (check rows rolled back)';
  end;
end
$w$;
drop function pg_temp.qr_check();
