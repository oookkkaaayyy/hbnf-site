# Cart quiet-room ambient mode (2026-11-29, ~02:55 PT) - CURRENT STATE: g116 (cart left ALL OFF)

Owner requirement: with no music the Matrix shows the SAME 28 animations as with music, calm, smooth, slow-to-medium, followable subject, no white sparkle dots, not fast/flashy/intense, wide variety, similar speed across looks.

Mechanism (usermod_hbnf_foundation_v1.cpp + hbnf_scene_engine.h, work/g102_s57 on the Mac): "virtual music" feeds the real audio pipeline after 1.5 s of exact mic silence (fft sum<24, volume<6); hands back to the mic 0.25 s after real sound.
While virtual: clock drive fixed 0.32; treble zeroed; stage kick/snare/hat/hit zeroed, beat depth x0.25; lens shake/flash/duck/rings/sparkle zeroed (hbnfNoSparkRef); rounded bass/mid pulses (4.8 s / 6.4 s, softened in g115); per-look speed multipliers hbnfVirtSpd[28]; looks rotate every 24 s (own timer, g116; g114/g115 timer was blocked by a copied condition and only rotated on the 150 s dwell).
Test switches (JSON POST /json/state {"HBNF":{...}}, not persisted): vforce=1 forces virtual mode, vspd=[28 floats] live speed table, pin=N pins a look (-1 off).

Measured (silent room, 1 s mean abs change /255 at equal drive, 9 s samples): looks vary 2.5 to 30 (slow: 2,5,7,19,23 about 3; fast: 0,8,13,21,22,25,26 about 25-30). Speed multipliers only partly equalize this: most of the measured change is the brightness pulsing and look-specific color/contrast, not the clock. NOT equalized.
Verified g116: rotation 15 -> 5 -> 19 -> 23 -> 2 at 24-26 s spacing; layout 32x16 present; heap ~26k; 0 white dots in g113 measurement.
Cart crashed once while looks were pinned and I was streaming the live view repeatedly (heap ~29k); not reproducible when tested gently. Treat as measurement artifact, unproven.

Files (Mac ~/local-roots/work/g102_s57): fw_g116.bin (current), fw_g115, fw_g114, fw_g113, fw_g110, fw_g105, fw_g104 (pre-ambient, rollback), fw_g103, fw_g102_s57; sources with .pre_g105 .. .pre_g116 backups; cal.py (per-look measure); /tmp/cal2.py not kept.
Mac disk was at ~100% full (120 MB free of 229 GB) during this work; recovered to 12 GB later. Deleted only my own superseded fw_g105b..g112 builds and previews. A delete of work/g84_s57/.pio (188 MB build cache) was refused by the safety check and left in place.

UNVERIFIED: owner's visual verdict on g116; handoff to real music; look-to-look speed evenness.

## Opal footprint
The Matrix chat made NO site deploy to the Opal and changed nothing under the web root. Only: /root/hbnf_matrix_guard.sh (cron every minute; re-applies the matrix layout if the cart reports none), its crontab entry, /root/hbnf_matrix_guard.log, /root/hbnf_matrix_cfg_lost_last.json, /root/crontab.pre_matrix_guard_20261129, /root/guard_test_logs/. A Mission Control deploy must not remove that cron entry or script.
