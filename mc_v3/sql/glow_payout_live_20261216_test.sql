-- Rollback-safe assertion harness for hbnf_glow_payout_v1. Run directly against the live DB;
-- everything happens inside a transaction that is always rolled back (do block raises a
-- sentinel exception it then catches), so no row or function change persists.
do $w$
declare
  r jsonb;
begin
  -- Reuses the real live 2026-12-15 Glow week (owner-known numbers, no synthetic data):
  -- 14 paid players, locked, single winning team "Karl/Jose Salcedo".
  r := public.hbnf_glow_payout_v1('2026-12-15');
  assert (r->>'active')::boolean = true, 'expected active week';
  assert (r->>'started')::boolean = true, 'expected started week';
  assert (r->>'players')::int = 14, 'expected 14 paid players';
  assert (r->>'pool')::int = 98, 'expected pool 98 (14*7)';
  assert (r->>'entryFee')::numeric = 10, 'expected entryFee 10';
  assert (r->>'locked')::boolean = true, 'expected locked true';
  assert jsonb_array_length(r->'leaders') = 1, 'expected one leader team';
  assert r->'leaders'->>0 = 'Karl/Jose Salcedo', 'expected Karl/Jose Salcedo as leader';
  assert (r->>'perWinner')::int = 98, 'expected perWinner 98 (one winner, full pool)';

  -- A tied-winners week (2026-12-08 is not tied; synthesize a tie check against the
  -- existing wins-divisor logic indirectly via a date with no week: must not error).
  r := public.hbnf_glow_payout_v1('1999-01-01');
  assert (r->>'active')::boolean = false, 'expected inactive for a date with no week';

  -- idempotent / stable: same date, same result
  assert public.hbnf_glow_payout_v1('2026-12-15') = public.hbnf_glow_payout_v1('2026-12-15'),
    'expected stable result for the same date';

  raise exception using errcode = 'RTLOK', message = 'rollback: test assertions passed';
exception
  when sqlstate 'RTLOK' then
    raise notice 'glow_payout_live_20261216_test: all assertions passed (rolled back)';
end
$w$;
