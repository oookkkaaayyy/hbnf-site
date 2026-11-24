# NEXT SESSION HANDOFF (rewritten 2026-11-24 about 02:30 PT)

Read first: START_HERE.md, OWNER_RULES.md, this file, sessions/2026-11-24_matrix_audio_resume_blocked.md (the measured results), LEDGER (2026-11-24 section).

## Goal
Make the Elite 4D-EXMU matrix as music reactive as physically possible before the course round: every motion caused by music, nothing out of rhythm, smooth, no black or frozen display, Auto manages speed/sensitivity/look, blended transitions, nothing removed from the 28 kernels. Owner rules: tell him exactly what physical conditions a test needs first; no audible music without alerting him (he said no audio out loud for now); no external communication; no cost; no Claude Code sessions (usage); computer control permitted.

## State
- Cart runs g77 (fw string g73), AR cfg AGC 0 gain 20 squelch 3 scale 0. Rollback g74e. Clean silent-replay results: alignment equals baseline, no dropouts (see session note). Keep g77.
- Harness: ~/local-roots/work/matrix_tuning/g75 (run_cap.py, score.py, corpus). Run via device_bash in foreground, 170 s per call (about 5 kernels x 2 tracks x 10 s). Do not write into work/agent/mac_inbox (classifier denies it). ~/g28_build (firmware build tree) is not accessible from this session.
- Opal reboots about every 30 min (cause unproven; /root/syslog.persist). Run measurements right after a reconnect and discard runs with ws gaps.

## Open items in order
1. Firmware g78: kernel 22 (and arch 3 kernels 0, 20) onset coupling weak (kernel 22 rock F1 0.37, lum 0.09). Raise hbnfBeatDepthMul for arch 3 from 0.15 and/or boost comet onset response in hbnf_subjects.h; verify by replay on kernels 0, 20, 22 (silent, no physical conditions); keep g77 as rollback. Needs a build: ask Andrew to approve folder access to ~/g28_build, or build in the VM with PlatformIO from WLED_hbnf_g27_source.tar.gz plus the g75 usermod sources.
2. Auto: activeVibe stays 3 for every genre; kernel pool does switch by genre (ambient to atmospheric, edm to fast, rock to rhythmic). Decide whether vibe should track genre.
3. 30 minute calibration playlist and loud course-volume capture: need audible playback. Tell Andrew exact conditions first: quiet room, cart speaker or iPad at normal talk-over level, about 30 minutes, no other audio.
4. Merge PR 200; resolve PR 195 (apply its DECISIONS and WHERE_THINGS_ARE lines on top of main, close 195). Do not revoke hbnf_cart_bridge_report_v1.
5. Update LEDGER g73 AudioReactive line to AGC 0, gain 20, squelch 3 and DECISIONS with the item 1 to 4 conclusions.

## Paste this to start the new chat
Continue the HBNF Elite matrix audio work. Read oookkkaaayyy/hbnf-site PROJECT_MEMORY/START_HERE.md, OWNER_RULES.md, HANDOFF_PROTOCOL.md, handoffs/NEXT_SESSION.md, sessions/2026-11-24_matrix_audio_resume_blocked.md, LEDGER (2026-11-24), DECISIONS (newest 40), INVENTORY, WHERE_THINGS_ARE, BACKLOG. Do not use Claude Code; use device_bash. Start with item 1 of NEXT_SESSION and work through the list without waiting for replies. Tell me exactly what physical conditions any test needs before running it. Report each reply starting with "Done and ready for grading" or "Not done, not ready for grading". No em dashes.
