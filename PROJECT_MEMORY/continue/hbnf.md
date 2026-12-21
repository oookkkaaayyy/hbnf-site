# HBNF continuation

## State
Shared player-account foundation is being built on `shared-accounts-foundation-20261221` from the verified HBNF baseline. No production deployment or player-data/schema write occurred.

## Artifacts
- Tag correction commit: `d18d8760d54b08fdab44cdf0190ccbbb9956a4c7`.
- Regression tests cover authoritative Tuesday Glow status, confirmed/untagged/finalized suppression, retriable failures, and claim RLS invariants.
- Unapplied migration: `mc_v3/sql/20261221_shared_account_claims_foundation.sql`.
- Live auth metadata: arcade UUID tables have RLS on and no direct policies; anon/authenticated table grants exist; current SECURITY DEFINER tag RPCs execute for anon/authenticated. Claims do not grant write authority.

## Open
Complete hosted preflight and PR checks; inspect rendered Tuesday/player journeys; design audited approval and identity recovery; verify cross-project persistent auth for HBNF, LR, D&U, Cart without new cost; add profile editing and link historical identity records safely.

## Constraints
No production player-data changes, migrations applied, or deploys. Preserve UDisc as scoring surface. Never map an account to a player by name alone. Andrew owns acceptance.

## Next step
Review draft PR and hosted checks; do not merge/deploy until acceptance and gates.
