# 2026-11-25 first live microphone test and g85e dark guard

Conditions: quiet room, EDM from the cart onboard speakers at talk-over-on-course volume, cart in Auto, matrix 255, underglow 255, UV rim and bar in follow. Script work/matrix_tuning/g75/live.py (100 s capture: websocket frames plus fast state poll), run live1.

## Results (g85d, live mic)
- Matrix 12.1 fps, 16 kernels rotated, still fraction 0.016.
- Heard low-band onsets 174; matrix followed 61 percent with 50 ms median lag; UV followed 95 percent with 44 ms median lag (UV 0 to 220, 174 distinct levels).
- bpm estimate swung 99 to 124 with confidence 3 to 85 on EDM (true tempo likely about 125 to 130): tempo lock is unstable on live mic EDM. Open item.
- Defect: Auto held kernel 9 for 23 s at mean luminance 1.9 of 255 (sparse dim particles) while the music was playing, and kernel dwell was 23 s instead of about 4 s. Reproduced silently in Auto replay (edm_0dB start: 28.7 s at luminance 0.1; once 7 s). Pinned replays never showed it, so the earlier sweep missed it: the cause is the Auto variant parameters, not the kernel.

## Fix g85e (from g85d)
Dark guard in the render path after stage_.apply: if mean frame luminance is below 8 of 255 while audio energy is above 50 for 1.2 s, request a re-roll with the quick 1.1 s transition; 0.9 s cooldown. Source work/matrix_tuning/g75/g80_src/usermod_hbnf_foundation_v1.g85e.cpp, bin work/matrix_tuning/g75/matrix_elite_g85e_candidate.bin, flashed. Rollback g85d bin in the same folder, then g85c, g85b, g84d.
Auto replays after the fix (edm 0:55, edm 20:55, edm 0:40, hiphop 0:55, house 0:55): worst dim span 0.0 s each (before: 28.7 s and 7 s). Cart left on all off.

## Open
Matrix follow rate 61 percent versus UV 95 percent on live mic; tempo lock on EDM; kernel dwell in Auto; k12, k15, k1 beat alignment. Next live test needs music again (same conditions).
