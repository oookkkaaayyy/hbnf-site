# Continue: hbnf
Updated: 2026-12-15 PT. Authority: LEDGER.md section 1; DECISIONS 2026-12-15 (scoring on the main screen; expiry, history and map).

## State
- Live: hbnf-arcade Version 68d7fe1f (PR #990). Rollback b96418c8.
- Merged, not deployed: PR #993 (main 29af325), scoring on the main screen.
- Built on branch `quick-round-history-20261215`: 60-minute inactivity expiry (`last_activity_at`, checked on read), History link at the tray bottom (review, edit, delete, resume), per-device edit keys, home map follows this round by id (`qrLayoutShim`).
- Merged (cloud, not deployed): PR #996, `.qrn-dots` drag icon now matches Layout Builder's bar icon, hole rows tightened. No new test failures.
- Database: migration `quick_round_history_20261215` applied with embedded checks passing. Old page code still works with it.
- Checks: SQL checks on a local copy and on the real project; jsdom page journey against real SQL; Playwright journey (iPhone, iPad, desktop) runs only on the Mac inside arcade.sh.

## Artifacts
- Source: `mc_v3/site/me.js` (`QRM`, `qrStore`, `qrNative`, `qrLayoutShim`, `liveTab`).
- SQL: `mc_v3/sql/quick_round_history_20261215{,_test,_rollback}.sql`.
- Tests: `scripts/test-quick-round.mjs`; `scripts/deploy/arcade.sh` runs it after the layout guard and fails closed.
- Ship from the Mac: `scripts/deploy/arcade.sh` then `npm run deploy:arcade:production`. Never read `mc_v3/games/dist/worker.js`.

## Open
1. Mac dry run (guard + journey), production deploy, live check, owner acceptance.
2. Edit rights live on the device that started a round; other devices see it read-only.

## Constraints
- `Hole N` is a sequence slot; custom Layout Builder names and positions are real data.
- Do not mutate course-reference rows. Never deploy hbnf-site to worker hbnf.

## Next step
Run the one Mac command from the task report, then check the live home page during a test round.
