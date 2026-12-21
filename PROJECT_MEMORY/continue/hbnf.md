# HBNF continuation

## State
Shared player-account foundation is on `shared-accounts-foundation-20261221`. No production deployment or schema/player writes.

## Artifacts
Tag correction `d18d8760d54b08fdab44cdf0190ccbbb9956a4c7`; Node regression coverage passed. Unapplied claim SQL: `mc_v3/sql/20261221_shared_account_claims_foundation.sql`. UUID tables have RLS/no direct policies; legacy SECURITY DEFINER tag/admin RPCs are anon/auth callable. Claims permit own pending only; trusted review needed.

## Open
Persistent cross-site auth, reviewed approval, Edit Profile, historical identity links, LR/D&U/Cart and rendered mobile/desktop acceptance.

## Constraints
Keep UDisc scoring; no name-only linking, production writes or deploys. Andrew owns acceptance.

## Next step
Pass preflight and hosted checks; request owner acceptance before merge/deploy.
