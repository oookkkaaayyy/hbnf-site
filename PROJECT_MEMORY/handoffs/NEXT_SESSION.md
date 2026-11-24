# NEXT SESSION HANDOFF (2026-11-24 about 01:30 PT)

Read first: START_HERE.md, OWNER_RULES.md, this file, sessions/2026-11-23_matrix_audio_g75.md, sessions/2026-11-24_*.md, LEDGER (2026-11-24 section).

## Goal
Make the Elite 4D-EXMU matrix as music reactive as physically possible before the course round: every motion caused by music, nothing out of rhythm, smooth, no black or frozen display, Auto manages speed/sensitivity/look, blended transitions, nothing removed from the 28 kernels. Owner rules: tell him exactly what physical conditions a test needs first; no audible music without alerting him; no external communication; no cost; he has granted full computer and Spotify control.

## State
- Cart 192.168.77.10 runs g77 (brightness floor under subject mask). Rollback g74e. Replay harness and scoring in ~/local-roots/work/matrix_tuning/g75 (see INVENTORY).
- Opal 192.168.77.1 reboots about every 30 min (cause unproven); read /root/syslog.persist via ssh -i ~/local-roots/work/opal_patch/keys/opal_id -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa root@192.168.77.1 after the next reboot. A reboot drops the Mac Wi-Fi; do not chase it further than reading that log.
- Tool notes: device_bash VM reaches the cart but background jobs die when a call ends and calls are limited to 180 s; run replay in foreground chunks (about 2 kernels per call) or via the Mac agent (write .sh into ~/local-roots/work/agent/mac_inbox, output in mac_outbox, 900 s job limit). Mac Terminal is click-only for computer use.

## Next items in order
1. Resolve AudioReactive config discrepancy (LEDGER g73 says AGC 3, gain 200, squelch 0; cart had AGC 0, gain 20, squelch 3). Compare with a real-music capture and pick one.
2. Recalibrate the replay corpus level against real mic data (real music saturates bands at 255; replay is quieter).
3. Re-measure onset F1 and lag on g77 vs g74e on the same kernels in one clean session (no Wi-Fi drops) to see whether g77 regressed alignment.
4. Dropouts: kernel 17 house 3.4 s black, 19 rock 1.7 s, 22 rock 1.8 s; kernel 22 F1 0.38, lag 225 ms; kernel 27 not re-measured on g77.
5. Tempo and response as one system, Auto genre via a 30 minute calibration playlist (build in Spotify desktop app with the computer tools; no create_playlist tool exists; ask owner before any audible playback), course-volume loud capture plan.
6. Merge PR 199 and PR 195 (squash, after CI green). Do not revoke hbnf_cart_bridge_report_v1.

## Paste this to start the new chat
Continue the HBNF Elite matrix audio work. Read oookkkaaayyy/hbnf-site PROJECT_MEMORY/START_HERE.md, OWNER_RULES.md, HANDOFF_PROTOCOL.md, handoffs/NEXT_SESSION.md, LEDGER (2026-11-24), DECISIONS (newest 40), INVENTORY, WHERE_THINGS_ARE, BACKLOG (branch docs/matrix-audio-g75-session until PR 199 merges). Start with item 1 of NEXT_SESSION and work through the list without waiting for replies. Tell me exactly what physical conditions any test needs before running it. Report each reply starting with "Done and ready for grading" or "Not done, not ready for grading". No em dashes.
