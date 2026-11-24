# NEXT SESSION (written 2026-11-23 23:50 PT)

Read PROJECT_MEMORY/sessions/2026-11-23_matrix_audio_g75.md first.

Priority order:
1. Find why kernels 0, 2, 5 output max pixel about 20 (upstream of hbnfAutoExpose; check lens_.apply, BeatStage duck, vibe gamma/cap, outputScale_).
2. Fix kernel 22 hang when pinned.
3. Cut pace of kernels 1, 7, 16, 27 under 30 ms.
4. Latency measurement with timestamped impulses; onset alignment.
5. Calibration playlist (Auto genre), loud course capture.
6. Merge session facts into LEDGER, DECISIONS, SESSION_LOG, INVENTORY, WHERE_THINGS_ARE; squash-merge PR 195 when CI green. Do not revoke hbnf_cart_bridge_report_v1.

Test conditions: replay needs none. Mic checks need a quiet room and phone audio off.
