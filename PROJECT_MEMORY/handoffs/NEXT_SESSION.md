# NEXT SESSION HANDOFF (rewritten 2026-11-24, after g82 attempt)

Read first: START_HERE.md, OWNER_RULES.md, sessions/2026-11-24_a3_a7_baseline_blocked.md. LEDGER, DECISIONS, SESSION_LOG, INVENTORY and WHERE_THINGS_ARE carry the earlier 2026-11-24 entries (PR 210).

## State
- Cart 192.168.77.10 runs g81e (treat as g81d), src_g27/matrix_elite_g81e_candidate.bin. Rollback g79c (sha prefix 94fc5b7457e6) via OTA: `curl -H "Expect:" -F update=@<bin> http://192.168.77.10/update`.
- Silent fps on g81e: k1 35, k7 40, k13 40, k16 24, k19 28, k21 29, k27 35.
- g82 (owner-approved 2026-11-24): Reactivity slider replaced by automatic gain (peak-tracked drive, agc 0.7 to 1.5 on the Auto response), Speed narrowed to 0.75x to 1.25x of the music-derived pace in all modes (patch7.py in work/matrix_tuning/g75/g80_src; source already patched in usermod_hbnf_foundation_v1.cpp there). Built as matrix_elite_g82a_candidate.bin and matrix_elite_g82_pad{40,60,130,200,260,400,520}.bin (code-padding layout variants). NOT live: every variant broke at least one of kernels 1, 27 (under 30 fps) or 16, 21 (under 20 fps). Pad 130 kept k1 34 and k27 35, k19 31, k7 38, but k16 15 and k21 19.
- Layout is chaotic: any code size change reshuffles which kernels are slow. Fix needs a real structural change (place hot kernel code in IRAM or reduce flash-cache misses), not more padding.
- UI sliders still exist in the web UI; they now have no effect on gain once g82 ships. Remove Reactivity from the UI in the same release.
- Build: PATH=$HOME/.local/bin:$PATH pio run -e hbnf_elite_slim2 in $HOME/b/W2 (device_bash VM; background jobs are killed when a call returns, run in foreground). Sweep script $HOME/b/fps.py (not durable; recreate: POST /json/state {"HBNF":{"pin":k}} then read /json/info leds.fps).

## Open items in order
1. Get g82 behaviour into a build that keeps kernels 1 and 27 at 30 or better and 16, 19, 21 at 30 or better (structural fix), then flash.
2. A5 Auto on real music: needs audible playback. Tell Andrew first: quiet room, normal talk-over level, about 10 minutes, no other audio. Do it on the final build only.
3. A4 lead alignment (channels within a frame today; none applied).
4. PR 203 (g78) merge; PR 195 conflicts; PR 210 merge.
