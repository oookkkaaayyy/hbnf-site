# Continue: hbnf
Updated: 2026-12-16 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1004 deployed (Version 70839393); edge readback passed, Arcade readback confirmed live at `/arcade/me.js` (earlier gap was a wrong-host check, not a deploy failure).
- #1005 (unified-operations-foundation-20261216, HEAD 1eccb17): live score-slot feed wired into the Glow map, real cross-card basket pull-safety replaces the fail-closed stub, a live-breaking dangling `free()` call fixed, pad pull-safety dropped (tee pads are semi-permanent markers now, owner setup change). Full `guard:layout --full` clean for this diff (failures confined to unrelated pre-existing mc/round Quick Round findings). Ready to merge via Arcade Actions.
- Jose Salcedo/Pepe alias merge done live (DECISIONS L504); no app change needed.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- New RPC `hbnf_glow_live_slots_v1`: `mc_v3/sql/glow_live_slots_20261216{,_test,_rollback}.sql`
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-holemap-progression.mjs` (40 assertions)

## Open
Merge #1005. Then in order: event physical tag confirmation (incl. no-tag players); real payouts from entry-fee/division fields (`hbnf_matrix_feed_v2`'s `pool:=paid*7` is observation-only, not policy); discreet organizer controls; mobile tap race; rehearsal/release.

## Constraints
UDisc sole official scoring; no API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, added cost/external messages. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
Merge #1005 (preflight clean, guard clean), deploy via Arcade Actions, then tag confirmation -> payouts -> organizer controls -> tap race -> rehearsal/release. No restart of completed work.
