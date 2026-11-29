# Lane B: HBNF visual redesign, staged and NOT deployed (2026-11-29)

Status: built and screenshot-tested locally against the live site. Live edge worker hbnf-edge remains at version 5a80b63a. The production deploy was blocked by the permission classifier because the owner had not explicitly instructed this deploy in chat. Deploy awaits that instruction.

## Where the work is (Mac, not in git)
- ~/HBNF/lane_b_ui/patch/patch_home.mjs : home CSS (banner hero, header inset, 2-column grid with map + scorecards, subtle standings under scorecards, map height fix, chip grid), HOME_JS (scorecard rows become links via role=button divs), GM2 (glowmap loader, live card progress), patchHolemap (rebuild map after re-render, live-only pad/basket guidance).
- ~/HBNF/lane_b_ui/patch/patch_profile.mjs : profile views (tabs Overview/Rounds/Partners/Skins, chip grids, partner cards with NaN fixed via avgRel, scorecard round view with map, in-popup All scores view, no helper captions).
- ~/HBNF/lane_b_ui/h.mjs : Playwright harness that serves the patched files over the live site. payload.json beside the patches is the deploy payload.

## Deploy design
New hbnf-edge version with two extra modules (patch_profile.mjs, patch_home.mjs) imported by index.js. Edits to index.js: import line, inject() adds HM.HOME_CSS and HM.HOME_JS for the home page, __inner serves /glowmap.js, /hm2.css, /hm2.js (holemap fetched from round host and patched, with a fallback to the unpatched file), profile route applies PR.patchProfile once. Rollback: deploy version 5a80b63a.

## Findings
- Collapsed map root cause: .hmp had height:0 in a non-flex parent, and the map instance was not rebuilt after the page re-rendered #main.
- Partner NaN: partnerList carries avgRel, the view read rel.
- Possible data issue: home shows par as 56 for Nov 24 (Jacob O and Andrew -6, 50 strokes) while the profile pars sum to 54 (-4). Needs a check of hbstats pars.
- Live pad/basket logic: shown only when today's round has unfinished cards; keep if a card has not yet reached that hole or a later hole reuses the pad/basket.
