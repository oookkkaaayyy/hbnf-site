# Cart quiet-room ambient mode (2026-11-29, ~01:45 PT) - CURRENT STATE: g113

Owner requirement: with no music the Matrix shows the SAME animations and subject behavior as with music, but calm, smooth, slow-to-medium, followable subject plus reacting background. No white sparkle dots. Not fast, flashy or intense.

Mechanism (usermod_hbnf_foundation_v1.cpp + hbnf_scene_engine.h, from work/g102_s57 on the Mac):
- "Virtual music": after 1.5 s of exact mic silence (fft sum<24, volume<6) a built-in generator (hbnfVirtFill) feeds the real audio pipeline: rounded bass/mid pulses (periods 4.8 s / 6.4 s, cos^3) plus slow swells, NO treble. Hands back to the mic 0.25 s after real sound appears.
- Calm limits while virtual: animation clock drive fixed at 0.32; treble pulse/body zeroed; stage kick/snare/hat/hit zeroed and beat depth x0.25; lens shake/flash/duck/rings/sparkle zeroed (hbnfNoSparkRef), smooth sway/drift kept.
- Causes found for earlier "jumpy/flashy": lens beat shake/flash/rings trigger on bass pulse > 0.55; stage kick/snare/hat flashes; treble sparkle layers (white dots); kernel clock at music speed.

Flashed g113 01:44 PT. Measured silent room: frame-to-frame 16.6/s (g106 was 308), 1 s-apart change 3.5/255, 0 isolated bright dots in 20 frames, ~43 fps, layout 32x16 present, heap ~28.7k.

Files (Mac ~/local-roots/work/g102_s57): fw_g113.bin (current), fw_g112.bin, fw_g111.bin, fw_g110.bin, fw_g105.bin (own flow renderer), fw_g104.bin (pre-ambient). Sources: usermod_hbnf_foundation_v1.cpp, hbnf_scene_engine.h, with .pre_g105 .. .pre_g113 backups. Tools: measure_motion.py.

UNVERIFIED: owner visual judgment of g113; handoff to real music with sound.

## Opal footprint (for the Mission Control / deploy chat)
The Matrix chat made NO site deploy to the Opal and changed nothing under the web root. Only: /root/hbnf_matrix_guard.sh (LAN check, cron every minute; re-applies the matrix layout if the cart reports none), its crontab entry, /root/hbnf_matrix_guard.log, /root/hbnf_matrix_cfg_lost_last.json, /root/crontab.pre_matrix_guard_20261129, /root/guard_test_logs/. Opal "last updated from 39e96ac" was not produced by this chat. A Mission Control deploy must not remove that cron entry or script. Mac files written by this chat: work/g102_s57 and work/claude_matrix_recovery_20261129 (cart firmware/recovery only).
