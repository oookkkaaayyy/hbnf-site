# HBNF continuation

## State
Draft #1044 HBNF and #512 Local Roots; not deployed. Branch includes main `192c111c`.

## Artifacts
`shared-accounts-foundation-20261221`; migration `mc_v3/sql/20261221_shared_account_claims_foundation.sql`; profile `player-account.html/js`; tests `scripts/test-player-account.mjs`, `scripts/test-tag-challenge.mjs`.

## Open
Live migration/RPC, SSO identity and a permanent no-cost SSO path remain unverified. Exact PR head `a5f2ce2` was rendered in a no-cost, nonproduction raw.githack preview at desktop size: signed-out heading, persistent sign-in explanation, email field and link button were visible. Mobile viewport acceptance remains open because the connected remote Chrome surface did not expose viewport emulation. No email was sent, auth configured, deployment or production data changed. OAuth Server is free only during beta.

## Constraints
No deploy/config/player writes/cost/name-only links. UDisc scores. One existing tag authority; trusted reviewer correction checks approval, role, revisions and availability, then calls existing setter. Glow confirms every round, including forgotten tags. Andrew accepts.

## Next step
Use a true mobile viewport preview, then resolve a permanent no-cost SSO/provider path and verify identity payload plus live schema/RPC in an isolated nonproduction environment. Keep #1044 draft; do not configure production auth, deploy or write player data.

## Durable records
Andrew requires continuous PROJECT_MEMORY records for cross-chat resumption. See 2026-12-21 DECISIONS, SESSION_LOG, INVENTORY.
