-- Applied 2026-12-02 (owner approved). arcade_private.push_sha256 holds only the hash of the worker secret.
-- Head to head on top of challenges, plus opt-in web push. Additive. Rollback at the bottom.
alter table public.arcade_challenges add column if not exists to_player uuid references public.arcade_players(id);
create index if not exists arcade_challenges_to on public.arcade_challenges(to_player);

create table if not exists public.arcade_push(
  endpoint text primary key, device_id text not null, player_id uuid not null references public.arcade_players(id),
  created_at timestamptz not null default now());
create index if not exists arcade_push_player on public.arcade_push(player_id);
create table if not exists public.arcade_push_events(
  id bigint generated always as identity primary key,
  challenge_id bigint not null references public.arcade_challenges(id) on delete cascade,
  player_id uuid not null references public.arcade_players(id),
  actor uuid not null references public.arcade_players(id),
  kind text not null check (kind in ('new','result')),
  created_at timestamptz not null default now(), sent_at timestamptz,
  unique (challenge_id,player_id,actor,kind));
create index if not exists arcade_push_events_player on public.arcade_push_events(player_id,created_at desc);
create table if not exists public.arcade_private(k text primary key, v text not null);
alter table public.arcade_push enable row level security;
alter table public.arcade_push_events enable row level security;
alter table public.arcade_private enable row level security;
revoke all on public.arcade_push, public.arcade_push_events, public.arcade_private from anon, authenticated;

-- A run counts once it is finished, or once it was claimed over a day ago and never finished (forfeit, ranks below every score).
create or replace function public._arc_ch_key(p_game text,r arcade_challenge_runs) returns bigint language sql stable set search_path to 'public' as $$
 select case when r.done_at is not null then (case when p_game='pong' then r.score-coalesce(r.opp,0) else r.score end)::bigint
             when r.started_at<now()-interval '1 day' then -2000000 end $$;

