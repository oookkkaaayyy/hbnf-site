# HBNF continuation

## Current truth
Draft HBNF PR #1044 and Local Roots PR #512 are the shared-player-profile work. Andrew rejected separate sign-in pages, email/password/Google requirements, and any account flow that adds routine user/admin friction.

PR #1044 commit `a9d872c` removed the rejected Supabase email/OAuth/account-claim implementation and its build/test surface. The branch now preserves:
- Tuesday Glow tag confirmation every round using the existing server-authoritative tag RPCs.
- One official tag authority and UDisc scoring.
- The shared menu showing `Profile: <name>` or `Profile: Guest`.
- Profile selection opening in place through the existing picker, not a new page.

## Identity direction
Use the already-working device identity as the same-browser base. Do not require a Google account, email, password, or Supabase Auth. The current long-lived device ID must not continue crossing unrelated domains in a URL fragment. Replace that legacy handoff with a short-lived, single-use first-party handoff before acceptance. Same-browser persistence can be made durable; recovery after browser-data deletion or device replacement is a separate optional future capability and is not required to solve the current problem.

## Verification
Mac Bridge issue #413 checks the exact pre-cleanup `me.js` implementation at PR head `9f60789c`: focused tag/account tests, full layout guard, and desktop/mobile HBNF renders with selected and Guest states. Its render evidence remains valid for `me.js` because commit `a9d872c` only removed the rejected auth/account files and restored build/test files. Receipt is pending.

## Constraints
No added cost. No production deploy, auth change, production schema/player-data write, email, or external message. Keep both PRs draft. Preserve rollback and append-only records. Andrew owns acceptance.

## Remaining gates
1. Receive and inspect Mac Bridge #413 render/test receipt.
2. Replace the legacy persistent-device URL fragment with a short-lived one-time cross-domain handoff and test it without production writes.
3. Make identity/profile status consistently visible on Local Roots and D&U in each site's native style, via PR #512.
4. Run final realistic desktop/mobile journeys and required project gates.
5. Only then present for Andrew grading.
