# g93 / g93c matrix pacing firmware (2026-11-26)

Root cause of slow-kernel lockout: boot seed forced EMA 58 ms for kernels 1 and 27, and stale quarantine kept kernels 0, 1, 8, 14, 27 out of Auto.

Fixes flashed on the Elite (WLED 16.0.1, env hbnf_elite_slim2):
- g93: removed the boot seed; added 90 s re-measure probe (clears EMA of one quarantined kernel, rebuilds mask); mask rebuild every 32 frames; kernelUs array in /json/state HBNF.
- g93c: noise-cache threshold 36 ms to 30 ms so kernel 1 (about 35.8 ms) no longer flips around the gate. Binary size identical to g93 (1421200 bytes).

Failed attempt g93b (per-effect timing wrapper, kernel==1 term): IRAM overflow 790 to 1780 bytes. Source kept at ~/b/g88/src/usermod.g93b_failed.txt. Do not retry without freeing IRAM.

Files (Mac, work/g93): usermod.g93.txt, usermod.g93c.txt, matrix_elite_g93.bin, matrix_elite_g93c.bin. Rollback bins: g90, g88b (b/g88).

Rule: after any flash or reboot, verify hw.led.matrix exists in /cfg.json; if missing restore work/matrix_tuning/g75/elite_cfg_pre_g93.json via /upload. A renderer stall plus reboot at kernel 26/27 once lost the matrix layout (cause unproven).

Measured: k1 frame 35.8 ms, k8 25 fps, k13 26 fps, k16 34 fps; extra cost outside kernel call for k8/k13 unexplained.

Verified after g93c flash: uptime reset, matrix config present, slowKernelMask 0, allOff true.
