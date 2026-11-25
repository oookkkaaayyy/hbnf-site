# 2026-11-25 g85a UV candidate (rolled back)

Change (usermod g85a, Mac work/matrix_tuning/g75/g80_src/usermod_hbnf_foundation_v1.g85a.cpp): UV rim/bar pulses graded by bassPulse/treblePulse/midPulse (floor 0.62) instead of fixed 1.0; bass refractory 180 to 140 ms. Built (23 s), bin at work/matrix_tuning/g75/matrix_elite_g85a_candidate.bin.

Silent replay on cart (house_0dB, rock_0dB):
- k17: house F1 0.37 lag 105, rock F1 0.56 lag 95, black 0.0/0.1 s
- k19: house F1 0.47 lag 80, rock F1 0.59 lag 80, black 0.0 s
- k22: FAIL, house black 15.9 s stillness 1.0 (twice), rock black 1.7-2.5 s. Baseline g84d k22 black 0.0.

Decision: rolled back to g84d (matrix_elite_g84d_rebuild_vm.bin); g84d k22 re-verified black 0.0, F1 0.37, lag 75. g85a not to be flashed until k22 stall is explained. UV output itself was not measured (replay captures matrix only); needs audible check with Andrew in daytime.
