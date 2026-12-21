# HBNF continuation

## State
Account foundation on existing draft PR #1044; production unchanged.

## Artifacts
Tuesday Glow fix and tests pass. Claims migration is unapplied. Reviewer endpoint requires trusted Supabase app_metadata role hbnf_account_reviewer and updates only pending claim rows; no role configured or function deployed.

## Open
Shared persistent sign-in, user profile editing, verified historical links, LR/D&U/Cart, and rendered mobile/desktop acceptance.

## Constraints
UDisc stays scoring surface. No production writes/deploys or name-only linking. Andrew owns acceptance.

## Next step
Complete preflight and hosted checks; keep endpoint unmerged/un deployed until reviewer identity and auth flow are verified.
