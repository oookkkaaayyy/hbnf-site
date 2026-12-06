-- One-off (Start on Cart / Mission Control) round end guard. Applied 2026-12-05 as migrations oneoff_round_end_guard and oneoff_round_end_guard_2 (superseded, udisc_missing rules).
-- A live round ends on: UDisc finished, UDisc card deleted or missing (worker -> hbnf_oneoff_finish),
-- a newer round started, a card never readable for 3 min, all players through 18 for 2 min, 30 min with no score change, 15 min of continuous UDisc errors,
-- 20 min with no poll at all, 6 h total, or the manual End button. The same rule is applied at read
-- time, so the site and Matrix stop showing a dead round even if no closer runs.

alter table public.hbnf_oneoff_rounds add column if not exists end_reason text;
alter table public.hbnf_oneoff_rounds add column if not exists error_since timestamptz;
create index if not exists hbnf_oneoff_rounds_active_idx on public.hbnf_oneoff_rounds(id) where status='active';

create or replace function public._hbnf_oneoff_end_reason(r public.hbnf_oneoff_rounds)
returns text language sql stable set search_path to 'public' as $$
  select case
    when r.status is distinct from 'active' then coalesce(r.end_reason,'ended')
    when exists(select 1 from public.hbnf_oneoff_rounds n where n.status='active' and n.id>r.id) then 'superseded'
    when r.complete_since < now()-interval '2 minutes' then 'complete'
    when r.signature is null and r.error_since < now()-interval '3 minutes' then 'udisc_missing'
    when coalesce(r.last_change_at,r.started_at) < now()-interval '30 minutes' then 'idle'
    when r.error_since < now()-interval '15 minutes' then 'udisc_error'
    when coalesce(r.last_fetch_at,r.started_at) < now()-interval '20 minutes' then 'no_poll'
    when r.started_at < now()-interval '6 hours' then 'max_age'
  end
$$;

-- Ends stale rounds; re-wakes the poller if an active round has not been polled for 2 min.
create or replace function public.hbnf_oneoff_close_stale()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare n int; w int:=0;
begin
  with c as (select id, public._hbnf_oneoff_end_reason(t) rsn from hbnf_oneoff_rounds t where status='active')
  update hbnf_oneoff_rounds t set status='ended', ended_at=now(), end_reason=c.rsn from c where t.id=c.id and c.rsn is not null;
  get diagnostics n = row_count;
  if exists(select 1 from hbnf_oneoff_rounds where status='active' and coalesce(last_fetch_at,started_at) < now()-interval '2 minutes') then
    begin
      perform net.http_post(url := 'https://hbnf-oneoff.azworker.workers.dev/wake', body := '{}'::jsonb, timeout_milliseconds := 8000); w:=1;
    exception when others then null;
    end;
  end if;
  return jsonb_build_object('ended',n,'woke',w);
end $$;
revoke all on function public.hbnf_oneoff_close_stale() from public, anon, authenticated;

