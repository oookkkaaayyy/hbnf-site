# g94 ripple overlay fix and course telemetry (2026-11-26)

## Root cause of slow kernels 8 and 13
Both kernels use subject archetype 4, which renders ripples_ (hbnf_subjects.h) every frame: per pixel, per ring, sqrt plus divisions in software float. Cost about 15 to 19 ms per frame. A/B with HBNF post key subj=0: k8 25 to 43 fps, k13 26 to 41 fps.

## Fix (firmware g94b, flashed, env hbnf_elite_slim2)
- ripples_: skip pixels outside each ring annulus (squared-distance test), fast rsqrt-based sqrt, precomputed 1/width and 1/life. Marked noinline so it stays in flash (inlining it overflowed IRAM by 1584 bytes).
- Measured after: k8 39 fps, k13 37 fps, k1 36, k16 35, k7 38, others 39 to 42. Previously k8 25, k13 26, k1 34, k16 34.
- g93c (noise cache threshold 36 to 30 ms) also in this build.
- The per-effect timing wrapper (g93b) is no longer needed: the unexplained cost was the subject overlay. Failed g93b source: b/g88/src/usermod.g93b_failed.txt.
- Files (Mac work/g93): matrix_elite_g94b.bin, hbnf_subjects.g94b.h, usermod.g93c.txt. Pre-change subjects file: b/g88/src/hbnf_subjects.pre_g94.txt.
- Each flash reset the Elite matrix layout once (hw.led.matrix missing); restored from work/matrix_tuning/g75/elite_cfg_pre_g93.json via /upload. Always verify after flashing.

## Course telemetry (unattended, 2026-11-26)
- Supabase pg_cron job hbnf-course-telemetry-20261126 at 17:10 UTC (9:10 PT) sets hbnf_internal.cart_telemetry_flag.until to 19:35 UTC (11:35 PT), then unschedules itself.
- Opal /etc/crontabs/root: 9:08 PT cart on (allOff false, last settings), 11:36 PT cart all off. Both dated 26 Nov only; remove the file lines afterward.
- Owner plays 9:15 to 11:30 PT with the same speakers on hotspot. Analysis of the rows (at, row jsonb) is done later by Claude.
