# HBNF continuation

State: Shared player-account foundation on `shared-accounts-foundation-20261221`; no production deployment or schema/player writes.

Artifacts: tag correction `d18d8760d54b08fdab44cdf0190ccbbb9956a4c7`; tested no-row/confirmed/untagged/finalized/error cases; unapplied `mc_v3/sql/20261221_shared_account_claims_foundation.sql`. Existing UUID tables have RLS/no direct policies; legacy SECURITY DEFINER tag/admin RPCs remain anon/auth executable. Claims are own pending only until trusted review.

Open: cross-project persistent auth, reviewed approval route, Edit Profile, safe historical links, LR/D&U/Cart, rendered mobile/desktop acceptance.

Constraints: preserve UDisc scoring; no identity matching by name alone; no production data/schema writes or deployment; Andrew owns acceptance.

Next: pass preflight and hosted PR gates; then obtain owner acceptance before merge/deploy.