-- Worker reports UDisc finished / deleted / missing.
create or replace function public.hbnf_oneoff_finish(p_secret text, p_id bigint, p_reason text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare n int;
begin
  if not _oneoff_ok(p_secret) then return jsonb_build_object('error','unauthorized'); end if;
  update hbnf_oneoff_rounds set status='ended', ended_at=now(), end_reason=left(coalesce(p_reason,'udisc'),40), last_fetch_at=now()
   where id=p_id and status='active';
  get diagnostics n = row_count;
  return jsonb_build_object('ok',true,'ended',n);
end $$;
revoke all on function public.hbnf_oneoff_finish(text,bigint,text) from public;
grant execute on function public.hbnf_oneoff_finish(text,bigint,text) to anon, authenticated;

create or replace function public.hbnf_oneoff_active(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare r hbnf_oneoff_rounds;
begin
 if not _oneoff_ok(p_secret) then return jsonb_build_object('error','unauthorized'); end if;
 perform public.hbnf_oneoff_close_stale();
 select * into r from hbnf_oneoff_rounds where status='active' order by id desc limit 1;
 if r.id is null then return jsonb_build_object('active',false); end if;
 return jsonb_build_object('active',true,'id',r.id,'event_id',r.event_id,'label',r.label,'tag_round',r.tag_round,'signature',r.signature,
   'complete_since',r.complete_since,'last_fetch_at',r.last_fetch_at,'last_error',r.last_error,'rows',r.rows);
end $function$;

create or replace function public.hbnf_oneoff_end(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
 if not _oneoff_ok(p_secret) then return jsonb_build_object('error','unauthorized'); end if;
 update hbnf_oneoff_rounds set status='ended',ended_at=now(),end_reason='manual' where status='active';
 return jsonb_build_object('ok',true);
end $function$;

create or replace function public.hbnf_oneoff_start_link(p_key text, p_link text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare m text[]; v_url text; v_id text; r bigint;
begin
 if not exists(select 1 from hbnf_start_keys where key_sha256=encode(sha256(convert_to(coalesce(p_key,''),'utf8')),'hex')) then
  return jsonb_build_object('ok',false,'message','Not authorized'); end if;
 m:=regexp_match(coalesce(p_link,''),'(https?://(www\.)?udisc\.com/([^[:space:]?#]*/)?(events/([A-Za-z0-9_-]{4,})|scorecards/(scorecard_[A-Za-z0-9]{16,80}))[^[:space:]]*)','i');
 if m is null then return jsonb_build_object('ok',false,'message','Not a UDisc round link'); end if;
 v_url:=m[1]; v_id:=coalesce(m[5],m[6]);
 perform pg_advisory_xact_lock(hashtext('hbnf_oneoff_start_link'));
 perform public.hbnf_oneoff_close_stale();
 if exists(select 1 from hbnf_oneoff_rounds where status='active' and event_id=v_id) then
  return jsonb_build_object('ok',true,'message','Round live'); end if;
 update hbnf_oneoff_rounds set status='ended',ended_at=now(),end_reason='replaced' where status='active';
 insert into hbnf_oneoff_rounds(event_id,event_url,label,tag_round) values(v_id,v_url,null,false) returning id into r;
 return jsonb_build_object('ok',true,'message','Round started','id',r);
end $function$;

create or replace function public.hbnf_oneoff_ingest(p_secret text, p_id bigint, p_rows jsonb, p_signature text, p_error text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare al jsonb; mapped jsonb:='[]'::jsonb; allc boolean; r hbnf_oneoff_rounds; e jsonb; m text; h text; i int; nm text; names jsonb; old jsonb; prev int; lst int; at_ text; learn jsonb:='{}'::jsonb;
begin
 if not _oneoff_ok(p_secret) then return jsonb_build_object('error','unauthorized'); end if;
 select * into r from hbnf_oneoff_rounds where id=p_id and status='active';
 if r.id is null then return jsonb_build_object('ok',false,'reason','not_active'); end if;
 if p_error is not null then update hbnf_oneoff_rounds set last_error=left(p_error,300),last_fetch_at=now(),error_since=coalesce(error_since,now()) where id=p_id; return jsonb_build_object('ok',true); end if;
 select coalesce(state_json#>'{glow,playerAliases}','{}'::jsonb) into al from league_state where id=1;
 for e in select value from jsonb_array_elements(coalesce(p_rows,'[]'::jsonb)) loop
  names:='[]'::jsonb; i:=0;
  for m in select jsonb_array_elements_text(e->'members') loop
   h:=lower(btrim(coalesce(e->'handles'->>i,''))); i:=i+1; nm:=null;
   if h<>'' then select btrim(value) into nm from jsonb_each_text(al) where lower(btrim(key))=h limit 1; end if;
   if nm is null then nm:=public.hbnf_league_name(m);
   elsif lower(btrim(m))<>lower(nm) and not exists(select 1 from jsonb_each_text(al) where lower(btrim(key))=lower(btrim(m)) or lower(btrim(value))=lower(btrim(m))) then
    learn:=learn||jsonb_build_object(btrim(m),nm);
   end if;
   names:=names||to_jsonb(nm);
  end loop;
  old:=null;
  select x into old from jsonb_array_elements(coalesce(r.rows,'[]'::jsonb)) x
   where (select jsonb_agg(public.hbnf_league_name(y)) from jsonb_array_elements_text(x->'names') y)=names limit 1;
  prev:=(old->>'last')::int;
  lst:=public.hbnf_oneoff_last(old->'scores',e->'scores',prev);
  at_:=case when old is not null and lst is not distinct from prev then old->>'at' else to_char(clock_timestamp() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') end;
  mapped:=mapped||jsonb_build_array((e-'handles')||jsonb_build_object('names',names,'members',names,'last',lst,'at',at_));
 end loop;
 if learn<>'{}'::jsonb then update league_state set state_json=jsonb_set(state_json,'{glow,playerAliases}',al||learn) where id=1; end if;
 allc:=jsonb_array_length(mapped)>0 and not exists(select 1 from jsonb_array_elements(mapped) x where coalesce((x->>'completed')::int,0)<18);
 update hbnf_oneoff_rounds set last_change_at=case when signature is distinct from p_signature then now() else last_change_at end,rows=mapped,signature=p_signature,last_error=null,error_since=null,last_fetch_at=now(),
   complete_since=case when allc then coalesce(case when signature is not distinct from p_signature then complete_since end,now()) else null end where id=p_id;
 return jsonb_build_object('ok',true,'complete',allc);
end $function$;

-- Read side: a round the end rule calls over is not shown, even before a closer writes it.
create or replace function public.hbnf_oneoff_feed()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare r hbnf_oneoff_rounds; ents jsonb; minh int;
begin
 select * into r from hbnf_oneoff_rounds where status='active' order by id desc limit 1;
 if r.id is null or public._hbnf_oneoff_end_reason(r) is not null or jsonb_array_length(r.rows)=0 then return null; end if;
 select coalesce(min((x->>'completed')::int),0) into minh from jsonb_array_elements(r.rows) x where (x->>'completed')::int>0;
 select coalesce(jsonb_agg(
   (select string_agg(m,'/') from jsonb_array_elements_text(x->'names') m)||' '||
   case when (x->>'rel') is null then '-' when (x->>'rel')::int>0 then '+'||(x->>'rel') when (x->>'rel')::int=0 then '0' else x->>'rel' end
   order by coalesce((x->>'rel')::int,999),o),'[]'::jsonb) into ents
   from jsonb_array_elements(r.rows) with ordinality t(x,o) where (x->>'completed')::int>0;
 if jsonb_array_length(ents)>19 then select jsonb_agg(v) into ents from (select v from jsonb_array_elements(ents) with ordinality t(v,o) order by o limit 19) q; end if;
 if jsonb_array_length(ents)=0 then return null; end if;
 if minh<18 then ents:=jsonb_build_array('HOLE '||coalesce((select (x->>'last')::int % greatest(jsonb_array_length(x->'scores'),1)+1 from jsonb_array_elements(r.rows) x where x->>'last' is not null order by x->>'at' desc limit 1),minh+1))||ents; end if;
 return jsonb_build_object('schema','hbnf-live-v1','revision','oneoff-'||r.id||'-'||coalesce(r.signature,''),'active',true,'label','GLOW','acePot',0,'entries',ents);
end $function$;

create or replace function public.hbnf_oneoff_status()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare r hbnf_oneoff_rounds; minh int; n int; rsn text;
begin
 select * into r from hbnf_oneoff_rounds order by id desc limit 1;
 if r.id is null then return jsonb_build_object('active',false); end if;
 rsn:=public._hbnf_oneoff_end_reason(r);
 select count(*),coalesce(min((x->>'completed')::int),0) into n,minh from jsonb_array_elements(r.rows) x;
 return jsonb_build_object('id',r.id,'active',rsn is null,'event_id',r.event_id,'label',r.label,'tag_round',r.tag_round,
  'players',(select coalesce(jsonb_agg(jsonb_build_object('names',x->'names','next',(x->>'last')::int % greatest(jsonb_array_length(x->'scores'),1)+1,'completed',(x->>'completed')::int,'at',x->>'at') order by x->>'at' desc nulls last),'[]'::jsonb) from jsonb_array_elements(r.rows) x),
  'teams',n,'min_holes',minh,'complete',r.complete_since is not null,'last_fetch_at',r.last_fetch_at,'last_error',r.last_error,'started_at',r.started_at,'ended_at',coalesce(r.ended_at,case when rsn is not null then now() end),'end_reason',rsn);
end $function$;

-- Glow and Skins (league week) live display: hidden once league_state has had no write for 60 min,
-- so an abandoned or long-finished league round cannot stay "live" until midnight.
do $do$
declare d text;
begin
  select pg_get_functiondef('public.hbnf_matrix_feed_v2(text)'::regprocedure) into d;
  if position('gx jsonb' in d)=0 then
    d:=replace(d,'declare root jsonb;','declare gx jsonb; root jsonb;');
    d:=replace(d,$m$ if root is null then return jsonb_build_object('error','unavailable'); end if;$m$,
      $m$ if root is null then return jsonb_build_object('error','unavailable'); end if;
 if upd < now()-interval '60 minutes' then
  gx:=coalesce(public.hbnf_oneoff_feed(), public.hbnf_matrix_feed_v1());
  if coalesce((gx->>'active')::boolean,false) and coalesce(gx->>'revision','') not like 'oneoff-%' then gx:=gx||jsonb_build_object('active',false,'label','','entries','[]'::jsonb); end if;
  return gx;
 end if;$m$);
    execute d;
  end if;
end $do$;

-- Existing 5-minute job also closes stale one-off rounds (no new schedule).
select cron.alter_job((select jobid from cron.job where jobname='hbnf-glow-autoclose'),
  command := 'select public.hbnf_oneoff_close_stale(); select public.hbnf_glow_autoclose_v1();');

-- ROLLBACK (run by hand):
-- select cron.alter_job((select jobid from cron.job where jobname='hbnf-glow-autoclose'), command := 'select public.hbnf_glow_autoclose_v1()');
-- do $$ declare d text; begin for d in select def from hbnf_internal.fn_backup_20261205 loop execute d; end loop; end $$;
--   (exact pre-change definitions of hbnf_oneoff_active/end/start_link/ingest/feed/status and hbnf_matrix_feed_v2)
-- drop function hbnf_oneoff_finish(text,bigint,text), hbnf_oneoff_close_stale(), _hbnf_oneoff_end_reason(hbnf_oneoff_rounds);
