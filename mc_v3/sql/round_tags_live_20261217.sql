-- Live-site tag confirmation: reads/writes against the SAME tables and
-- authority state as the existing organizer tool (round-tags.js /
-- hbnf_round_tag_entries / hbnf_tag_authority_state). This is not a second
-- tag system: it is the one missing piece -- the live site (hbnightflyers.com,
-- arcade.hbnightflyers.com) has no path to that data at all today, so players
-- never got asked and organizers had no in-round fix. These two functions are
-- the only way the live site writes a round tag entry.

-- Read: every real participant of tonight's round, with their current
-- confirm status, even if hbnf_round_tag_entries has no row for them yet
-- (shows as 'unknown', not 'untagged' -- 'untagged' is only ever written by
-- an explicit "I don't have my tag" action, never implied by absence).
create or replace function public.hbnf_round_tag_status_v1(p_round_date date, p_event_type text default 'glow')
returns jsonb
language plpgsql stable security definer
set search_path to 'public'
as $function$
declare
  root jsonb; wk jsonb; names text[]; finalized boolean; out_rows jsonb;
begin
  if p_round_date is null or p_event_type not in ('skins','glow') then return jsonb_build_object('active',false); end if;
  select state_json into root from public.league_state where id=1;
  if root is null then return jsonb_build_object('active',false); end if;
  wk := root #> array['glow','weeks', p_round_date::text];
  if wk is null or jsonb_typeof(wk->'players') <> 'array' then return jsonb_build_object('active',false); end if;
  select array_agg(distinct public.hbnf_league_name(btrim(v)))
    into names
    from jsonb_array_elements(wk->'players') p,
         regexp_split_to_table(coalesce(p->>'name',''), '\s*[&/+]\s*') v
    where coalesce(p->>'removed','false')::boolean is not true
      and btrim(coalesce(v,'')) <> '';
  if names is null or array_length(names,1) is null then return jsonb_build_object('active',true,'rows','[]'::jsonb); end if;
  select exists(select 1 from public.hbnf_round_tag_finalizations f where f.round_date=p_round_date and f.event_type=p_event_type) into finalized;
  select coalesce(jsonb_agg(jsonb_build_object(
      'player', n,
      'status', coalesce(e.status,'unknown'),
      'tag_number', e.tag_number
    ) order by n), '[]'::jsonb)
    into out_rows
    from unnest(names) n
    left join public.hbnf_round_tag_entries e
      on e.round_date=p_round_date and e.event_type=p_event_type and e.player_key=lower(n);
  return jsonb_build_object('active',true,'finalized',finalized,'rows',out_rows);
end
$function$;
grant execute on function public.hbnf_round_tag_status_v1(date, text) to anon, authenticated, service_role;

-- Write: the one path for "I don't have my tag tonight" / an organizer
-- marking someone untagged for this round. Never touches
-- hbnf_current_tag_entries (official tag ownership survives one untagged
-- night unchanged, per owner requirement). Blocked once the round is
-- finalized, same as hbnf_verify_round_tag_v1, so it can never undo a
-- completed physical handoff. Idempotent on client_edit_id.
create or replace function public.hbnf_mark_round_untagged_v1(
  p_round_date date, p_event_type text, p_player_name text, p_client_edit_id uuid
)
returns jsonb
language plpgsql security definer
set search_path to 'public'
as $function$
declare
  v_name text := trim(coalesce(p_player_name,'')); v_key text; v_now timestamptz := clock_timestamp();
  v_authority public.hbnf_tag_authority_state%rowtype; v_finalized boolean; v_entry public.hbnf_round_tag_entries%rowtype;
begin
  if p_round_date is null or p_event_type not in ('skins','glow') or v_name='' or length(v_name)>120 or p_client_edit_id is null then
    raise exception using errcode='22023', message='invalid untagged input';
  end if;
  v_key := lower(v_name);
  perform 1 from public.league_state where id=1 for update;
  select * into v_authority from public.hbnf_tag_authority_state where id=1 for update;
  if not found then raise exception 'tag authority state unavailable'; end if;
  select exists(select 1 from public.hbnf_round_tag_finalizations where round_date=p_round_date and event_type=p_event_type) into v_finalized;
  if v_finalized then return jsonb_build_object('status','conflict','reason','handoff_required','current_revision',v_authority.revision); end if;
  select * into v_entry from public.hbnf_round_tag_entries where round_date=p_round_date and event_type=p_event_type and player_key=v_key for update;
  if found and v_entry.client_edit_id=p_client_edit_id and v_entry.status='untagged' then
    return jsonb_build_object('status','saved','idempotent',true,'entry',to_jsonb(v_entry),'current_revision',v_authority.revision);
  end if;
  insert into public.hbnf_round_tag_entries(round_date,event_type,player_key,player_name,tag_number,status,client_edit_id)
    values(p_round_date,p_event_type,v_key,v_name,null,'untagged',p_client_edit_id)
    on conflict(round_date,event_type,player_key) do update set player_name=excluded.player_name,tag_number=null,status='untagged',client_edit_id=excluded.client_edit_id;
  update public.hbnf_tag_authority_state set revision=revision+1, updated_at=v_now where id=1 returning * into v_authority;
  select * into v_entry from public.hbnf_round_tag_entries where round_date=p_round_date and event_type=p_event_type and player_key=v_key;
  return jsonb_build_object('status','saved','entry',to_jsonb(v_entry),'current_revision',v_authority.revision);
end
$function$;
grant execute on function public.hbnf_mark_round_untagged_v1(date, text, text, uuid) to anon, authenticated, service_role;
