# Work queue, 2026-11-27 (single source for next chats)

Status 13:40 PT: Supabase Data API 100% failing (522) for 15+ minutes. Opal bridge fix applied (fallback 20 s, report every 30 s). Live worker has no /api/cart-wait; PR 360 must NOT be deployed (it would add load). Close PR 360.

## Owner decisions (verbatim intent)
- Approved: deploy any fix that prevents the Supabase issue from recurring, without paid upgrades or new monthly cost.
- Approved: Claude has full access to the Mac folders HBNF and local-roots and to GitHub repos oookkkaaayyy/hbnf-site and oookkkaaayyy/local-roots.
- Declined for now: matrix music test (usage cost). g98 stays flashed unless owner asks for g96.
- Usage is very limited for four days: no continuous monitoring, one check per change.

## Queue (in order)
1. Supabase recovery: if 522 continues after load drop, pause and restore the project (no cost). Owner approval needed before pause.
2. Round start fix: mc_v3/site/dash.js start(): request timeout, reset busy, error toast, re-poll.
3. Layout Builder: merge "near pad N" into "pad N", "mod N" into "N", "short mod N" into "short N"; verify before and after in hbnf_studio_pins and hbnf_studio_state.
4. Layout Builder: public access; history rows read-only; add pads, baskets, mandos, trees (tree shapes line, no line through a tree); all points need GPS for UDisc copy.
5. Scorecard and Mission Control: current-layout map per hole with pad/basket, par, distance, average difficulty; expand-map button; matrix shows par and distance for next hole before scores.
6. Matrix: quiet-room default should be a smooth screensaver flow; music pick-up immediate.
