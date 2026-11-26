# 2026-11-25 music calibration pass

Setup: JBL pair mounted on the cart, Mac output, Chrome Spotify web player driven by Claude (Spotify desktop app is policy-denied for computer use; web player in Chrome is the path). Volume at the owner's lowest night level. Telemetry via hbnf_internal.cart_telemetry (8448 rows, 2026-11-26 05:56 to 06:42 UTC); view hbnf_internal.v_tel (lum, vol, conf, bpm, flux, fsum, k).

Pass A (g85h structure, live g87b): 30 min, 3 min per segment: hiphop, house, dubstep, rock, folk, pop, drum and bass, reggae, ballads. Music paused 06:26:06 UTC then 6 min of silence as noise floor.
- Beat tempo agreement (bpm vs fluxBpm within 3): rock 89%, reggae 95%, pop 83%; weakest dnb 52%, hiphop 57%, folk 59%.
- Silence floor: vol 0 in 96% of rows, conf 4.8.
- Dubstep lum vs flux correlation -0.04 (matrix not following), ballad lum change vs flux 0.43.

Pass B (g85i structure, built as g87c, 12 min replay of hiphop, house, rock, dubstep; tracks differ from pass A so this is indicative, not paired):
- Correlation of lum change with flux: hiphop 0.41 vs 0.24, house 0.45 vs 0.18, rock 0.55 vs 0.25, dubstep 0.40 vs 0.35 (B vs A).
- Correlation of lum with flux: dubstep 0.40 vs -0.04, hiphop 0.50 vs 0.35, house 0.54 vs 0.43, rock 0.13 vs 0.57 (rock B segment had much lower flux).
- Decision: g85i left live as g87c (hbnf_structure.g85i.h). Rollback: matrix_elite_g87b.bin (g85h structure) in work/matrix_tuning/g75.

Kernel frame times (EMA ms) after the run: slow kernels 1 and 27 about 58, 21 about 52, 14 about 52, 4 about 51, 0 about 51, 8 about 50, 25 about 48; unvisited: 2, 6, 7, 11, 13, 16, 19, 20, 22, 26. Next optimization target. The dedicated silent sweep was not run.

After the pass: cart set to all off, telemetry flag expired.