create or replace function public._arc_ch_json(c arcade_challenges,p_me uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
 select jsonb_build_object('code',c.code,'game',c.game,'seed',c.seed,
  'by',(select coalesce(hbnf_name,name) from arcade_players where id=c.by_player),'mine',c.by_player=p_me,
  'to',(select coalesce(hbnf_name,name) from arcade_players where id=c.to_player),'toMe',coalesce(c.to_player=p_me,false),
  'exp',(extract(epoch from c.expires_at)*1000)::bigint,'open',c.expires_at>now(),
  'runs',coalesce((select jsonb_agg(jsonb_build_object('name',coalesce(p.hbnf_name,p.name),'score',r.score,'opp',r.opp,'done',r.done_at is not null,
        'forfeit',r.done_at is null and r.started_at<now()-interval '1 day','me',coalesce(r.player_id=p_me,false))
      order by _arc_ch_key(c.game,r) desc nulls last, r.done_at)
    from arcade_challenge_runs r join arcade_players p on p.id=r.player_id where r.challenge_id=c.id),'[]'::jsonb)) $$;

create or replace function public._arc_me(p_name text) returns uuid language sql stable security definer set search_path to 'public' as $$
 select id from arcade_players where merged_into is null and nullif(trim(coalesce(p_name,'')),'') is not null
   and (name_key=lower(trim(p_name)) or lower(hbnf_name)=lower(_arc_resolve(p_name))) limit 1 $$;

drop function if exists public.arcade_ch_create(text,text,text,bigint,integer,integer);
create or replace function public.arcade_ch_create(p_device text,p_name text,p_game text,p_seed bigint,p_score integer,p_opp integer,p_to text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players; opp arcade_players; c arcade_challenges; abc constant text:='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; k text; i int;
begin
 if p_device is null or length(p_device) not between 6 and 40 then return jsonb_build_object('error','device'); end if;
 if p_seed is null or p_seed not between 1 and 4294967295 or p_score is null or p_score not between 0 and 1000000 then return jsonb_build_object('error','bad'); end if;
 pl:=_arc_player_for(p_name);
 if pl.id is null then return jsonb_build_object('error','name'); end if;
 if nullif(trim(coalesce(p_to,'')),'') is not null then
  opp:=_arc_player_for(p_to);
  if opp.id is null or opp.id=pl.id then return jsonb_build_object('error','opp'); end if;
 end if;
 select * into c from arcade_challenges where by_player=pl.id and game=p_game and seed=p_seed and to_player is not distinct from opp.id and expires_at>now() limit 1;
 if c.id is null then
  if (select count(*) from arcade_challenges where device_id=p_device and created_at>now()-interval '1 day')>=30 then return jsonb_build_object('error','rate'); end if;
  loop
   k:=''; for i in 1..6 loop k:=k||substr(abc,1+floor(random()*length(abc))::int,1); end loop;
   exit when not exists(select 1 from arcade_challenges where code=k);
  end loop;
  insert into arcade_challenges(code,game,seed,by_player,device_id,to_player) values(k,p_game,p_seed,pl.id,p_device,opp.id) returning * into c;
  insert into arcade_challenge_runs(challenge_id,player_id,device_id,score,opp,done_at) values(c.id,pl.id,p_device,p_score,p_opp,now());
  if opp.id is not null then insert into arcade_push_events(challenge_id,player_id,actor,kind) values(c.id,opp.id,pl.id,'new') on conflict do nothing; end if;
 end if;
 return jsonb_build_object('ok',true,'ch',_arc_ch_json(c,pl.id));
end $$;

create or replace function public.arcade_ch_start(p_device text,p_name text,p_code text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players; c arcade_challenges; n int;
begin
 if p_device is null or length(p_device) not between 6 and 40 then return jsonb_build_object('error','device'); end if;
 select * into c from arcade_challenges where code=upper(p_code);
 if c.id is null then return jsonb_build_object('error','none'); end if;
 if c.expires_at<=now() then return jsonb_build_object('error','expired'); end if;
 pl:=_arc_player_for(p_name);
 if pl.id is null then return jsonb_build_object('error','name'); end if;
 if c.to_player is not null and pl.id not in (c.to_player,c.by_player) then return jsonb_build_object('error','private','ch',_arc_ch_json(c,pl.id)); end if;
 insert into arcade_challenge_runs(challenge_id,player_id,device_id) values(c.id,pl.id,p_device) on conflict do nothing;
 get diagnostics n=row_count;
 if n=0 then return jsonb_build_object('error','played','ch',_arc_ch_json(c,pl.id)); end if;
 return jsonb_build_object('ok',true,'ch',_arc_ch_json(c,pl.id));
end $$;

create or replace function public.arcade_ch_finish(p_device text,p_code text,p_score integer,p_opp integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare c arcade_challenges; me uuid;
begin
 if p_score is null or p_score not between 0 and 1000000 then return jsonb_build_object('error','bad'); end if;
 select * into c from arcade_challenges where code=upper(p_code);
 if c.id is null then return jsonb_build_object('error','none'); end if;
 update arcade_challenge_runs set score=p_score,opp=p_opp,done_at=now()
   where challenge_id=c.id and device_id=p_device and done_at is null and started_at>now()-interval '1 day'
   returning player_id into me;
 if me is not null then
  insert into arcade_push_events(challenge_id,player_id,actor,kind)
   select c.id,r.player_id,me,'result' from arcade_challenge_runs r where r.challenge_id=c.id and r.player_id<>me and r.done_at is not null
   on conflict do nothing;
 else select player_id into me from arcade_challenge_runs where challenge_id=c.id and device_id=p_device order by started_at desc limit 1; end if;
 return jsonb_build_object('ok',true,'ch',_arc_ch_json(c,me));
end $$;

-- list: what involves me (kept 14 days past expiry) plus open link challenges; record: head to head against each opponent, all time.
create or replace function public.arcade_ch_list(p_name text,p_code text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid:=_arc_me(p_name);
begin
 return jsonb_build_object(
  'list',coalesce((select jsonb_agg(_arc_ch_json(c,me) order by c.created_at desc) from (
     select * from arcade_challenges c0 where c0.expires_at>now()-interval '14 days'
       and ((c0.to_player is null and c0.expires_at>now()) or c0.by_player=me or c0.to_player=me
            or exists(select 1 from arcade_challenge_runs r where r.challenge_id=c0.id and r.player_id=me))
     order by created_at desc limit 40) c),'[]'::jsonb),
  'record',coalesce((select jsonb_agg(jsonb_build_object('name',t.name,'w',t.w,'l',t.l,'t',t.t) order by t.w+t.l+t.t desc,t.name) from (
     select coalesce(p.hbnf_name,p.name) as name,
       count(*) filter (where _arc_ch_key(c.game,a)>_arc_ch_key(c.game,b)) as w,
       count(*) filter (where _arc_ch_key(c.game,a)<_arc_ch_key(c.game,b)) as l,
       count(*) filter (where _arc_ch_key(c.game,a)=_arc_ch_key(c.game,b)) as t
     from arcade_challenge_runs a join arcade_challenges c on c.id=a.challenge_id
     join arcade_challenge_runs b on b.challenge_id=a.challenge_id and b.player_id<>a.player_id
     join arcade_players p on p.id=b.player_id
     where a.player_id=me and _arc_ch_key(c.game,a) is not null and _arc_ch_key(c.game,b) is not null
     group by 1) t),'[]'::jsonb),
  'link',(select _arc_ch_json(c,me) from arcade_challenges c where c.code=upper(coalesce(p_code,''))));
end $$;

create or replace function public._arc_push_ok(p_endpoint text) returns boolean language sql immutable as $$
 select length(p_endpoint)<600 and p_endpoint ~ '^https://(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)/' $$;

create or replace function public.arcade_push_set(p_device text,p_name text,p_endpoint text,p_on boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players;
begin
 if p_device is null or length(p_device) not between 6 and 40 or p_endpoint is null or not _arc_push_ok(p_endpoint) then return jsonb_build_object('error','bad'); end if;
 if not p_on then delete from arcade_push where endpoint=p_endpoint and device_id=p_device; return jsonb_build_object('ok',true); end if;
 pl:=_arc_player_for(p_name);
 if pl.id is null then return jsonb_build_object('error','name'); end if;
 insert into arcade_push(endpoint,device_id,player_id) values(p_endpoint,p_device,pl.id)
   on conflict (endpoint) do update set device_id=excluded.device_id, player_id=excluded.player_id;
 return jsonb_build_object('ok',true);
end $$;

-- The service worker asks what to show: a payload-free push carries no data.
create or replace function public.arcade_push_peek(p_endpoint text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
 select coalesce((select jsonb_build_object('code',c.code,'game',c.game,'kind',e.kind,'name',coalesce(a.hbnf_name,a.name))
   from arcade_push s join arcade_push_events e on e.player_id=s.player_id
   join arcade_challenges c on c.id=e.challenge_id join arcade_players a on a.id=e.actor
   where s.endpoint=p_endpoint and e.created_at>now()-interval '1 day' order by e.created_at desc limit 1),'{}'::jsonb) $$;

-- Sender only (the arcade worker holds the secret): take unsent events once; drop dead endpoints.
create or replace function public.arcade_push_take(p_secret text,p_gone text[] default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare out jsonb;
begin
 if encode(sha256(convert_to(coalesce(p_secret,''),'UTF8')),'hex') is distinct from (select v from arcade_private where k='push_sha256') then return jsonb_build_object('error','no'); end if;
 if p_gone is not null then delete from arcade_push where endpoint=any(p_gone); end if;
 with t as (update arcade_push_events set sent_at=now() where sent_at is null and created_at>now()-interval '1 day' returning player_id)
 select coalesce(jsonb_agg(distinct s.endpoint),'[]'::jsonb) into out from t join arcade_push s on s.player_id=t.player_id;
 return jsonb_build_object('ok',true,'to',out);
end $$;

revoke all on function public._arc_ch_json(arcade_challenges,uuid), public._arc_me(text), public._arc_ch_key(text,arcade_challenge_runs), public._arc_push_ok(text) from public, anon, authenticated;
grant execute on function public.arcade_ch_create(text,text,text,bigint,integer,integer,text), public.arcade_ch_start(text,text,text),
  public.arcade_ch_finish(text,text,integer,integer), public.arcade_ch_list(text,text),
  public.arcade_push_set(text,text,text,boolean), public.arcade_push_peek(text), public.arcade_push_take(text,text[]) to anon, authenticated;
-- Rollback: re-apply arcade_challenges_20261202.sql functions; drop arcade_push_set, arcade_push_peek, arcade_push_take,
-- _arc_me, _arc_ch_key, _arc_push_ok; drop tables arcade_push_events, arcade_push, arcade_private. to_player can stay.
