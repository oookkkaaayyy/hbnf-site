# g88 slow-kernel pass (2026-11-26)

Change: ANIMartRIX render_value wrapper reuses each noise sample for one frame (checkerboard in time) for kernels measured at 36 ms or more, or unmeasured. Cache is a 3072-float heap buffer, enabled from the usermod before the kernel switch. Firmware g88b flashed to Elite (g87c structure plus this).

Result: kernel 21 frame time 52 to about 42 ms. Kernels 1, 2, 27 remain 55-58 ms (they already use their own optimized noise and half-column rendering, so the remaining cost is elsewhere). Quarantine never re-measures quarantined kernels, so those values may be stale.

Open: per-stage timing (timing.* in /json/state) reports kernel 255 and zeros, so the cost split for 1, 2, 27 is unknown. Next step is to expose perf for those kernels and optimize the dominant stage.

Rollback: g87c bin (see 2026-11-25-evening-g87.md). Sources and bins: ~/b/g88 (src/usermod.cpp.txt, src/ANIMartRIX.g88.h, matrix_elite_g88b.bin); previous ANIMartRIX at ~/b/bak86/ANIMartRIX.pre_g88.h.

Cart left all off.
