# Matrix layered response and song parts: g121 to g122g (2026-11-30)

Owner requirement and plan: MATRIX_LAYERS_PLAN_20261129.md. Live firmware now: g122g (fw string "g122g"; the fw string is now the real build name).

## What the cart does now (default for all 28 looks, music mode)
- Listening (hbnf_layers.h, runs on the audio core): own 512-point FFT of the raw mic samples (64 bins, 43 Hz to 2.76 kHz, 43 frames/s), causal harmonic/percussive split, and a small learned model (hbnf_layer_model.h, int8 MLP, 600 context features -> presence of vocals, bass, other/harmony, drums plus kick, snare and vocal-syllable onsets). Outputs per frame: kick, snare, hat, bass level and register, lead/vocal level, syllable onsets and pitch register, harmonic bed, chord-change events, texture, energy.
- Visual roles (LayerStage, applied after the lens on every look): kick = punch; bass = zoom breathing and tilt with the bass line; snare = ripple from the centre; hats = grain inside lit pixels (never white); vocal = sway and register lift plus a light band riding the voice; harmony = hue turn on chord changes and colour depth with the bed. Off in quiet-room (virtual music) mode, so the approved ambient look is unchanged.
- Song parts: rolling fingerprint, boundary on novelty (min gap 8 s, warm-up 8 s), identity decided 1.5 s later; up to 6 parts per song; a returning part gets its stored look (VisualVariant) back; new song clears memory. Part changes land on the downbeat when the beat is confident. Auto's old novelty and 20 s vibe timers are disabled while layers are on.
- Constants were tuned overnight on 14 course tracks captured at 17% through the cart mic (rec/tracks.log: Don't Call My Name, All News Is Good News, Taishi-Koto Pt. 1, Fortunate, Take My Time, Have You Fed Baby Huey Today, Disco Dino, None Shall Pass, Inside, Bean, Les Monstres, Jani Bangs!, Stereo, The Bay).

## Overnight failure found and fixed this morning
- g121h (flashed 02:15 PT) starved the heap (about 12 KB free with lights on; the web server refuses every request below 12 KB), so the cart answered HTTP 503 to everything from about 01:48 PT and Mission Control could not reach it. The old heap guard only restarted below 7 KB.
- Recovery without touching the cart: WLED accepts JSON over UDP on port 21324; {"rb":true} from the Opal restarts it.
- Fixes in g122 to g122g:
  1. JSON buffer 32767 -> 16384 bytes (largest document here is about 4.3 KB serialized; /json/si, cfg, state, info verified complete). Heap with AR on: about 33 KB idle (was 19 KB on g121h, 24 KB on g120); minimum seen under heavy test polling 15 KB.
  2. Heap guard restarts when free heap stays under 11.5 KB for 20 s.
  3. Opal guard (/root/hbnf_matrix_guard.sh, cron every minute, LAN only): three consecutive 503 answers -> UDP restart, max 3 per hour (backup /root/hbnf_matrix_guard.sh.pre_g122). Layout repair unchanged.
  4. Firmware LAN restart packet on the feed port 21400 ("HBRS7710").
  5. Layer analysis moved from the render core into the AudioReactive task on core 0 (task stack 3592 -> 7168 bytes); model weights transposed for sequential reads (pump time 204 -> 96 ms per second); fast exp in the per-bin split; integer inner loop in the layer stage.
  6. Unused DMX input removed from the build (frees IRAM); kernel 16 Ripple_Interference moved into IRAM (was 12 to 21 fps on g121/g122, now 35 to 38); Polar_Waves moved out (34 to 36).
- Flash procedure (tools/fl.sh, run on the Opal): AudioReactive must be paused during OTA or the upload crashes the cart at 128 KB; the script pauses AR, flashes, restores AR config and restarts.

## Measured (silent replay of a 60 s captured clip, rfake, pinned looks; fps from /json/info, about +-3 noise)
- Quiet room (g122e): all looks 33 to 40 except look 1 (31). g120 quiet baseline: 32 to 43.
- Music mode (g122g): 25 to 39, most 30 to 35; looks 19 (Plasma_Lava) and 21 (Trip_Feedback) about 18 to 19, look 1 about 25. The layer stage and the analysis each cost about 3 to 5 fps on the heaviest looks. OPEN: below the 33 fps rule in music mode on several looks.
- Part detection on the replay clip: 7 boundaries in 60 s with churn in the first 22 s (warm-up starts before the clip because song memory was not reset by the quiet gap). OPEN.
- Vocal level output stays high (about 80 to 100) even with little voice; the syllable onsets and pitch register carry the vocal motion. OPEN: lead gating.

## Not verified
- Live acoustic pass: at 7:30 PT the mic read silence while Spotify reported playing (cart AudioReactive squelch 12 zeroes input at 17% speaker level, and with squelch 3 the mic still read quiet, so the speakers were most likely not receiving audio). Owner eyes-on of the layered look with real music.
- Note: at 07:00 PT, while g120 was running for a baseline sweep, the layout disappeared once; the Opal guard repaired it (log 07:01).

## Files
- Repo: mc_v3/firmware_g122/ (hbnf_layers.h, hbnf_layer_model.h, patch_g121.py, usermod, audio_reactive.cpp, platformio_override.ini, tools/fl.sh sw.sh swm.sh oplay.lua replay.py, Opal guard copy, AR config).
- Mac: ~/local-roots/work/g102_s57 (source of record, fw_g121*.bin, fw_g122*.bin), ~/local-roots/work/layers (src, tools, rec, tmp logs, src_g122*.tgz).
- Builds: cloud workspace with PlatformIO (pip install platformio; pio run -e hbnf_elite_slim2) from a tar of g102_s57; the Mac runner cannot reach ~/.platformio/packages (symlink to the T7 external drive, no permission).
- Rollback: fw_g122e.bin (same features, JSON buffer 20480), fw_g120.bin (pre-layers; md5 ef2a9660). Flash with tools/fl.sh.
- Cart AR config: AGC 3, gain 20, squelch 12 (unchanged since g103).
