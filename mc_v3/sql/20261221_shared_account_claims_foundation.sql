-- Shared account association foundation.
-- Claims remain unusable until a trusted reviewer verifies historical identity.
-- This migration is intentionally not applied to either production Supabase project.
begin;

create table public.arcade_account_claims (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  player_id uuid not null references public.arcade_players(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  requested_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  constraint arcade_account_claims_review_state check (
    (status = 'pending' and reviewed_at is null and reviewed_by is null)
    or (status in ('approved', 'rejected') and reviewed_at is not null and reviewed_by is not null)
  )
);

-- A player can be attached to at most one approved account. Pending claims do not
-- reserve the identity and cannot authorize profile/tag changes.
create unique index arcade_account_claims_one_approved_player
  on public.arcade_account_claims (player_id)
  where status = 'approved';

alter table public.arcade_account_claims enable row level security;
revoke all on public.arcade_account_claims from public, anon, authenticated;
grant select, insert on public.arcade_account_claims to authenticated;
grant all on public.arcade_account_claims to service_role;

create policy arcade_account_claims_read_own
  on public.arcade_account_claims for select to authenticated
  using (auth.uid() = auth_user_id);

create policy arcade_account_claims_submit_own_pending
  on public.arcade_account_claims for insert to authenticated
  with check (
    auth.uid() = auth_user_id
    and status = 'pending'
    and reviewed_at is null
    and reviewed_by is null
  );

comment on table public.arcade_account_claims is
  'Pending account-to-player identity claims. Approved only after trusted historical identity verification; no name-based auto-linking.';

create or replace function public.arcade_account_claim_candidates_v1()
returns table(player_id uuid, display_name text)
language sql stable security definer
set search_path to 'public'
as $function$
  select p.id, p.name
  from public.arcade_players p
  where p.merged_into is null and btrim(coalesce(p.name,'')) <> ''
  order by lower(p.name), p.id
$function$;
revoke all on function public.arcade_account_claim_candidates_v1() from public, anon, authenticated;
grant execute on function public.arcade_account_claim_candidates_v1() to anon, authenticated, service_role;

-- The profile reads the one existing HBNF tag authority. It does not create a
-- second per-account tag value. Only an approved account/player link can read it.
create or replace function public.arcade_account_profile_v1()
returns table(player_id uuid, display_name text, tag_number integer, tag_updated_at timestamptz, authority_revision bigint)
language sql stable security definer
set search_path to 'public'
as $function$
  select p.id, coalesce(nullif(btrim(p.hbnf_name),''),p.name), t.tag_number, t.updated_at, a.revision
  from public.arcade_account_claims c
  join public.arcade_players p on p.id=c.player_id and p.merged_into is null
  cross join public.hbnf_tag_authority_state a
  left join public.hbnf_current_tag_entries t
    on t.player_key=lower(btrim(coalesce(nullif(p.hbnf_name,''),p.name)))
  where c.auth_user_id=auth.uid() and c.status='approved' and a.id=1
  limit 1
$function$;
revoke all on function public.arcade_account_profile_v1() from public, anon, authenticated;
grant execute on function public.arcade_account_profile_v1() to authenticated, service_role;

-- Only the trusted HBNF account reviewer can change the linked player's official
-- tag. Optimistic revisions protect concurrent league edits. A tag held by a
-- different player is rejected rather than silently displaced. On success this
-- delegates to the existing tag-authority function, preserving its audit/history.
create or replace function public.arcade_account_profile_set_tag_v1(
  p_tag_number integer,
  p_expected_authority_revision bigint,
  p_expected_tag_updated_at timestamptz
)
returns jsonb
language plpgsql security definer
set search_path to ''
as $function$
declare
  v_claim public.arcade_account_claims%rowtype;
  v_player public.arcade_players%rowtype;
  v_name text;
  v_key text;
  v_current public.hbnf_current_tag_entries%rowtype;
  v_authority public.hbnf_tag_authority_state%rowtype;
begin
  if auth.uid() is null then raise exception using errcode='42501',message='sign in required'; end if;
  if not coalesce((auth.jwt()->'app_metadata'->'roles') ? 'hbnf_account_reviewer',false) then
    raise exception using errcode='42501',message='account reviewer required';
  end if;
  select * into v_claim from public.arcade_account_claims c
   where c.auth_user_id=auth.uid() and c.status='approved';
  if not found then raise exception using errcode='42501',message='approved player link required'; end if;
  select * into v_player from public.arcade_players p
   where p.id=v_claim.player_id and p.merged_into is null;
  if not found then raise exception using errcode='23503',message='linked player record unavailable'; end if;
  v_name:=coalesce(nullif(btrim(v_player.hbnf_name),''),v_player.name);
  v_key:=lower(btrim(v_name));

  if p_tag_number is null or p_tag_number<1 or p_tag_number>999999 then
    raise exception using errcode='22023',message='tag number must be between 1 and 999999';
  end if;
  perform 1 from public.league_state where id=1 for update;
  select * into v_authority from public.hbnf_tag_authority_state where id=1 for update;
  if not found then raise exception 'tag authority state unavailable'; end if;
  if p_expected_authority_revision is null or p_expected_authority_revision<>v_authority.revision then
    return jsonb_build_object('status','conflict','reason','authority_revision','current_revision',v_authority.revision);
  end if;
  select * into v_current from public.hbnf_current_tag_entries e where e.player_key=v_key for update;
  if v_current.player_key is null and p_expected_tag_updated_at is not null then
    return jsonb_build_object('status','conflict','reason','player_tag_revision','current_revision',v_authority.revision);
  end if;
  if v_current.player_key is not null and v_current.updated_at is distinct from p_expected_tag_updated_at then
    return jsonb_build_object('status','conflict','reason','player_tag_revision','current_revision',v_authority.revision);
  end if;
  if exists(select 1 from public.hbnf_current_tag_entries e where e.tag_number=p_tag_number and e.player_key<>v_key) then
    return jsonb_build_object('status','conflict','reason','tag_taken','current_revision',v_authority.revision);
  end if;
  return public.hbnf_set_current_tag_holder_v2(v_name,p_tag_number,v_current.updated_at,v_authority.revision);
end
$function$;
revoke all on function public.arcade_account_profile_set_tag_v1(integer,bigint,timestamptz) from public, anon, authenticated;
grant execute on function public.arcade_account_profile_set_tag_v1(integer,bigint,timestamptz) to authenticated, service_role;

commit;
