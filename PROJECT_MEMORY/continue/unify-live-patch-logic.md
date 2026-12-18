# Project: unify Stats/Profile + Home map logic (retire hbnf-edge live patching)

State: approved by Andrew 2026-12-17, not started. Phase 0 (inventory) is next.

## Why this exists
hbnf-edge (Cloudflare Worker) has accumulated at least 6 separate live
patches on top of profile/hbprofile.js and the home-screen holemap code
since 2026-11-24 (season avg, DB read cache, share-card gzip payload,
holemap variant, basket-label hotfix, the 2026-12-17 map/team-name fix).
Each patch is hand-maintained Cloudflare-only JS, edited via raw API PUT,
separate from the git-reviewed mc_v3/site/stats/hbprofile.js and
mc_v3/site/holemap.js mirrors. WHERE_THINGS_ARE.md already shows the
mirror falling behind the live patch at least once (line 69: "mirror
mc_v3/site/holemap.js still old"). This is not a one-time accident, it
is the structure's normal failure mode: every future fix to this feature
either gets applied to all 3 copies correctly, or quietly diverges.

## Goal
One authoritative copy of this logic, reviewed via normal PR workflow,
served to both hbnightflyers.com and Mission Control without a
runtime find-and-replace step. hbnf-edge should serve files, not
patch them.

## Phase 0 — Inventory and diff (cheap, do first, no live changes)
- Pull the current live hbnf-edge script (content/v2) and extract all
  patch modules in full: patch_home.mjs, patch_profile.mjs, and any
  other patch files added since the WHERE_THINGS_ARE entries above.
- Diff each patch's actual effect against git profile/hbprofile.js and
  against mc_v3/site/stats/hbprofile.js and mc_v3/site/holemap.js.
- Produce one table: for each behavior patched in, which file(s)
  currently have it, which don't, and which file should become
  authoritative for it.
- Deliverable: this file gets a filled-in diff table. No code changes.
- Est. cost: low, one focused session.

## Phase 1 — Decide the serving model (design only, needs Andrew sign-off before Phase 2)
Two real options, not yet chosen:
- A. hbnf-edge keeps fetching from this repo at request time but stops
  patching: it serves profile/hbprofile.js (and holemap.js) byte for
  byte once the repo file itself has every behavior currently living
  only in the patches. Worker becomes a thin fetch+cache proxy.
- B. Retire hbnf-edge's role here entirely; serve these files the same
  way Mission Control's are served (mc_v3/publish.sh path), so there
  is only one publish mechanism, not two.
Open question for Phase 0 to answer: why hbnf-edge patches instead of
serving the repo file today. If the cause is the worker `hbnf`
asset-drift problem (LIVE_SYNC_WARNING.md, deploy.yml disabled since
2026-11-20), option A may require first doing some of that
reconciliation. Phase 0's inventory should say whether that's true
before Phase 1 picks an option.

## Phase 2 — Migrate and verify (the expensive phase)
- Fold every behavior from the diff table into the git files.
- Update hbnf-edge to stop patching (per the Phase 1 decision), tested
  against hbnightflyers.com's actual Stats/Profile and home map pages
  on real data before the patch functions are deleted, not after.
- Delete the dead patch modules only once the git-served version is
  confirmed live and correct.
- Keep a rollback path (prior hbnf-edge version id) until confirmed
  stable across a few days of real league use.
- Est. cost: significant; scope narrows once Phase 0's table exists.

## Guardrails (standing, from LIVE_SYNC_WARNING.md and OWNER_RULES)
- Never deploy this repo directly to worker `hbnf`.
- Any hbnf-edge production write needs Andrew's explicit go-ahead at
  the time (same as every live worker write this project has done).
- No step in this project removes the November 2026 rollback path
  until the replacement is verified live.

## Next step
Run Phase 0. Report back with the diff table and an actual Phase 1/2
cost estimate before touching any live system.
