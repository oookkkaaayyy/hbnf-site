-- One profile for every site and the arcade (2026-12-01). Additive. Rollback at the bottom.
alter table public.arcade_device_info add column if not exists guest boolean not null default false;
alter table public.arcade_device_info add column if not exists chosen_at timestamptz;

-- Find or create the one player record for a typed or picked name (case, spacing, aliases).
create or replace function public._arc_player_for(p_name text) returns arcade_players
language plpgsql security definer set search_path to 'public' as $$
declare nm text:=regexp_replace(trim(coalesce(p_name,'')),'\s+',' ','g'); h text; pl arcade_players;
begin
 if nm='' or length(nm)>40 then return null; end if;
 h:=_arc_resolve(nm);
 perform pg_advisory_xact_lock(hashtext('arcp:'||lower(coalesce(h,nm))));
 select * into pl from arcade_players where merged_into is null
   and (name_key=lower(nm) or (h is not null and lower(hbnf_name)=lower(h)))
   order by (name_key=lower(nm)) desc, created_at limit 1;
 if pl.id is not null then return pl; end if;
 if h is not null then nm:=h;
 elsif length(nm)<2 or length(nm)>16 or nm !~ '^[A-Za-z0-9][A-Za-z0-9 .''-]*$' then return null; end if;
 insert into arcade_players(name,name_key,hbnf_name,status,auto)
   values(nm,lower(nm),h,case when h is null then 'pending' else 'matched' end,h is not null) returning * into pl;
 return pl;
end $$;

create or replace function public.arcade_profile(p_device text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare pl arcade_players; g boolean; t timestamptz;
begin
 select p.* into pl from arcade_devices d join arcade_players p on p.id=d.player_id where d.device_id=p_device;
 select guest,chosen_at into g,t from arcade_device_info where device_id=p_device;
 return jsonb_build_object('player',case when pl.id is null then null else _arc_player_json(pl) end,
   'guest',pl.id is null and coalesce(g,false),'at',coalesce((extract(epoch from t)*1000)::bigint,0));
end $$;

create or replace function public.arcade_set_profile(p_device text,p_name text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players;
begin
 if p_device is null or length(p_device)<6 or length(p_device)>40 then return jsonb_build_object('error','device'); end if;
 pl:=_arc_player_for(p_name);
 if pl.id is null then return jsonb_build_object('error','name'); end if;
 insert into arcade_devices(device_id,player_id) values(p_device,pl.id) on conflict(device_id) do update set player_id=excluded.player_id,last_seen=now();
 insert into arcade_device_info(device_id,guest,chosen_at) values(p_device,false,now()) on conflict(device_id) do update set guest=false,chosen_at=now(),last_seen=now();
 return jsonb_build_object('ok',true,'player',_arc_player_json(pl));
end $$;

create or replace function public.arcade_set_guest(p_device text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
begin
 if p_device is null or length(p_device)<6 or length(p_device)>40 then return jsonb_build_object('error','device'); end if;
 delete from arcade_devices where device_id=p_device;  -- only the device link; scores stay
 insert into arcade_device_info(device_id,guest,chosen_at) values(p_device,true,now()) on conflict(device_id) do update set guest=true,chosen_at=now(),last_seen=now();
 return jsonb_build_object('ok',true);
end $$;

-- Save one score to the named player, whatever the device is set to when the queued score arrives.
create or replace function public.arcade_submit_for(p_device text,p_name text,p_game text,p_mode text,p_score integer,p_opp integer,p_result text,p_extra integer,p_dur integer,p_source text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players; prev uuid; r jsonb;
begin
 if p_device is null or length(p_device)<6 or length(p_device)>40 then return jsonb_build_object('error','device'); end if;
 pl:=_arc_player_for(p_name);
 if pl.id is null then return jsonb_build_object('error','name'); end if;
 perform pg_advisory_xact_lock(hashtext('arcd:'||p_device));
 select player_id into prev from arcade_devices where device_id=p_device;
 insert into arcade_devices(device_id,player_id) values(p_device,pl.id) on conflict(device_id) do update set player_id=excluded.player_id;
 r:=arcade_submit_src(p_device,p_game,p_mode,p_score,p_opp,p_result,p_extra,p_dur,p_source);
 if prev is null then delete from arcade_devices where device_id=p_device;
 else update arcade_devices set player_id=prev where device_id=p_device; end if;
 return r;
end $$;

-- "Not you?": move a score this device saved in the last 10 minutes; a null name discards it (guest).
create or replace function public.arcade_move_score(p_device text,p_id bigint,p_name text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players;
begin
 if not exists(select 1 from arcade_scores where id=p_id and device_id=p_device and at>now()-interval '10 minutes') then return jsonb_build_object('error','late'); end if;
 if p_name is null then delete from arcade_scores where id=p_id; return jsonb_build_object('ok',true); end if;
 pl:=_arc_player_for(p_name);
 if pl.id is null then return jsonb_build_object('error','name'); end if;
 update arcade_scores set player_id=pl.id where id=p_id;
 return jsonb_build_object('ok',true);
end $$;

-- Older cached pages still call arcade_register: same matching, no duplicates.
create or replace function public.arcade_register(p_device text,p_name text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players;
begin
 if p_device is null or length(p_device)<6 or length(p_device)>40 then return jsonb_build_object('error','device'); end if;
 select p.* into pl from arcade_devices d join arcade_players p on p.id=d.player_id where d.device_id=p_device;
 if pl.id is not null then update arcade_devices set last_seen=now() where device_id=p_device; return jsonb_build_object('ok',true,'player',_arc_player_json(pl)); end if;
 return arcade_set_profile(p_device,p_name);
end $$;

-- Pick list: league names plus arcade-only players who have saved a score.
create or replace function public.arcade_known_names() returns jsonb
language sql stable security definer set search_path to 'public' as $$
 with n as (
  select x as n, 0 as pri from jsonb_array_elements_text(_arc_known()->'names') x
  union all
  select p.name,1 from arcade_players p where p.merged_into is null and p.hbnf_name is null and exists(select 1 from arcade_scores s where s.player_id=p.id))
 select coalesce(jsonb_agg(n order by lower(n)),'[]'::jsonb) from (select distinct on (lower(n)) n from n order by lower(n),pri) z $$;

revoke all on function public._arc_player_for(text) from public, anon, authenticated;
grant execute on function public.arcade_profile(text), public.arcade_set_profile(text,text), public.arcade_set_guest(text),
 public.arcade_submit_for(text,text,text,text,integer,integer,text,integer,integer,text), public.arcade_move_score(text,bigint,text),
 public.arcade_register(text,text), public.arcade_known_names() to anon, authenticated;
-- Rollback: drop arcade_profile, arcade_set_profile, arcade_set_guest, arcade_submit_for, arcade_move_score, _arc_player_for;
-- restore arcade_register and arcade_known_names from pg_get_functiondef history in this folder; drop columns guest, chosen_at.
-- Previous arcade_register: returned the existing device link, else matched arcade_players by name_key only, else inserted with _arc_resolve.
-- Previous arcade_known_names: select _arc_known()->'names'.
