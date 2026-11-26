# Course telemetry analysis (2026-11-26, 9:10 to 11:35 PT, volume moderate to low per owner)

Source: Supabase hbnf_internal.cart_telemetry (about 25.8k samples at 4 Hz, firmware g94b).

## Frame rate and kernels
- 27 of 28 kernels appeared (k13 not drawn). Average fps per kernel 34.3 to 41.4; overall 37.8. Lowest per-sample fps 22 (k1) and 24 (k5). No kernel locked out except one 38 s event (k19, 17:24 UTC) which the 90 s probe cleared.

## Input normalizer (hbnfInGain)
- Gain mostly 0.75 to 1.0; reaches the 1.6 cap about 8% of samples, where output volume still averaged 61. Post-gain volume stays 25 to 77 across gain buckets, so the normalizer holds level as designed at this volume. No change made.

## Tempo
- bpm concentrated 100 to 130. Confidence 45 or more in 74% of samples, 70 or more in 49%; musical gate 86%.
- bpm (onset-interval estimator) jumped 6 or more BPM between consecutive samples 11% of the time and 12 or more about 4%, while the autocorrelator tempo (fluxBpm) jumped in only 3% of calm samples. Jumps come from the onset estimator, not the autocorrelator.
- g96 (built, NOT flashed: cart was away from home LAN): hbnf_structure.h estimate_ now takes the autocorrelator tempo as an anchor (octave-folded, rejects onset estimates more than 12% away, anchor valid 300 frames after the last assist). estimate_ marked noinline. Binary work/g93/matrix_elite_g96.bin (1421088 bytes), source work/g93/hbnf_structure.g96.h, pre-change b/g88/src/hbnf_structure.pre_g96.txt.
- To flash when the cart is on the home LAN: OTA /update via the Opal, then verify hw.led.matrix in /cfg.json and restore from work/matrix_tuning/g75/elite_cfg_pre_g93.json if missing. Validate by re-running the telemetry window and comparing the 12+ BPM jump rate (baseline about 4%).
- Ground-truth tempo per genre is not available from this data (no track list); jump rate and agreement with fluxBpm (66% within 4 BPM) are the measurable proxies.
