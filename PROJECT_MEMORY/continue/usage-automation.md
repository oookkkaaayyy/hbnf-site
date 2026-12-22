# Continuation: usage automation (all projects, Claude and ChatGPT)
Updated: 2026-12-21 17:00 PT

## State
- Goal (Andrew): minimum usage on both platforms, no recurring AI, no manual steps for him, any chat can resume.
- hbnf-site: `scripts/ship.mjs`, `Automerge: yes` PR line, packs clip themselves to budget.
- Correction: before 2026-12-21 `main` had no protection, so a red check did not block a merge. Lock pending: ruleset "main: green PRs only" not yet created. Gate test PR #1049 (red) merged on 2026-12-21 because of this and was reverted the same minute.

## Artifacts
- hbnf-site: scripts/ship.mjs, scripts/ctx.mjs, .github/workflows/memory-check.yml
- hbnf-mac-bridge: see its CHAT_BOOT.md and MAC_JOBS.md

## Open
- See Next step.

## Constraints
- hbnf-mac-bridge and good-work-cloudflare are private on the free plan: GitHub offers no branch protection there. ship.mjs is the gate.
- A merge by the Actions token does not start push workflows, so publishing paths are refused by automerge.

## Next step
- In progress in the same session; the final entry replaces this.
