# Tempo tracker findings, silent replay (2026-11-26)

Tool: work/matrix_tuning/g75/tempo_check.py, tl.py (timeline), flux_py.py (Python port of Flux16 periodicity, same maths as hbnf_structure.h).

- Python port on the corpus (.fbin, ideal frame timing, with or without input gain 1.6): converges to the true tempo (house 125 vs 124, EDM 128 vs 128, rock 139 half/double of kick-based 69.6; hiphop locks to 89 vs a kick-based 60 to 90 range).
- Same corpus replayed over UDP into the cart (g94b): tempo wanders 108 to 159, confidence repeatedly decays to 0 and recovers. Feed speed 0.8, 1.0 and 1.25 gave similar wander. Replay arrives in WiFi bursts and the render pulls the latest packet per frame, so replay cannot validate tempo accuracy. Only real audio can.
- Tried g95 (Flux16 index from millis instead of accumulated dt): replay result no better (159, 108, 133). Reverted; flashed g94b again. Pre-change sources: b/g88/src/hbnf_structure.pre_g95.txt, usermod.pre_g95.txt.
- Input normalizer (hbnfInGain) idles at 1.6 (cap) in silence; gain is a plain multiplier, Python shows 1.6 does not change the tempo result.

Telemetry (Opal /root/hbnf_telemetry.lua, backup .pre_g95) now also uploads ing (input gain), fsum, mask (slowKernelMask), fps with each sample. Verified rows arrive with the new fields.

Open for the course data: compare bpm and fluxBpm against the music actually playing; check ing against vol at the course volume; check fps per kernel k and mask over 9:10 to 11:35 PT.
