-- Practice rounds: stored in arcade_scores with mode='practice'. They count toward time played only.
-- Apply: replace arcade_submit with the version below (allows p_mode='practice', no rank/result).
CREATE OR REPLACE FUNCTION public.arcade_submit(p_device text, p_game text, p_mode text, p_score integer, p_opp integer, p_result text, p_extra integer, p_dur integer)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare pl arcade_players; cap int; rk int; best int; nid bigint;
begin
 select p.* into pl from arcade_devices d join arcade_players p on p.id=d.player_id where d.device_id=p_device;
 if pl.id is null then return jsonb_build_object('error','guest'); end if;
 if p_game not in ('snake','pong','breakout','tetris','flappy') or p_mode not in ('solo','cpu','vs','practice') then return jsonb_build_object('error','bad'); end if;
 cap:=case p_game when 'snake' then 400 when 'pong' then 7 when 'breakout' then 64 when 'tetris' then 2000 else 500 end;
 if p_score is null or p_score<0 or p_score>cap then return jsonb_build_object('error','score'); end if;
 if p_dur is null or p_dur<3 or p_dur>3600 then return jsonb_build_object('error','dur'); end if;
 if exists(select 1 from arcade_scores where device_id=p_device and at>now()-interval '4 seconds') then return jsonb_build_object('error','rate'); end if;
 if p_mode in ('cpu','vs') and p_result not in ('win','loss','draw') then return jsonb_build_object('error','result'); end if;
 if p_mode='practice' then
  insert into arcade_scores(player_id,device_id,game,mode,score,opp_score,result,extra,dur) values(pl.id,p_device,p_game,'practice',p_score,null,null,p_extra,p_dur) returning id into nid;
  return jsonb_build_object('ok',true,'id',nid,'practice',true);
 end if;
 select coalesce(max(score),-1) into best from arcade_scores where player_id=pl.id and game=p_game and mode=p_mode;
 insert into arcade_scores(player_id,device_id,game,mode,score,opp_score,result,extra,dur) values(pl.id,p_device,p_game,p_mode,p_score,p_opp,case when p_mode='solo' then null else p_result end,p_extra,p_dur) returning id into nid;
 select count(*)+1 into rk from (select player_id,max(score) m from arcade_scores where game=p_game and mode=p_mode group by player_id) q where q.m>p_score and q.player_id<>pl.id;
 return jsonb_build_object('ok',true,'id',nid,'best',p_score>best,'prevBest',best,'rank',rk);
end $function$;
-- Cleanup of test data (owner-authorized 2026-11-22):
-- delete from arcade_scores where device_id like 'test-%'; delete from arcade_devices where device_id like 'test-%';
-- delete from arcade_players p where not exists(select 1 from arcade_devices d where d.player_id=p.id);
