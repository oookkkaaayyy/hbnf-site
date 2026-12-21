# HBNF continuation

## State
Draft #1044 HBNF and #512 Local Roots; not deployed. Branch includes main `192c111c`.

## Artifacts
`shared-accounts-foundation-20261221`; migration `mc_v3/sql/20261221_shared_account_claims_foundation.sql`; profile `player-account.html/js`; tests `scripts/test-player-account.mjs`, `scripts/test-tag-challenge.mjs`.

## Open
Local Roots PR #512 Cloudflare Pages preview succeeded for head `998f302`; its `/account` content rendered, though document title says `Page not found · Local Roots` (needs QA). Exact HBNF production catalog query confirmed claim table and account RPCs absent; migration remains unapplied. Browser URL policy blocked a 390px frame and forbids workaround; mobile acceptance remains open. Live migration/RPC, SSO identity and a permanent no-cost SSO path remain unverified. Exact PR head `a5f2ce2` was rendered in a no-cost, nonproduction raw.githack preview at desktop size: signed-out heading, persistent sign-in explanation, email field and link button were visible. Mobile viewport acceptance remains open because the connected remote Chrome surface did not expose viewport emulation. No email was sent, auth configured, deployment or production data changed. OAuth Server is free only during beta.

## Constraints
No deploy/config/player writes/cost/name-only links. UDisc scores. One existing tag authority; trusted reviewer correction checks approval, role, revisions and availability, then calls existing setter. Glow confirms every round, including forgotten tags. Andrew accepts.

## Next step
Correct the Local Roots page title/route if confirmed from source, then use an allowed mobile preview surface. HBNF production table/RPC behavior cannot be exercised until an isolated no-cost database exists; project currently has no branches. Resolve permanent no-cost SSO/provider and identity payload without changing production auth. Keep #1044 and #512 draft; do not write player data.

## Durable records
Andrew requires continuous PROJECT_MEMORY records for cross-chat resumption. See 2026-12-21 DECISIONS, SESSION_LOG, INVENTORY.
