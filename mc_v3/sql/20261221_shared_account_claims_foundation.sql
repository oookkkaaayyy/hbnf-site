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

commit;
