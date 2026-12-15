# Continue: hbnf
Updated: 2026-12-15 PT. Authority: LEDGER.md section 1; DECISIONS 2026-12-15 (scoring on the main screen); handoffs/QUICK_ROUND_CLAUDE_HANDOFF_20261214.md.

## State
- Live: hbnf-arcade Version 68d7fe1f (PR #990). Rollback b96418c8.
- Built, not deployed: branch `quick-round-scorecard-20261215`. One canonical pad and basket model (`QRM` in me.js) shared by selects and tray map; tray is setup only (players, holes, map, Score round); while a round is live the home Live card is a scorecard (leader first, current hole stepper, totals, hole nav, Edit round, Finish round). Lost commit e21dcc3 used only as evidence.
- Checks: `node scripts/test-quick-round.mjs --model` passes; page logic passed in a jsdom harness; the Playwright journey (iPhone, iPad, desktop) has not run because cloud sessions have no browser and no Mac access.

## Artifacts
- Source: `mc_v3/site/me.js` (`QRM`, `qrStore`, `qrNative`, `liveTab` scorecard `qsDraw`/`qsTap`).
- Tests: `scripts/test-quick-round.mjs` + `scripts/fixtures/quick-round-course.json`; `scripts/deploy/arcade.sh` runs the journey after the layout guard and fails closed.
- Ship from the Mac: `scripts/deploy/arcade.sh` then `npm run deploy:arcade:production`. Never read `mc_v3/games/dist/worker.js`.

## Open
1. Mac dry run (guard + journey), production deploy, live check, owner acceptance.
2. Home map follows the newest live round today, not this round by id (holemap.js ships with worker hbnf).

## Constraints
- `Hole N` is a sequence slot; every row gets the complete ordered pad and active-basket lists; custom Layout Builder names and positions are real data.
- Do not mutate course-reference rows or saved Quick Round state.

## Next step
Merge the PR, then run the two deploy commands on the Mac and check the live home page during a test round.
