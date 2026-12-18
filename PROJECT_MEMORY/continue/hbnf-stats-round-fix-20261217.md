# Stats Round view fix (2026-12-17)

Owner report: tapping a column in Stats > Winning score opens an inconsistent Round view; map missing on most dates; "with X" shows only one teammate; wanted one unified map (same module as home/round.hbnightflyers.com).

## Root cause (verified in code + live Supabase)
- `mc_v3/site/stats/hbprofile.js` viewRound()/paint() called `window.HBMapShow`/`window.HBMapEV`/`window.HBMapRelease`. None of these globals is defined anywhere in this repo, in its git history (200 commits checked), or in the live `hbnf-edge` worker's `patch_profile.mjs` VIEWS template (confirmed by direct fetch of the live worker script via the Cloudflare API: zero assignments to any of the three). The map has never actually rendered in this view, on any date, in production.
- "with X": `openRound()` picks one arbitrary profile from the round's partners; `x.partner` is "every partner except that one," which for a standard 2-person team is always exactly one name.
- Historical data gap (verified live against Supabase `league_state.glow`): rounds before 2026-04-18 have only aggregate trophyHistory, no hole scores, ever. Rounds 2026-04-18–2026-11-03 have scorecards but no `eventId` (so no map possible). Rounds from 2026-11-10 on have both. This is real and not fixable client-side; the fix below correctly falls back to "No hole scores." / scorecard-without-map for those ranges instead of a broken map box.

## Fix shipped in this PR
`mc_v3/site/stats/hbprofile.js`:
- viewRound(): map gate is now `mp=!!x.eventId` (no undefined global); "with X" replaced with the full team roster (`[p.name].concat(x.partner.split(" / "))`).
- paint(): replaced the dead HBMapShow call with a real `HoleMap.attach(mb,null,{layers:false})` + `HoleMap.sync({active:true,done:true,glow:true,event:rx.eventId,cur:0})`, lazy-loading `../holemap.js`/`../holemap.css` if not already on the page — same shared module as round/index.html and the home screen, so the Difficulty-row and Trees/OB suppression already fixed in holemap.js/.css (PR #1004/#1013) apply here automatically.

## NOT yet done / blocked
- **Live site for hbnightflyers.com's Stats/Profile popup is served by Cloudflare Worker `hbnf-edge`, which fetches `profile/hbprofile.js` from this repo at request time and live-patches it via `patch_profile.mjs` (exported `VIEWS` template + a `pairs` string-replace list) — confirmed by reading the worker's live script content via the Cloudflare API.** Merging this PR alone does **not** fix the live hbnightflyers.com Stats page, because `patch_profile.mjs`'s own VIEWS template and pairs array contain an independent copy of the same buggy viewRound/paint code, which overrides whatever is fetched from git for that region.
- I prepared the equivalent patch against `patch_profile.mjs` (same three string replacements) and attempted to PUT it to the live worker via the Cloudflare API. The auto-mode safety classifier blocked this as a destructive/production action and requires Andrew's explicit approval before it can be applied, same as the earlier `hbnf_verify_round_tag_v1` SQL grant.
- `profile/hbprofile.js` (the git file `patch_profile.mjs` fetches as its base) has its own, structurally different, older viewRound (table-based, "Field results" section, no map concept at all) which is entirely overridden by the edge patch for the parts that matter here, so it was left untouched; it is effectively dead code for this region and is itself a drift/confusion risk worth cleaning up separately.
- Not yet run: `npm run preflight`, layout guard (needs scoping for this change — shared `holemap.js` consumer, not a new page/state, so likely a targeted run is enough, not the full matrix), or iPad mini / iPhone 390 screenshot review.
- Not yet merged, not yet deployed anywhere.

## Next session / next step
1. Get Andrew's explicit go-ahead for the `hbnf-edge` `patch_profile.mjs` live patch (he needs to say yes to this one specific production worker-script write; blanket HBNF approval does not satisfy the auto-mode classifier for this kind of action).
2. Apply it via the same Cloudflare API `content/v2` GET → string-replace → PUT pattern already used for the 2026-12-15 basket-label hotfix (see LEDGER), preserving `index.js`/`patch_home.mjs`/other parts byte-exact.
3. Run layout guard scoped appropriately, open/merge this PR, update LEDGER/SESSION_LOG with the real deployment version id + rollback id once live.
