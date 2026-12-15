-- Quick Round inactivity expiry, history, edit keys and round-specific layout (2026-12-15, Andrew's work order).
-- A live round stops being live 60 minutes after the last user action (last_activity_at), checked on read, so it
-- needs no job and works while the phone is closed. Expired, paused and finalized rounds keep every field.
-- Quick Rounds never feed stats: only the live feed, the layout and history read this table.
alter table public.hbnf_quick_rounds
  add column if not exists last_activity_at timestamptz,
  add column if not exists edit_key_hash text,
  add column if not exists cur integer;
update public.hbnf_quick_rounds set last_activity_at = coalesce(updated_at, started_at, now()) where last_activity_at is null;
alter table public.hbnf_quick_rounds alter column last_activity_at set default now(), alter column last_activity_at set not null;
alter table public.hbnf_quick_rounds drop constraint if exists hbnf_quick_rounds_status_check;
alter table public.hbnf_quick_rounds add constraint hbnf_quick_rounds_status_check check (status in ('live','expired','paused','finalized'));
create index if not exists hbnf_quick_rounds_live_idx on public.hbnf_quick_rounds (last_activity_at desc) where status = 'live';

drop function if exists public.hbnf_quick_round_upsert(text, jsonb, jsonb, jsonb, text);
create or replace function public.hbnf_quick_round_upsert(p_id text, p_players jsonb, p_holes jsonb, p_scores jsonb,
  p_status text default 'live', p_activity boolean default true, p_key text default null, p_cur integer default null)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare
  v_id text := coalesce(nullif(p_id,''), encode(extensions.gen_random_bytes(9), 'base64'));
  v_hash text;
  v_status text := case when p_status = 'finished' then 'finalized' when p_status in ('live','expired','paused','finalized') then p_status else 'live' end;
  r public.hbnf_quick_rounds;
  v_n int; v_feet numeric; v_par int;
begin
  if p_key is not null then
    if length(p_key) < 16 or length(p_key) > 200 then raise exception 'forbidden' using errcode = '42501'; end if;
    v_hash := encode(extensions.digest(p_key, 'sha256'), 'hex');
  end if;
  select count(*), sum((h->>'feet')::numeric), sum((h->>'par')::int) into v_n, v_feet, v_par
    from jsonb_array_elements(case when jsonb_typeof(p_holes) = 'array' then p_holes else '[]'::jsonb end) h;
  select * into r from public.hbnf_quick_rounds where id = v_id for update;
  if found then
    if r.edit_key_hash is not null and r.edit_key_hash is distinct from v_hash then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    -- a sync with no user action behind it never revives or extends a round
    if not coalesce(p_activity, true) and v_status = 'live'
       and (r.status <> 'live' or r.last_activity_at < now() - interval '60 minutes') then
      v_status := case when r.status = 'live' then 'expired' else r.status end;
    end if;
    update public.hbnf_quick_rounds set
      players = coalesce(p_players, '[]'::jsonb), holes = coalesce(p_holes, '[]'::jsonb), scores = coalesce(p_scores, '{}'::jsonb),
      status = v_status, hole_count = coalesce(v_n, 0), total_feet = v_feet, total_par = v_par,
      cur = coalesce(p_cur, r.cur), edit_key_hash = coalesce(r.edit_key_hash, v_hash),
      last_activity_at = case when coalesce(p_activity, true) then now() else r.last_activity_at end,
      updated_at = now()
    where id = v_id;
  else
    insert into public.hbnf_quick_rounds (id, players, holes, scores, status, hole_count, total_feet, total_par, cur, edit_key_hash, last_activity_at, updated_at)
    values (v_id, coalesce(p_players, '[]'::jsonb), coalesce(p_holes, '[]'::jsonb), coalesce(p_scores, '{}'::jsonb), v_status,
      coalesce(v_n, 0), v_feet, v_par, p_cur, v_hash, now(), now());
  end if;
  return v_id;
end
$function$;

create or replace function public.hbnf_quick_round_delete(p_id text, p_key text default null)
returns boolean language plpgsql security definer set search_path to 'public' as $function$
declare r public.hbnf_quick_rounds;
begin
  select * into r from public.hbnf_quick_rounds where id = p_id for update;
  if not found then return false; end if;
  if r.edit_key_hash is not null and (p_key is null or length(p_key) > 200
     or r.edit_key_hash <> encode(extensions.digest(p_key, 'sha256'), 'hex')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  delete from public.hbnf_quick_rounds where id = p_id;
  return true;
end
$function$;

create or replace function public.hbnf_quick_round_history(p_limit integer default 60)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare out jsonb;
begin
  update public.hbnf_quick_rounds set status = 'expired'
    where status = 'live' and last_activity_at < now() - interval '60 minutes';
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'started_at', started_at, 'last_activity_at', last_activity_at,
      'status', status, 'players', players, 'holes', holes, 'scores', scores, 'cur', cur, 'hole_count', hole_count,
      'total_par', total_par, 'locked', edit_key_hash is not null) order by last_activity_at desc), '[]'::jsonb)
    into out
    from (select * from public.hbnf_quick_rounds
          where jsonb_array_length(coalesce(players, '[]'::jsonb)) > 0 or hole_count > 0
          order by last_activity_at desc limit least(greatest(coalesce(p_limit, 60), 1), 200)) x;
  return out;
