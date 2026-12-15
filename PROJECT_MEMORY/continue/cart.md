# Continue: cart
Updated: 2026-12-15 PT. Authority: LEDGER.md section 5 (lane paused); last verified checkpoint 2026-12-10 22:10 PT in handoffs/NEXT_SESSION_ARCHIVE_20261215.md.

## State
- Paused since the 2026-12-14 pass; resume only on Andrew's direction.
- Verified 2026-12-10: GameBridge `gb10-rearm-scan-shortcuts-r1` installed and owner-verified; Opal 12-09 reorder and `smart_reconnect=0` fix current; remote OTA through Supabase and Opal proven for Elite g164 (home Wi-Fi) and GameBridge (`hbnf_fw2.lua`); X/Y shortcuts live via `cart-shortcuts.js` on the Opal; agent watchdog cron installed with corrected threshold; captive-portal sheet disabled.

## Artifacts
- Elite pause candidate `mc_v3/firmware_g165_pause/source/fw_g165_pause_candidate.bin` (base `layers/b160_tree_20261202.tgz`, `build_candidate.sh`).
- GameBridge r4 candidate `mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/gamebridge-r4.ino.bin` SHA256 47a95f1c...; r3 rollback SHA256 80ec6982...
- Drive `gb10-actual-build-20261209.zip` id 1luT5iOlVL-8uYusSEpNgROl74CBr94q2. Handoffs: CART_GB10_SHORTCUTS_20261209.md, CART_XY_BRIDGE_PLAN_20261210.md (two steps were wrong), PHONELIVE_HANDOFF_20261211.md (music lane), `opal/README.md`.

## Open
1. UV on the Aux (SP803E) silently turns off while the UI still shows on; reported twice, not investigated.
2. Remote flashing for every device: SP803E check when powered; Opal self-update path (Andrew rejected the hands-off plan 2026-12-10 23:17 PT).
3. Pause during games: GameBridge r4 integration, OTA, install with rollback, one physical test.
4. Brightness-step and scene-cycle buttons: approved with constraints, not designed.
5. OTA over hotspot or cellular backhaul untested.
6. Six untracked scratch files in the Mac clone; Mac disk nearly full.

## Constraints
- Never install GameBridge r4 alone. Every flash has a rollback ready. No live taps beyond existing e2e tests. Underglow max during tests, "all off" when done at home. No new controller-button ideas.

## Next step
When Andrew resumes the lane: investigate item 1 (read UV state from the device versus the UI cache).
