-- Phone arcade and view-only personalization (SPEC_20261201). Additive; rollback at the bottom.
alter table public.arcade_scores add column if not exists source text not null default 'cart';
create table if not exists public.arcade_device_info(device_id text primary key, ua text, first_seen timestamptz not null default now(), last_seen timestamptz not null default now());
alter table public.arcade_device_info enable row level security;
revoke all on public.arcade_device_info from anon, authenticated;

create or replace function public.arcade_submit_src(p_device text,p_game text,p_mode text,p_score integer,p_opp integer,p_result text,p_extra integer,p_dur integer,p_source text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r jsonb; ua text;
begin
 r:=public.arcade_submit(p_device,p_game,p_mode,p_score,p_opp,p_result,p_extra,p_dur);
 if coalesce((r->>'ok')::boolean,false) then
  update arcade_scores set source=case when p_source='phone' then 'phone' else 'cart' end where id=(r->>'id')::bigint;
  begin ua:=left(nullif(current_setting('request.headers',true),'')::json->>'user-agent',300); exception when others then ua:=null; end;
  insert into arcade_device_info(device_id,ua) values(p_device,ua) on conflict(device_id) do update set ua=excluded.ua,last_seen=now();
 end if;
 return r;
end $$;

create or replace function public.arcade_name_in_use(p_device text,p_name text)
returns boolean language sql stable security definer set search_path to 'public' as $$
 select exists(select 1 from arcade_players p join arcade_devices d on d.player_id=p.id
  where p.merged_into is null and p.name_key=lower(regexp_replace(trim(coalesce(p_name,'')),'\s+',' ','g')) and d.device_id<>p_device)
 and not exists(select 1 from arcade_devices d join arcade_players p on p.id=d.player_id where d.device_id=p_device) $$;

-- Banner data for one name: season rank, bag tag, best round to par, best arcade score.
create or replace function public.arcade_card(p_name text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare nm text; tg int; rk int; best numeric; arc jsonb; st jsonb;
begin
 nm:=coalesce(_arc_resolve(p_name),regexp_replace(trim(coalesce(p_name,'')),'\s+',' ','g'));
 if nm='' then return null; end if;
 select (e->>'tag')::int into tg from league_state l, jsonb_array_elements(l.state_json#>'{bagTags,players}') e
  where l.id=1 and lower(e->>'name')=lower(nm) and e->>'tag' ~ '^\d+$' limit 1;
 select q.n into rk from (select s.e->>'player' p, s.n from jsonb_array_elements(hbnf_season_standings_v1(extract(year from now())::int)->'standings') with ordinality s(e,n)) q where lower(q.p)=lower(nm);
 select (v->>'best_to_par')::numeric into best from jsonb_each(hbnf_player_stats_v1()) j(k,v) where lower(k)=lower(nm);
 select jsonb_build_object('game',s.game,'score',s.score) into arc from arcade_scores s join arcade_players p on p.id=s.player_id
  where lower(coalesce(p.hbnf_name,p.name))=lower(nm) and s.mode='solo' order by s.at desc limit 1;
 if arc is not null then
  select jsonb_build_object('game',arc->>'game','score',max(s.score)) into arc from arcade_scores s join arcade_players p on p.id=s.player_id
   where lower(coalesce(p.hbnf_name,p.name))=lower(nm) and s.mode='solo' and s.game=arc->>'game';
 end if;
 return jsonb_build_object('name',nm,'rank',rk,'tag',tg,'best',best,'arcade',arc);
end $$;

revoke all on function public.arcade_submit_src(text,text,text,integer,integer,text,integer,integer,text) from public;
revoke all on function public.arcade_name_in_use(text,text) from public;
revoke all on function public.arcade_card(text) from public;
grant execute on function public.arcade_submit_src(text,text,text,integer,integer,text,integer,integer,text) to anon, authenticated;
grant execute on function public.arcade_name_in_use(text,text) to anon, authenticated;
grant execute on function public.arcade_card(text) to anon, authenticated;
-- Rollback: drop function arcade_submit_src, arcade_name_in_use, arcade_card; alter table arcade_scores drop column source; drop table arcade_device_info;

-- 20261201 second migration (arcade_live_names_20261201). Rollback: drop the four arcade functions added here, column arcade_scores.source, table arcade_device_info.
CREATE OR REPLACE FUNCTION public.arcade_live_names() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
 with w as (select v from league_state l, (values ('glow'),('skins')) g(k), jsonb_each(coalesce(l.state_json#>array[g.k,'weeks'],'{}')) j(d,v)
   where l.id=1 and j.d=to_char(now() at time zone 'America/Los_Angeles','YYYY-MM-DD') and coalesce(j.v->>'scoresLocked','false')<>'true')
 select coalesce(jsonb_agg(distinct n),'[]'::jsonb) from (
  select trim(x) n from w, jsonb_array_elements(case when jsonb_typeof(w.v->'players')='array' then w.v->'players' else '[]'::jsonb end) e,
   lateral (values (e->>'partner1'),(e->>'partner2'),(case when e->>'partner1' is null and position('/' in coalesce(e->>'name',''))=0 then e->>'name' end)) q(x)
  where coalesce(e->>'removed','false')<>'true') z where n<>'' $function$;
grant execute on function public.arcade_live_names() to anon, authenticated;