end
$function$;

create or replace function public.hbnf_quick_round_feed()
returns jsonb language plpgsql stable set search_path to 'public', 'pg_catalog' as $function$
declare
  r hbnf_quick_rounds;
  ents jsonb;
  n_holes int;
  n_scored int;
begin
  select * into r from hbnf_quick_rounds
    where status = 'live' and last_activity_at >= now() - interval '60 minutes'
      and jsonb_array_length(coalesce(players, '[]'::jsonb)) > 0
    order by last_activity_at desc limit 1;
  if r.id is null then return null; end if;
  n_holes := jsonb_array_length(coalesce(r.holes, '[]'::jsonb));
  if n_holes = 0 then
    return jsonb_build_object('schema','hbnf-live-v1','revision','quickround-'||coalesce(r.updated_at,r.started_at)::text,'active',true,'label','QUICK','acePot',0,'entries',jsonb_build_array('HOLE 1'),'holes',0);
  end if;
  with hole_par as (
    select (ord-1) as hidx, coalesce((val->>'par')::int,3) as par
    from jsonb_array_elements(coalesce(r.holes,'[]'::jsonb)) with ordinality t(val,ord)
  ), player_hole_score as (
    select p.name, hp.hidx, hp.par,
      case when (r.scores->hp.hidx::text->>p.name) ~ '^[0-9]{1,2}$' then (r.scores->hp.hidx::text->>p.name)::int end as strokes
    from jsonb_array_elements_text(coalesce(r.players,'[]'::jsonb)) p(name) cross join hole_par hp
  ), player_totals as (
    select name, sum(strokes - par) filter (where strokes is not null) as rel from player_hole_score group by name
  )
  select coalesce(jsonb_agg(name || ' ' || case when rel is null then '0' when rel > 0 then '+'||rel when rel = 0 then '0' else rel::text end
      order by coalesce(rel,0), name), '[]'::jsonb)
    into ents from player_totals;
  select count(*) into n_scored from (
    select (ord-1) as hidx from jsonb_array_elements(coalesce(r.holes,'[]'::jsonb)) with ordinality t(val,ord)
  ) h where (select count(*) from jsonb_object_keys(coalesce(r.scores->h.hidx::text,'{}'::jsonb))) >= jsonb_array_length(coalesce(r.players,'[]'::jsonb));
  if n_scored < n_holes then ents := jsonb_build_array('HOLE ' || (n_scored + 1)) || ents; end if;
  if jsonb_array_length(ents) = 0 then return null; end if;
  return jsonb_build_object('schema','hbnf-live-v1','revision','quickround-'||coalesce(r.updated_at,r.started_at)::text,'active',true,'label','QUICK','acePot',0,'entries',ents,'holes',n_holes);
end
$function$;

create or replace function public.hbnf_quick_round_layout(p_id text default null)
returns jsonb language plpgsql stable set search_path to 'public', 'pg_catalog' as $function$
declare
  r hbnf_quick_rounds;
  holes jsonb;
begin
  if p_id is not null then
    select * into r from hbnf_quick_rounds where id = p_id;
  else
    select * into r from hbnf_quick_rounds
      where status = 'live' and last_activity_at >= now() - interval '60 minutes'
        and jsonb_array_length(coalesce(players, '[]'::jsonb)) > 0
      order by last_activity_at desc limit 1;
  end if;
  if r.id is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'tee', jsonb_build_array((val->'tee'->>'lat')::float8,(val->'tee'->>'lon')::float8),
      'basket', jsonb_build_array((val->'bsk'->>'lat')::float8,(val->'bsk'->>'lon')::float8),
      'par', coalesce((val->>'par')::int,3),
      'ft', coalesce((val->>'feet')::int,0)
    ) order by ord),'[]'::jsonb)
  into holes
  from jsonb_array_elements(coalesce(r.holes,'[]'::jsonb)) with ordinality t(val,ord)
  where jsonb_typeof(val->'tee') = 'object' and jsonb_typeof(val->'bsk') = 'object'
    and (val->'tee'->>'lat') is not null and (val->'bsk'->>'lat') is not null;
  if holes is null or jsonb_array_length(holes) = 0 then return null; end if;
  return jsonb_build_object('id',r.id,'cur',r.cur,'holes',holes);
end
$function$;

grant execute on function public.hbnf_quick_round_upsert(text, jsonb, jsonb, jsonb, text, boolean, text, integer) to anon, authenticated;
grant execute on function public.hbnf_quick_round_delete(text, text) to anon, authenticated;
grant execute on function public.hbnf_quick_round_history(integer) to anon, authenticated;
