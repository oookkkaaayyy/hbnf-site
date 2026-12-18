# Stats Round view fix (2026-12-17)

Owner report: Round popup inconsistent across dates; map missing most dates; "with X" shows only one teammate.

## Root cause
`mc_v3/site/stats/hbprofile.js` viewRound()/paint() referenced undefined globals `window.HBMapShow`/`HBMapEV`. Map never rendered, any date. "with X" showed one arbitrary partner (exclusion logic), not the full team. Data gap: rounds before 2026-04-18 have no hole scores ever; 2026-04-18 to 2026-11-03 have scores but no `eventId` (no map possible); 2026-11-10+ have both. Real, not client-fixable.

## Fix (this PR)
`mc_v3/site/stats/hbprofile.js`: map gate `mp=!!x.eventId`; "with X" now shows full team; dead HBMapShow call replaced with real `HoleMap.attach`+`HoleMap.sync`, same shared module as round/index.html and home.

## Critical correction to this file's earlier version
Earlier text here wrongly said hbnf-edge's `patch_profile.mjs` serves hbnightflyers.com's `/profile/hbprofile.js` live and must also be patched. Verified wrong: `index.js`'s `/profile/*` route hits an EARLIER branch first — `__relay("/stats/"+path)`, which fetches `https://round.hbnightflyers.com/stats/hbprofile.js`. That endpoint is published only by `mc_v3/publish.sh`, run manually from Andrew's own Mac (needs his local key + SSH to the Opal on his LAN) — not reachable from this repo, a PR merge, or the Cloudflare API. `patch_profile.mjs`'s VIEWS/pairs are dead code for this exact path. (Separately, tonight's live edit made `patch_profile.mjs`'s pairs loop fail-soft instead of throw-and-abort-everything on one stale match — a real, independent bug, now fixed and deployed to hbnf-edge version `264364ea`, rollback `aca4e19d`.)

## Still required after this PR merges
Live hbnightflyers.com will **not** show this fix until `mc_v3/publish.sh` is run from Andrew's Mac. I cannot run it from here (LAN-only Opal SSH). Exact steps are in LEDGER / told to Andrew directly.

## Next step
Merge this PR (preflight green). Andrew runs `mc_v3/publish.sh` from his Mac on a commit including this fix, or tells Claude to walk him through it.
