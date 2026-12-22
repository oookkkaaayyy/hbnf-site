# Handoff: Layout history automation (2026-12-22)

## What is live
- Worker `hbnf-week-layouts` (Cloudflare, cron every 15 min). For each played week in league_state.glow.weeks it reads the UDisc event `.data`, decodes the 18 holes, and upserts `public.hbnf_week_layouts`. Weeks with no event or no players are deleted from that table.
- Worker secret: `SUPABASE_SECRET_KEY` (value kept only in Cloudflare, not in repo or memory).
- Table `public.hbnf_hole_names` (ID to hole name lookup). Seeded from `positions.json` on each worker run. Unknown UDisc IDs are flagged in `unnamed_holes`.
- Table `public.hbnf_week_layouts`: per-hole `page_label` and `label_source` added for 2026-11-17, 2026-11-24, 2026-12-08, 2026-12-15.

## Hole-name sources (all 18 holes named for those four weeks)
- 2026-12-15: UDisc layout page 150408 (read in Mac bridge browser).
- 2026-11-17, 2026-11-24: owner guides in `data/glow/stats/layouts.json`.
- 2026-12-08: HBNF site round view, holes 1 to 11 and 13 to 17. Hole 12 by tee/basket ID match to the Nov guides. Hole 18 from owner correction ("to Practice 1").

## Rules learned
- The UDisc layout page (150408) is edited in place. Its labels show the current version only. Do not use it for past weeks.
- UDisc tee and basket IDs are stable within a layout version. A pair match (tee ID plus basket ID) identifies the same hole across weeks.
- Each new hole ID needs one name entry. This is a one-time step, not a schedule.

## Not done (next session)
1. Rebuild Layout Builder data (`app/public/hbnf-holes/studio/studio.js`, local-roots repo) from `hbnf_week_layouts` and `hbnf_hole_names`. The builder currently reads static files (`hole_encyclopedia.json`, `rounds.json`, `positions.json`, `geo.json`) built by `scripts/glow/build_hole_stats.py` and `scripts/mc/build_holedata.py`.
2. Switch History ("Past layouts", `histHtml` and `histDetail`) to the new data.
3. Log in INVENTORY, SESSION_LOG and LEDGER. Run `npm run preflight` before merge. Local Roots main merge = live deploy, so use a PR and browser-test first.
4. Re-check 2026-12-22 after the owner updates UDisc and the round is played.
