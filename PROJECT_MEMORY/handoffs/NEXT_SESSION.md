# NEXT SESSION HANDOFF (rewritten 2026-11-24)

Read first: START_HERE.md, OWNER_RULES.md, sessions/2026-11-24_a3_a7_baseline_blocked.md. LEDGER, DECISIONS, SESSION_LOG, INVENTORY and WHERE_THINGS_ARE already carry the 2026-11-24 entries (PR 210).

## State
- Cart 192.168.77.10 runs g81e (same size as g81d; treat as g81d), work/elite_618wl_prep/src_g27/matrix_elite_g81e_candidate.bin. Rollback g79c (sha prefix 94fc5b7457e6) via OTA: `curl -H "Expect:" -F update=@<bin> http://192.168.77.10/update`.
- Choreography is kernel-specific and quieter (answer to the "generic and flat" concern): hash of kernel id picks shape, origin and amplitude. Not yet judged visually or on music.
- Silent fps: k7 43, k16 27, k19 31, k1 35, k27 34. g81b/c had k16 and k19 at 43 but k1 near 23. Layout-sensitive: any ANIMartRIX.h edit shifts per-kernel fps.
- Build: rsync ~/g28_build/W to $HOME/b/W2 in the device_bash VM, copy work/matrix_tuning/g75/g80_src files in, `pio run -e hbnf_elite_slim2`. Re-measure silent fps for kernels 1, 7, 12, 16, 19, 27 after any edit.
- Tools: lat3.py, lat4.py in work/matrix_tuning/g75. Opal reboots drop the Mac to Frontier3920: reconnect HBNF-Cart in System Settings.

## Open items in order
1. A5 Auto on real music: needs audible playback. Tell Andrew first: quiet room, normal talk-over level, about 10 minutes, no other audio.
2. Kernels 16 and 19 below 30 fps (and 21 near 30) without dropping kernels 1 and 27 below 30.
3. A4 lead alignment (channels within a frame today; none applied).
4. PR 203 (g78) merge; PR 195 conflicts; PR 210 merge.
