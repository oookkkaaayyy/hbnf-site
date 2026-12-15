-- Rollback for quick_round_history_20261215.sql: restores the 5-argument upsert and the date-based feed and layout.
-- Added columns stay (harmless); the wider status check stays so stored rows remain valid.
drop function if exists public.hbnf_quick_round_upsert(text, jsonb, jsonb, jsonb, text, boolean, text, integer);
drop function if exists public.hbnf_quick_round_delete(text, text);
drop function if exists public.hbnf_quick_round_history(integer);
create or replace function public.hbnf_quick_round_upsert(p_id text, p_players jsonb, p_holes jsonb, p_scores jsonb, p_status text default 'live')
returns text language plpgsql security definer set search_path to 'public' as $function$
declare
  v_id text := coalesce(p_id, encode(extensions.gen_random_bytes(9), 'base64'));
  v_hole_count int; v_total_feet numeric; v_total_par int;
begin
  select count(*), sum((h->>'feet')::numeric), sum((h->>'par')::int) into v_hole_count, v_total_feet, v_total_par
    from jsonb_array_elements(coalesce(p_holes, '[]'::jsonb)) h;
  insert into public.hbnf_quick_rounds (id, players, holes, scores, status, hole_count, total_feet, total_par, updated_at)
  values (v_id, coalesce(p_players,'[]'::jsonb), coalesce(p_holes,'[]'::jsonb), coalesce(p_scores,'{}'::jsonb), p_status, coalesce(v_hole_count,0), v_total_feet, v_total_par, now())
  on conflict (id) do update set players = excluded.players, holes = excluded.holes, scores = excluded.scores, status = excluded.status,
    hole_count = excluded.hole_count, total_feet = excluded.total_feet, total_par = excluded.total_par, updated_at = now();
  return v_id;
end
$function$;
create or replace function public.hbnf_quick_round_feed()
returns jsonb language plpgsql stable set search_path to 'public', 'pg_catalog' as $function$
declare r hbnf_quick_rounds; d date := (now() at time zone 'America/Los_Angeles')::date; ents jsonb; n_holes int; n_scored int;
begin
  select * into r from hbnf_quick_rounds where status = 'live' and round_date = d order by started_at desc limit 1;
  if r.id is null then return null; end if;
  if r.started_at is not null and r.started_at < now() - interval '8 hours' then return null; end if;
  if jsonb_array_length(coalesce(r.players,'[]'::jsonb)) = 0 then return null; end if;
  n_holes := jsonb_array_length(coalesce(r.holes,'[]'::jsonb));
  if n_holes = 0 then
    return jsonb_build_object('schema','hbnf-live-v1','revision','quickround-'||coalesce(r.updated_at,r.started_at)::text,'active',true,'label','QUICK','acePot',0,'entries',jsonb_build_array('HOLE 1'),'holes',0);
  end if;
  with hole_par as (select (ord-1) as hidx, coalesce((val->>'par')::int,3) as par from jsonb_array_elements(coalesce(r.holes,'[]'::jsonb)) with ordinality t(val,ord)),
  player_hole_score as (select p.name, hp.hidx, hp.par, (r.scores->hp.hidx::text->>p.name)::int as strokes from jsonb_array_elements_text(coalesce(r.players,'[]'::jsonb)) p(name) cross join hole_par hp),
  player_totals as (select name, sum(strokes - par) filter (where strokes is not null) as rel from player_hole_score group by name)
  select coalesce(jsonb_agg(name || ' ' || case when rel is null then '0' when rel > 0 then '+'||rel when rel = 0 then '0' else rel::text end order by coalesce(rel,0), name),'[]'::jsonb) into ents from player_totals;
  select count(*) into n_scored from (select (ord-1) as hidx from jsonb_array_elements(coalesce(r.holes,'[]'::jsonb)) with ordinality t(val,ord)) h
    where (select count(*) from jsonb_object_keys(coalesce(r.scores->h.hidx::text,'{}'::jsonb))) >= jsonb_array_length(coalesce(r.players,'[]'::jsonb));
  if n_holes > 0 and n_scored < n_holes then ents := jsonb_build_array('HOLE ' || (n_scored + 1)) || ents; end if;
  if jsonb_array_length(ents) = 0 then return null; end if;
  return jsonb_build_object('schema','hbnf-live-v1','revision','quickround-'||coalesce(r.updated_at,r.started_at)::text,'active',true,'label','QUICK','acePot',0,'entries',ents,'holes',n_holes);
end
$function$;
create or replace function public.hbnf_quick_round_layout(p_id text default null)
returns jsonb language plpgsql stable set search_path to 'public', 'pg_catalog' as $function$
declare r hbnf_quick_rounds; holes jsonb;
begin
  if p_id is not null then select * into r from hbnf_quick_rounds where id = p_id;
  else select * into r from hbnf_quick_rounds where status = 'live' and round_date = (now() at time zone 'America/Los_Angeles')::date order by started_at desc limit 1;
  end if;
  if r.id is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('tee', jsonb_build_array((val->'tee'->>'lat')::float8,(val->'tee'->>'lon')::float8),
      'basket', jsonb_build_array((val->'bsk'->>'lat')::float8,(val->'bsk'->>'lon')::float8), 'par', coalesce((val->>'par')::int,3), 'ft', coalesce((val->>'feet')::int,0)) order by ord),'[]'::jsonb)
  into holes from jsonb_array_elements(coalesce(r.holes,'[]'::jsonb)) with ordinality t(val,ord)
  where val ? 'tee' and val ? 'bsk' and val->'tee' is not null and val->'bsk' is not null and (val->'tee'->>'lat') is not null and (val->'bsk'->>'lat') is not null;
  if holes is null or jsonb_array_length(holes) = 0 then return null; end if;
  return jsonb_build_object('id',r.id,'holes',holes);
end
$function$;
grant execute on function public.hbnf_quick_round_upsert(text, jsonb, jsonb, jsonb, text) to anon, authenticated;
