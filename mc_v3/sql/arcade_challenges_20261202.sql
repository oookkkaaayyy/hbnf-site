-- Arcade challenges (async, same seed) plus three new games. Additive. Rollback at the bottom.
alter table public.arcade_scores drop constraint if exists arcade_scores_game_check;
alter table public.arcade_scores add constraint arcade_scores_game_check
  check (game in ('snake','pong','breakout','tetris','flappy','invaders','frogger','maze','moto','racer'));
alter table public.arcade_scores drop constraint if exists arcade_scores_mode_check;
alter table public.arcade_scores add constraint arcade_scores_mode_check check (mode in ('solo','cpu','vs','practice'));
alter table public.arcade_scores drop constraint if exists arcade_scores_score_check;
alter table public.arcade_scores add constraint arcade_scores_score_check check (score between 0 and 1000000);

do $do$
declare src text;
begin
 src:=pg_get_functiondef('public.arcade_submit(text,text,text,integer,integer,text,integer,integer)'::regprocedure);
 if position('''maze''' in src)=0 then
  src:=replace(src,'''invaders'',''frogger'')','''invaders'',''frogger'',''maze'',''moto'',''racer'')');
  src:=replace(src,'else 500 end','when ''maze'' then 1000000 when ''moto'' then 100000 when ''racer'' then 400000 else 500 end');
  execute src;
 end if;
end $do$;

create table if not exists public.arcade_challenges(
  id bigint generated always as identity primary key,
  code text not null unique,
  game text not null check (game in ('snake','pong','breakout','tetris','flappy','invaders','frogger','maze','moto','racer')),
  seed bigint not null check (seed between 1 and 4294967295),
  by_player uuid not null references public.arcade_players(id),
  device_id text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now()+interval '7 days');
create table if not exists public.arcade_challenge_runs(
  challenge_id bigint not null references public.arcade_challenges(id) on delete cascade,
  player_id uuid not null references public.arcade_players(id),
  device_id text not null,
  score integer check (score between 0 and 1000000),
  opp integer check (opp between 0 and 1000000),
  started_at timestamptz not null default now(),
  done_at timestamptz,
  primary key (challenge_id,player_id));
create index if not exists arcade_challenges_exp on public.arcade_challenges(expires_at desc);
create index if not exists arcade_challenges_by on public.arcade_challenges(by_player);
create index if not exists arcade_challenge_runs_player on public.arcade_challenge_runs(player_id);
alter table public.arcade_challenges enable row level security;
alter table public.arcade_challenge_runs enable row level security;
revoke all on public.arcade_challenges, public.arcade_challenge_runs from anon, authenticated;

create or replace function public._arc_ch_json(c arcade_challenges,p_me uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
 select jsonb_build_object('code',c.code,'game',c.game,'seed',c.seed,
  'by',(select coalesce(hbnf_name,name) from arcade_players where id=c.by_player),'mine',c.by_player=p_me,
  'exp',(extract(epoch from c.expires_at)*1000)::bigint,'open',c.expires_at>now(),
  'runs',coalesce((select jsonb_agg(jsonb_build_object('name',coalesce(p.hbnf_name,p.name),'score',r.score,'opp',r.opp,'done',r.done_at is not null,'me',r.player_id=p_me)
      order by (case when c.game='pong' then r.score-coalesce(r.opp,0) else r.score end) desc nulls last, r.done_at)
    from arcade_challenge_runs r join arcade_players p on p.id=r.player_id where r.challenge_id=c.id),'[]'::jsonb)) $$;

create or replace function public.arcade_ch_create(p_device text,p_name text,p_game text,p_seed bigint,p_score integer,p_opp integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players; c arcade_challenges; abc constant text:='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; k text; i int;
begin
 if p_device is null or length(p_device) not between 6 and 40 then return jsonb_build_object('error','device'); end if;
 if p_seed is null or p_seed not between 1 and 4294967295 or p_score is null or p_score not between 0 and 1000000 then return jsonb_build_object('error','bad'); end if;
 pl:=_arc_player_for(p_name);
 if pl.id is null then return jsonb_build_object('error','name'); end if;
 select * into c from arcade_challenges where by_player=pl.id and game=p_game and seed=p_seed and expires_at>now();
 if c.id is null then
  if (select count(*) from arcade_challenges where device_id=p_device and created_at>now()-interval '1 day')>=30 then return jsonb_build_object('error','rate'); end if;
  loop
   k:=''; for i in 1..6 loop k:=k||substr(abc,1+floor(random()*length(abc))::int,1); end loop;
   exit when not exists(select 1 from arcade_challenges where code=k);
  end loop;
  insert into arcade_challenges(code,game,seed,by_player,device_id) values(k,p_game,p_seed,pl.id,p_device) returning * into c;
  insert into arcade_challenge_runs(challenge_id,player_id,device_id,score,opp,done_at) values(c.id,pl.id,p_device,p_score,p_opp,now());
 end if;
 return jsonb_build_object('ok',true,'ch',_arc_ch_json(c,pl.id));
end $$;

-- One attempt per player: the row is claimed before the game starts, so quitting cannot re-roll the same seed.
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
 if me is null then select player_id into me from arcade_challenge_runs where challenge_id=c.id and device_id=p_device order by started_at desc limit 1; end if;
 return jsonb_build_object('ok',true,'ch',_arc_ch_json(c,me));
end $$;

-- Open challenges, the caller's own (kept 14 days after expiry) and the one named by a share link.
create or replace function public.arcade_ch_list(p_name text,p_code text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid; h text:=_arc_resolve(p_name);
begin
 select id into me from arcade_players where merged_into is null
   and (name_key=lower(trim(coalesce(p_name,''))) or (h is not null and lower(hbnf_name)=lower(h))) limit 1;
 return jsonb_build_object(
  'list',coalesce((select jsonb_agg(_arc_ch_json(c,me) order by c.created_at desc) from (
     select * from arcade_challenges c0 where c0.expires_at>now()-interval '14 days'
       and (c0.expires_at>now() or c0.by_player=me or exists(select 1 from arcade_challenge_runs r where r.challenge_id=c0.id and r.player_id=me))
     order by created_at desc limit 30) c),'[]'::jsonb),
  'link',(select _arc_ch_json(c,me) from arcade_challenges c where c.code=upper(coalesce(p_code,''))));
end $$;

revoke all on function public._arc_ch_json(arcade_challenges,uuid) from public, anon, authenticated;
grant execute on function public.arcade_ch_create(text,text,text,bigint,integer,integer), public.arcade_ch_start(text,text,text),
  public.arcade_ch_finish(text,text,integer,integer), public.arcade_ch_list(text,text) to anon, authenticated;
-- Rollback: drop functions arcade_ch_create, arcade_ch_start, arcade_ch_finish, arcade_ch_list, _arc_ch_json;
-- drop tables arcade_challenge_runs, arcade_challenges. Widened constraints and game list can stay.
