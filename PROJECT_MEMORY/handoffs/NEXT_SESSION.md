# NEXT SESSION HANDOFF (rewritten 2026-11-24 about 04:25 PT)

Read first: START_HERE.md, OWNER_RULES.md, sessions/2026-11-24_a3_a7_baseline_blocked.md (all g80 data and the entries still to append to LEDGER, DECISIONS, SESSION_LOG, INVENTORY, WHERE_THINGS_ARE).

## State
- Cart 192.168.77.10 runs g80h (work/elite_618wl_prep/src_g27/matrix_elite_g80h_candidate.bin, sha256 prefix 3b742d0ae0cb). Rollback g79c (94fc5b7457e6) via OTA: `curl -H "Expect:" -F update=@<bin> http://192.168.77.10/update`.
- Build: rsync ~/g28_build/W to $HOME/b/W2 in the device_bash VM, copy work/matrix_tuning/g75/g80_src files in, `pio run -e hbnf_elite_slim2`. After any ANIMartRIX.h edit re-measure silent fps for kernels 1, 12, 27 (must stay 30 or better).
- Tools: lat3.py, lat4.py (adds snare) in work/matrix_tuning/g75. Opal reboots drop the Mac to Frontier3920: reconnect HBNF-Cart in System Settings (computer_app_ax_find Connect).

## Open items in order
1. A4 lead alignment (kick, snare, hat within a frame today; no delay applied).
2. Kernels 1 and 27 at 29.6 to 30.3 fps under audio: trim stage or kernel cost.
3. A5 Auto on real music: needs audible playback. Tell Andrew first: quiet room, normal talk-over level, about 10 minutes, no other audio.
4. Append the entries in the session note to LEDGER, DECISIONS, SESSION_LOG, INVENTORY, WHERE_THINGS_ARE (git checkout needed).
5. PR 203 (g78) merge; PR 195 conflicts.
