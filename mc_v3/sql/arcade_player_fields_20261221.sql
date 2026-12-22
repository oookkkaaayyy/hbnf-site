-- Player-editable profile fields (2026-12-21). Additive. Rollback at the bottom. Not applied to production yet.
-- udisc_name: UDisc username. display_name: name shown across HBNF sites. tag_number: standing tag, any day.
alter table public.arcade_players add column if not exists udisc_name text;
alter table public.arcade_players add column if not exists display_name text;
alter table public.arcade_players add column if not exists tag_number integer;

drop function if exists public.arcade_update_profile(text,text,text);

-- Save the player's own fields. Only the player linked to this device can change them.
create or replace function public.arcade_update_profile(p_device text, p_display text, p_udisc text, p_tag integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare pl arcade_players;
        d text:=nullif(regexp_replace(trim(coalesce(p_display,'')),'\s+',' ','g'),'');
        u text:=nullif(regexp_replace(trim(coalesce(p_udisc,'')),'\s+',' ','g'),'');
begin
 if p_device is null or length(p_device)<6 or length(p_device)>40 then return jsonb_build_object('error','device'); end if;
 if d is not null and length(d)>40 then return jsonb_build_object('error','display'); end if;
 if u is not null and (length(u)>40 or u !~ '^[A-Za-z0-9][A-Za-z0-9 ._-]*$') then return jsonb_build_object('error','udisc'); end if;
 if p_tag is not null and (p_tag<1 or p_tag>999) then return jsonb_build_object('error','tag'); end if;
 select p.* into pl from arcade_devices dv join arcade_players p on p.id=dv.player_id where dv.device_id=p_device and p.merged_into is null;
 if pl.id is null then return jsonb_build_object('error','no_player'); end if;
 update arcade_players set display_name=d, udisc_name=u, tag_number=coalesce(p_tag, tag_number) where id=pl.id returning * into pl;
 return jsonb_build_object('ok',true,'display_name',pl.display_name,'udisc_name',pl.udisc_name,'tag_number',pl.tag_number,'name',pl.name,'hbnf_name',pl.hbnf_name);
end $$;

-- Rollback (only to undo this change):
-- drop function if exists public.arcade_update_profile(text,text,text,integer);
-- alter table public.arcade_players drop column if exists tag_number;
-- alter table public.arcade_players drop column if exists display_name;
-- alter table public.arcade_players drop column if exists udisc_name;
