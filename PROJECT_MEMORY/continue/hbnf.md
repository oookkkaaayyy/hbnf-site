# HBNF continuation

## State
Account work on existing branch; production unchanged.

## Artifacts
Glow per-round fix at `d18d8760d54b08fdab44cdf0190ccbbb9956a4c7`; Node tests pass. Unapplied claims SQL at `mc_v3/sql/20261221_shared_account_claims_foundation.sql`. Identity UUID tables have RLS/no policies; legacy SECURITY DEFINER RPCs remain anon/auth callable.

## Open
Cross-site SSO, reviewed claims, profile UI, history links, LR/D&U/Cart and rendered acceptance.

## Constraints
UDisc scoring stays. No name-only linking, production writes or deployment. Andrew accepts.

## Next step
Pass preflight; await hosted check and owner acceptance.
