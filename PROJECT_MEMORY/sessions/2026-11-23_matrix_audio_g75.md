# 2026-11-23 Matrix audio session (g75 harness, g76b firmware)

Owner statements: matrix must be as music reactive as physically possible; speakers quiet tonight; tell owner exact conditions before any physical test; replay tests need none.

## State (cart 192.168.77.10, WLED 16.0.1)
- Running firmware: g76b (g75b feed hook + auto-exposure cap 24, rise tau 1.0/0.7). Rollback: matrix_elite_g74e (OTA via /update, then re-post AR cfg {AGC0,gain20,squelch3,scale0}).
- g75b: UDP feed port 21400 packet HBF1 + 16 fft + float vol + peak byte; 64-packet drain; falls back to mic after 1.5 s.
- Kernel 22 (Scaledemo1) hangs or crashes the cart when pinned (likely cause of unexplained reboot). Not fixed.

## Baseline (replay, 27 kernels, house 124 BPM + rock 140, 0 dB)
- Lag 85 to 150 ms (websocket view is about 15 fps, so +-33 ms quantization). Target 60 ms not yet shown.
- Onset F1 (100 ms window) best 0.74; target 0.8 within 50 ms not met.
- Too dark / still: kernels 0, 2, 5 (lum 0.008 to 0.015, stillness 0.7 to 0.8, black up to 4.8 s). Auto-exposure cap raise (g76b) did NOT raise luminance; cause is upstream of auto-exposure. Open.
- Pace over 45 ms: kernels 1, 7, 16, 27, 5(rock).
- Mac agent job timeout 900 s; heartbeat file agent/mac_exec_alive. device_bash VM background jobs die when the call ends.

## Paths (Mac, ~/local-roots/work)
- matrix_tuning/g75/: run_cap.py, score.py, lib/, corpus/, runs/ (base2*, base2b*, g76*), base2_scores.txt, usermod_hbnf_foundation_v1.g75a/g75b/g76.cpp, build logs
- elite_618wl_prep/src_g27/: matrix_elite_g75a/g75b/g76/g76b_candidate.bin (g75a sha ad016f1a..., g75b sha 305e62fe..., g76 sha ee3c86d5...)
- watchdog/watchdog.py, watchdog_*.csv, watchdog_incidents.log
- elite_cfg_pre_g75a.json, elite_cfg_pre_g75_ab.json
- Source of truth for build: ~/g28_build/W (backup usermod .pre_g76)

## Not done
- Kernel rework (darkness, stillness, 22 crash, slow kernels), tempo/response system, Auto genre calibration playlist, loud capture, LEDGER/DECISIONS/INVENTORY merge, PR 195 merge.
