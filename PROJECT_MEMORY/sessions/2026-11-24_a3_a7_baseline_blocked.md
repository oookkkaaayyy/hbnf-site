# 2026-11-24 A3 to A7 session (Claude.ai, device_bash on the Mac, computer control for Wi-Fi, no Claude Code)

Read: START_HERE, OWNER_RULES, HANDOFF_PROTOCOL, handoffs/NEXT_SESSION, PR 207 note. Cart now runs g80h. Rollback g79c.

## Access
- ~/g28_build and ~/local-roots granted after Andrew's explicit full-access statement (first request was denied by the classifier). Build: rsync ~/g28_build/W to $HOME/b/W2 in the device_bash VM, copy g79_src usermod + hbnf_structure.h, patch -p0 wled00/FX.cpp < FX_g79a.patch, `pio run -e hbnf_elite_slim2` (about 15 to 95 s). g79c rebuilt from source has the identical size (1,396,880 B) as the flashed g79c.
- OTA: `curl -H "Expect:" -F update=@bin http://192.168.77.10/update` (without the Expect header curl can return 100). AR cfg (AGC 0, gain 20, squelch 3, scale 0) persisted across OTA.
- Opal reboot drops the Mac onto Frontier3920 (twice this session, about 03:28 and 03:55 PT). Fix: System Settings > Wi-Fi > HBNF-Cart > Connect. Done via computer_app_ax_find title Connect + computer_app_click element_index (coordinate clicks were intercepted by a ChatGPT window).

## Built and flashed (all in work/elite_618wl_prep/src_g27/matrix_elite_<id>_candidate.bin; source in work/matrix_tuning/g75/g80_src)
| id | bytes | sha256 (12) | content |
|---|---|---|---|
| g79c | 1396880 | 94fc5b7457e6 | rollback |
| g80a | 1398560 | f94ed6948000 | A3 grid-free graded onset envelopes (kick centre bloom, snare edge flash, hat tick, additive lift for dark kernels, graded hat sparkle with no vibe gate), A7 activity-driven contrast dip, A5 continuous look (MusicReader softmax weights drive stage look params, no 60 s vibe gate, no 22 s hold), novelty-triggered Auto scene change (>=12 s apart) with 150 s fallback instead of 55 s dwell |
| g80b | 1398672 | 684c23d87521 | g80a + kernel 16 fast sin/cos, kernel 19 coarse noise grid (REGRESSED kernels 27 and 12 to 16 to 21 fps) |
| g80c | 1398672 | 8736d051e9b3 | g80b + lower activity thresholds |
| g80d, g80e | | | always_inline / noinline wrapper variants, still regressed |
| g80f | 1399408 | ee7d4cade18e | g80c + pnoise `noinline`: fixes the regression; silent fps 27=32, 1=33, 12=34, 7=39, 16=41, 19=42 |
| g80g | 1399984 | ec20145a1430 | pnoise O3: worse (kernel 1 at 21 fps, 12 at 18). Do not use |
| g80h | 1399408 | 3b742d0ae0cb | g80f + stronger contrast (CO 0.20/0.34/0.46/0.42/0.18). LIVE |
- Lesson: adding code to ANIMartRIX.h changed GCC inlining of pnoise and slowed kernels 27, 12 and 1 by up to 20 ms. Keep pnoise noinline; re-measure silent fps for 1, 12, 27 after any ANIMartRIX.h edit. IRAM_ATTR on pnoise fails to link (l32r literal placement).

## Measurements (silent replay, lat4.py = lat3.py plus snare kind and per-channel detect field)
Frame rate, silent, g79c to g80h: kernel 16 26 to 41, kernel 19 23 to 42, kernel 7 31 to 39, kernel 1 33 to 32 to 33, kernel 27 33 to 32 to 33. Under the kick pattern kernels 1 and 27 run 29.6 to 30.3 fps (g79c: 32.1 and 31.2 under the same pattern): about 1.5 fps short of the g79c figure and at the 30 fps line. Open.
Onset to luminance, g80h, hits answered out of 7 and median ms (cart frame time, add about 16 ms LED tx; lat metric is noisy: clock-offset estimate and 1.0 luminance threshold):
| kernel | kick | snare | hat |
|---|---|---|---|
| 7 | 5/7, 57 | 6/7, 50 | 3/7, 29 |
| 16 | 5/7, 61 | 2/7, 112 | 6/7, 46 |
| 19 | 2/7, 136 | 6/7, 39 | 3/7, 56 |
| 1 | 5/7, 45 | 4/7, 53 | 2/7, 146 |
| 27 | 3/7, 43 | 1/7, 290 | 5/7, 69 |
Direct frame dump on kernel 19 (g80c) shows the kick lifting luminance from 43 to 94 to 125 at the onset frame and decaying in about 12 frames, so some None entries are metric artifacts, not missed responses. Idle luminance 48 vs 43 between onsets (g80c contrast about 10 percent; g80h raises it).
Per-channel lead (A4): kick, snare and hat medians 40 to 60 ms in the cleaner runs, within one frame (26 ms) of each other; no channel delay applied (all leads 0). A4 is therefore only partly done: spatial choreography (centre bloom, edge flash, global tick) is in; measured-lead alignment is not implemented.

## Status of A3 to A7
- A3 in g80h (grid-free graded flashes); needs a clean per-onset audit on real music.
- A4 spatial choreography in; lead alignment not.
- A5: continuous look weights and novelty-driven scene change in; verified only that it builds and runs, not Auto behaviour on music (needs audible playback; Andrew must approve and set conditions: quiet room, normal talk-over level, about 10 minutes).
- A6: kernels 16 and 19 now 41 and 42 fps; reactivity floor improved but not proven on all onsets; 1 and 27 at 29.6 to 30.3 under load.
- A7 contrast in g80h; effect not yet re-measured.

## Entries to append (a git-capable session applies these verbatim; the GitHub tool here replaces whole files only)
DECISIONS.md:
`2026-11-24 04:20 PT | cart | Andrew granted full access to all files on the computer; Claude built g80a to g80h from ~/g28_build/W and flashed g80h (A3 graded onset flash, A7 contrast, A5 continuous Auto look and novelty scene change, kernel 16 and 19 speedups, pnoise noinline) | sessions/2026-11-24_a3_a7_baseline_blocked.md | rollback g79c (OTA, curl -H "Expect:") | audible Auto verification with Andrew`
SESSION_LOG.md:
`2026-11-24 | Claude.ai matrix audio | g80h live on cart; scores in sessions/2026-11-24_a3_a7_baseline_blocked.md; source work/matrix_tuning/g75/g80_src; open: A4 lead, Auto on music, kernels 1 and 27 fps under load, PR 203, PR 195 | next: audible test with approval`
LEDGER.md (cart lane): firmware g80h live (was g79c); AR cfg unchanged; Opal reboot drops Mac to Frontier3920.
INVENTORY.md and WHERE_THINGS_ARE.md: rows for matrix_elite_g80a..h_candidate.bin (above), work/matrix_tuning/g75/g80_src (usermod_hbnf_foundation_v1.cpp, hbnf_structure.h, ANIMartRIX.h, patch1..3.py), lat4.py, g80h_scores.txt, elite_cfg_pre_g80a.json.
