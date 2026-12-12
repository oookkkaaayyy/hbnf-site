# Quick Round (Layout Builder feature), design + status (2026-12-11)

Owner request: a way to play a few glow holes on a random night (pre-set or built on the fly), with scores/map/layout showing on the existing live view everywhere it currently shows, but NEVER feeding player season/stats. Priority is speed: tap to select players, tap the map to place a pad/basket, tap-and-hold or "use my location" to drop a brand-new spot.

Owner answers (2026-12-11, asked before building since these decide the schema), followed exactly:
- Scoring is manual tap-entry only. UDisc may still be running in parallel to "log" activity with scoring off, but Quick Round never talks to UDisc.
- A tapped/held-down new tee or basket spot is staged for owner review, not auto-added. The system pre-populates a suggested name following positions.json's established conventions.
- Every Quick Round is saved by default and browsable later, no manual naming step: title is date-first then players, for sorting.

## Backend (Supabase project phcpbvuqibyarpfrftgx) - LIVE, unchanged since first built

- `hbnf_course_reference_points` - static snapshot of tee/basket coordinates (seeded from positions.json), used only for nearest-hole naming suggestions.
- `hbnf_quick_rounds` - one row per round: id, round_date, started_at/updated_at, status (live/finalized), players jsonb, holes jsonb, scores jsonb, hole_count/total_feet/total_par (computed server-side), stats_excluded (always true, not exposed). Never read by `hbnf_ingest_round_v1` or any season/stats function.
- `hbnf_pending_locations` - one row per tapped/held new spot: kind, lat/lon, suggested_name, nearest_hole, nearest_dist_ft, status (pending/approved/rejected), source_quick_round_id.
- Functions (SECURITY DEFINER, EXECUTE granted to anon/authenticated): `hbnf_nearest_reference_point`, `hbnf_pending_location_suggest`, `hbnf_pending_location_create` (stages a new spot; naming convention: within 60ft of an existing basket cluster suggests "<hole> New", for a tee suggests "<nearest hole> Temp by <hole of nearest ref point>"), `hbnf_pending_location_decide` (on approve, inserts into `hbnf_studio_pins`, so Layout Builder's existing `pullPins()`/`applyPins()`/`targets()` picks it up automatically as a real selectable position), `hbnf_quick_round_upsert` (single write path, computes hole_count/total_feet/total_par on every save).

## UI - BUILT AND PUSHED, PR open, not merged

local-roots PR #466 (branch `quick-round-foundation-20261211`, commits `e1e5e4d` + `15c06de`): https://github.com/oookkkaaayyy/local-roots/pull/466

Added to `app/public/hbnf-holes/studio/studio.js` and `index.html` (studio.js read in full first, per OWNER_RULES, before any edit):
1. **Quick Round tab** (new `st.view === 'quick'`): player chips/add, "+ Add Hole" flow picking tee then basket from nearby `hbnf_course_reference_points` markers on the map, or "Tap the map" / long-press (map `contextmenu`) / "My location" to stage a brand-new spot via `hbnf_pending_location_create`. Hole list with Par 3/4/5 chips and remove. Manual score-entry table (holes x players). "Finish round" marks it `finalized`. Every change auto-saves (debounced) via `hbnf_quick_round_upsert`, and the in-progress round is cached in `localStorage` so it resumes after a refresh.
2. **Owner review queue**: new "Quick spots" section in the existing Course tab (`st.pf === 'qpend'`), listing `hbnf_pending_locations` with status `pending`, pre-filled editable name, Approve/Reject buttons wired to `hbnf_pending_location_decide`.
3. **Browse past rounds**: a segmented Play/Past-rounds toggle inside the Quick Round tab (not a new page, per the standing "no new pages" rule) listing `hbnf_quick_rounds` (date, player names, hole count, feet, par, in-progress flag); tapping a live one resumes it, a finalized one opens a read-only detail view.

Verified via `node scripts/layout_guard/guard.mjs --site studio --fast --no-shots` (serves the local-roots clone directly, no deploy needed): the branch produces the exact same 979 pre-existing failures as `main` (grip-spacing/tap-target issues in the unrelated drag-to-reorder feature, #465) - zero new regressions. One real regression was caught and fixed in the same pass: the new "Quick Round" tab label wrapped to two lines on iPhone 390; shortened the visible label to "Quick" with `aria-label="Quick Round"` kept for accessibility.

## NOT done: live-view wiring (honest status: NOT READY FOR GRADING)

The shared live map/board code (`mc_v3/site/holemap.js` / `board.js`, read in full this session) draws any hole with the shared `M.hole()`/`M.pin()`/`M.base()` primitives, but the single entry point hosts call every tick, `M.sync(i)`, is hard-wired to fetch a layout from the UDisc-scraping worker (`hbnf-udisc-layout.azworker.workers.dev`) by a UDisc `event` string. Quick Round has no UDisc event by design (owner's explicit answer), so it cannot feed into `M.sync` as-is. Two options, not yet decided or attempted:
  (a) Modify `M.sync`/`getLayout` to also accept a non-UDisc "quick round" source - touches the single shared production code path every current live round's map/leaderboard uses everywhere (hbnightflyers.com, Mission Control). Higher risk; any mistake here is visible on every live round, not just Quick Round.
  (b) Build a small parallel renderer that draws a live Quick Round directly with `M.base`/`M.hole`/`M.pin`/`M.relColor` without going through `M.sync` at all. Lower risk, but is a second code path, in tension with the owner's explicit "single source of truth, no parallel versions" rule.
`window.HBLive()` (referenced by `M.sync` as "is a round currently live") was not located this session - its implementation must be found first, since it governs how any host currently decides a round is live.

This is the one deliberately deferred piece. It was not rushed into the shared map code without first finding `HBLive()` and deciding (a) vs (b) carefully, per the owner's "shitty, unusable builds are fundamentally unacceptable" rule - a wrong move here risks breaking the live map for every real round, not just Quick Round.

Next session: locate `window.HBLive()`, decide (a) vs (b) (default to (b) unless owner says otherwise, since it cannot touch the shared path every live round depends on), implement, verify against a live test round, then update LEDGER/DECISIONS/SESSION_LOG and merge PR #466.
