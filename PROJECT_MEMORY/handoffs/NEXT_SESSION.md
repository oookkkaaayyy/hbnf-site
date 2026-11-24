# NEXT SESSION HANDOFF (rewritten 2026-11-24 11:45 PT, after g83a and the first audible Auto test)

Read first: START_HERE.md, OWNER_RULES.md, sessions/2026-11-24_a3_a7_baseline_blocked.md.

## State
- Cart 192.168.77.10 runs g83a (src_g27/matrix_elite_g83a_candidate.bin) in Auto, no kernel pinned. g83a = g82h plus: Auto scene change also fires when the resolved vibe changes (min 20 s apart), novelty trigger threshold 0.12 (was 0.22), and /json/state HBNF.audio.nov (novelty x100). Rollback g82h (matrix_elite_g82h_candidate.bin), g81e, g79c (sha prefix 94fc5b7457e6): `curl -H "Expect:" -F update=@<bin> http://192.168.77.10/update`.
- g82 behaviour: Reactivity retired (automatic gain), Speed 0.75x to 1.25x of music pace, hot render code in IRAM (-mtext-section-literals). Silent fps all 28 kernels 33 or better on g82h. g83a spot check with music playing: k1 30, k27 35, k16 38, k19 37, k21 34, k7 37, k13 30.
- Mission Control v74 UI (live on Opal /www/mission-control-local): Reactivity slider removed (controls.js?v=74), dash.css?v=74 grid areas no longer reserve the rea cell. Originals: Opal /root/*.pre_v74, Mac work/_mc/controls_v73_orig.js and dash_v73_orig.css. Verified on the phone-width layout only; iPad and guest pages not checked.
- First audible Auto test (2026-11-24 11:25 PT, owner played Spotify on Mac, 11 min, g82h): look (kernel) changes only 4, at 99, 254, 403, 552 s, i.e. 149 to 155 s apart = the 150 s fallback dwell, so scenes were NOT music-driven; activeVibe flipped 21 times (1, 2, 4), so the music reader does see changes. autoResp 48 to 96 (med 79), autoSpd 45 to 78 (med 56), bpm 81 to 153. Log: work/matrix_tuning/g75/g82h_auto_music_log.jsonl. After g83a (165 s sample, g83a_auto_music_log.jsonl): 3 kernel changes at 61, 105, 126 s, no fixed interval. Whether those changes feel musical to the owner is unjudged; no visual review done.
- Computer use blocks Spotify (policy), so the owner must press play for audible tests. Tests: tell Andrew conditions first (quiet room, normal talk-over level, no other audio).
- Build: PATH=$HOME/.local/bin:$PATH pio run -e hbnf_elite_slim2 in $HOME/b/W2 (device_bash VM, foreground under 175 s). Sources durable in work/matrix_tuning/g75/g80_src (usermod_hbnf_foundation_v1.cpp now g83a, ANIMartRIX.h, platformio_override_g82h.ini). Logger $HOME/b/autolog.py (not durable): poll /json/state every 2 s, record HBNF.kernel, activeVibe, audio.autoResp, autoSpd, fluxBpm, musical, volume, nov.

## Open items in order
1. Judge Auto on music by eye with the owner (are scene changes on musical moments, is the look matched to the song); tune the nov threshold (0.12) and the 20 s vibe-change spacing from logged nov values.
2. Check Mission Control v74 on iPad width and the guest page.
3. A4 lead alignment (channels within a frame; none applied).
4. Superseded bins safe to delete: g82a..g, g82_pad*, g80*, g81a..d.
5. PR 203 (g78) merge; PR 195 conflicts; PR 210 merge.
