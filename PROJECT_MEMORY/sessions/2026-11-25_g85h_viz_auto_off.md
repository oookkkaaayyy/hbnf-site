# 2026-11-25 g85f/g85g/g85h

- g85f: tempo estimator is now a comb scorer (bpm 80..170, lag multiples 1..4, 4-call jump confirmation). Within 4% of mode: 37% to 56%.
- g85g: debug fields in state JSON audio: dkF, lensLum, fsum.
- Root cause of Auto dim stretches (10-23 s while loud): Auto's visualizer takeover (hbnfVizAuto, default true, 22-34 s windows) bypassed lens/stage/dark guard. lensLum and fsum froze while the strip stayed dim. Kernel index still reported the old kernel.
- g85h: hbnfVizAuto default false (usermod line 2060). Verified: lens tracks strip across a 60 s Auto run on edm_0dB (k23), no dim stretch.
- Files: work/matrix_tuning/g75/matrix_elite_g85h_candidate.bin, g80_src/usermod_hbnf_foundation_v1.g85h.cpp.
- Rollback: g85g bin (same dir), g84d bin at elite_618wl_prep/src_g27/matrix_elite_g84d_rebuild_vm.bin.
- Cart left on all off.
- Open: beat-following 61-63% vs UV 94%, weak kernels 12/15/1, Auto dwell length, live-mic recheck of g85h.
