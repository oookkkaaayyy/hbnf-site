# g79 session (2026-11-24)

## Built and flashed (cart 192.168.77.10, WLED 16.0.1)
- g79a: unused FX modes commented out in wled00/FX.cpp (kept COPY, BLINK, BREATH, RAINBOW, FIRE_FLICKER), /hbnf/icon.png route removed. 1,393,600 B, about 179 KB headroom under the 1,572,864 B OTA limit.
- g79b: hbnf::FastOnset layer (per-band flux, graded strength, reads fresh FFT at output stage) feeding BeatStage (kick bloom, snare, hat sparkle, level follow).
- g79c: g79b plus latency instrument. /hbnf/lat arms on first GET; later GETs return the raw frame ring (X-LatN, X-RxN, X-Rec headers); ?r=1 returns rx timestamps; ?reset=1 clears.

## Measurement (silent replay, lat3.py, ~1 ms resolution, clock offset from rx timestamps)
- Display fps about 37 to 39 in these runs.
- Onset to luminance rise median: kernel 12 = 26 ms, kernel 3 = 43 ms, kernel 17 = 52 ms (add about 16 ms LED tx). Fast-onset detection 4 to 25 ms after packet arrival. Reactive-hit target (60 ms or less) met on these three.
- The earlier ws-based F1/lag regression for g79b is a coarse-metric result (ws about 50 to 60 ms resolution); not confirmed by the instrument. Level-follow weights (0.30 lvlB, 0.12 lvlM) remain a suspect for luminance wiggle; untested change.

## Files
- Binaries: work/elite_618wl_prep/src_g27/matrix_elite_g77/g78/g79a/g79b/g79c_candidate.bin (g77 = pre-g78 rollback).
- Source: work/matrix_tuning/g75/g79_src (usermod, hbnf_structure.h, FX_g79a.patch).
- Scripts: work/matrix_tuning/g75/lat3.py (instrument client), lat.py, lat2.py, run_cap.py, score.py.
- Build: pip install platformio in the device_bash VM, rsync g28_build/W to $HOME/b/W (exclude .pio, build_output, .git), pio run -e hbnf_elite_slim2. Not inside the mounted folder. VM disk filled once; restart of the Claude app cleared it.

## Open
- A3 to A7 not started: continuous music-to-look Auto (no dwell), choreography with per-channel lead, kernel floor (7, 16, 19, 1, 27), dynamic contrast.
- LEDGER, DECISIONS, SESSION_LOG still need g78/g79 lines; PR 203 (g78) pending merge; PR 195 has conflicts.
- Live audio capture deferred to owner.
