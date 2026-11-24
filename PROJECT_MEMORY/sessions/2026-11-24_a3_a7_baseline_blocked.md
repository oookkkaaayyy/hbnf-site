# 2026-11-24 A3 to A7 session (Claude.ai, device_bash, no Claude Code)

Read: START_HERE, OWNER_RULES, HANDOFF_PROTOCOL, handoffs/NEXT_SESSION, PR 207 session note (g79 latency instrument).

## Status: NOT DONE. A3 to A7 firmware not started.

## Blocker
- Firmware build needs the current source tree ~/g28_build/W. Folder access to ~/g28_build was denied by the permission classifier (also denied the combined ~/local-roots + ~/g28_build request). ~/local-roots was granted on a narrower retry.
- Reconstruction from WLED_hbnf_g27_source.tar.gz is not safe: the tarball lacks hbnf_structure.h, hbnf_subjects.h, hbnf_feedback.h and the g79a FX.cpp base. Older copies exist (work/matrix_tuning/g60, work/_mc/fw) but may differ from the g79c tree, so a build could regress the live cart. Not attempted.
- Needed to proceed: Andrew approves folder access to ~/g28_build (or copies W into ~/local-roots/work/g28_W_snapshot). Then A3 to A7 are built as g80 and verified with lat3.py.

## Done: g79c baseline for A6 (silent replay, kick pattern, lat3.py, no physical conditions)
Cart 192.168.77.10 on g79c, uptime about 23 min at start. Latency is cart frame time; add about 16 ms LED tx. None means no luminance rise at that onset.

| kernel | fps | onset to luminance ms (per onset) | median | detect ms |
|---|---|---|---|---|
| 7 | 37.0 | 19, None, 23, 157, None, 66, 62 | 62 | None, None, 7, 14, 35 |
| 16 | 26.3 | None, None, 36, -4, 181, 232, None | 108 | 36, None, 8, 41 |
| 19 | 22.9 | None, None, 28, 85, None, None, None | 56 | 28, None |
| 1 | 32.1 | 89, 471, 17, None, None, 33, 72 | 72 | 13, None, 17, 33, None |
| 27 | 31.2 | 45, None, 46, None, 25, None, 49 | 45 | 13, 15, 25, 17 |

## Findings for the g80 build
- Kernels 16 and 19 run below 30 fps (26.3, 22.9): kernel floor target A6 needs a frame-time fix, not only a reactivity change. Kernels 1 and 27 are at 32.1 and 31.2, so keep them at 30 or better.
- Detection (FastOnset) fires within 7 to 41 ms when it fires, but 3 of 5 kernels miss 2 to 5 of 7 onsets in luminance. This points at the look stage ignoring graded onsets (A3), not at detection.
- Kernel 16 shows a negative latency (-4) and 181 to 232 ms outliers: free-running motion not caused by the onset (violates the every-motion-caused-by-music rule; A4 and A5 scope).

## Next (in order, once build access exists)
1. g80a: A6 frame-time fixes for kernels 16, 19, then reactivity floor for 7, 16, 19; re-measure with lat3.py on kick and hat.
2. g80b: A3 graded onset response with no beat-grid suppression.
3. g80c: A4 per-channel lead choreography; A7 dynamic contrast.
4. g80d: A5 continuous music-to-look Auto, no dwell timer.
5. Each flash: rollback g79c binary (matrix_elite_g79c_candidate.bin), re-post AR cfg {AGC0, gain20, squelch3, scale0}.

## Not updated (tooling)
- LEDGER, DECISIONS and SESSION_LOG tail appends are not in this PR: the GitHub tool here only replaces whole files and the three files total about 110 KB, so a safe append was not possible. The next session with a git checkout applies the g78, g79 and this entry. PR 203 and PR 195 are still pending.
