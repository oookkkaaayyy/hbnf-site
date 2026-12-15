# Continue: hbnf
Updated: 2026-12-15 PT. Authority: LEDGER.md section 1; handoffs/QUICK_ROUND_CLAUDE_HANDOFF_20261214.md (acceptance test).

## State
- Quick Round tray on the HBNF main site (served by Worker hbnf-arcade). Owner rejected Version b96418c8-1889-4dde-b089-079b21fd75aa on 2026-12-14 (duplicate choices, basket Clear wrapping on phone).
- PR #990 (main ac520ba, 2026-12-14 18:34 PT) resolves `mg.m` aliases before dedup in `mergeStudioRefs` and uses a 5-column `.qrn-pair` grid. Live as Version 68d7fe1f-1d8f-4d3d-a0fc-8dfb77167d38 (Cloudflare API upload 18:30 PT; deployment list read 2026-12-15 shows it at 100 percent). No regression fixture and no layout guard run. Owner acceptance pending.

## Artifacts
- Source: `mc_v3/site/me.js` (`qrNative`, `mergeStudioRefs`, `label`, `qrMapDraw`, `.qrn-pair` CSS).
- Build and ship: `scripts/deploy/arcade.sh` (dry run default; `--production` or `npm run deploy:arcade:production` ships only after the layout guard passes, installs the guard browser itself, and prints Version and rollback ids). Production needs a Mac terminal with `wrangler login` or a CLOUDFLARE_API_TOKEN; cloud sessions cannot run the guard. Never read `mc_v3/games/dist/worker.js`.

## Open
1. Owner phone acceptance of 68d7fe1f against the handoff acceptance test.
2. Deterministic regression check (no duplicate options; Parking Lot and Practice 1 once; Clear stays beside its select at 390 px) before any further Quick Round release.

## Constraints
- `Hole N` is a sequence slot, never a course-hole filter; every row gets the complete ordered pad and active-basket lists; custom Layout Builder names and positions are real data.
- Do not mutate course-reference rows or saved Quick Round state. Rollback target: Version b96418c8.

## Next step
Wait for Andrew's device result on 68d7fe1f. If it fails, build check 2 first, then fix from the canonical reference model and ship with `scripts/deploy/arcade.sh --production`.
