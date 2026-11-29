# Cart quiet-room ambient mode (2026-11-29) - CURRENT STATE: g120 (cart left ALL OFF, layout present)

Owner requirement: with no music the Matrix shows the same 28 animations as with music, calm and smooth, followable subject, no white dots, not fast/flashy/jittery, gentle look-to-look changes, and it must pick up when real music starts.

Mechanism (usermod_hbnf_foundation_v1.cpp + hbnf_scene_engine.h, work/g102_s57 on the Mac): "virtual music" feeds the real audio pipeline after 1.5 s of real-mic silence (fft sum<40, volume<8); releases 0.25 s after real sound (fft sum>=60 or volume>=14); real mic reads 0 in a quiet room.
While virtual: clock drive 0.32; treble zeroed; stage kick/snare/hat/hit zeroed, beat depth x0.25; lens shake/flash/duck/rings/sparkle zeroed; soft bass/mid pulses; per-look speed table hbnfVirtSpd[28]; looks rotate every 24 s (own timer); g117+: final-output temporal smoothing (0.3 s time constant, 0.7 s for look 21 Trip_Feedback) removes frame-to-frame jitter/flash; look crossfade uses smoothstep (was a fast ease-out); quick-reroll transitions 3 s.
Music mode code paths are unchanged (every change is gated on hbnfVirt).

Verified on the cart: handoff state machine (test hook rfake simulates sound: virt True -> False within 1 s, back to True 1.5 s after silence); natural rotation 19 -> 11 -> 23 with no test switches; jitter per frame (looks 0/8/13) 2.2/1.95/2.1 -> 1.7/1.2/1.3; worst single-frame step in a look change 8.9 -> 7.1; layout 32x16 present; heap ~22-24k after the 3 KB smoothing buffer.
NOT verified: real acoustic music pickup (no sound could be made); look-to-look speed evenness (speed multipliers only partly equalize; most measured change is pulse/contrast); owner's visual verdict.
Test switches (non-persistent, JSON POST /json/state {"HBNF":{...}}): vforce, vspd, pin, rfake. State shows virt, rfs, rrv.

Files (Mac ~/local-roots/work/g102_s57): fw_g120.bin (current, sha256 c463b0024d2edeb7), fw_g119, fw_g118, fw_g117, fw_g116, fw_g115, fw_g114, fw_g113, fw_g110, fw_g105 (own flow renderer), fw_g104 (pre-ambient rollback), fw_g103, fw_g102_s57. Sources with .pre_g105 .. .pre_g120 backups.
Crash note: one reboot happened while pinning looks and streaming the live view repeatedly; not reproduced.

## Opal footprint
The Matrix chat made NO site deploy to the Opal and changed nothing under the web root. Only: /root/hbnf_matrix_guard.sh (cron every minute; re-applies the matrix layout if the cart reports none), its crontab entry, /root/hbnf_matrix_guard.log, /root/hbnf_matrix_cfg_lost_last.json, /root/crontab.pre_matrix_guard_20261129, /root/guard_test_logs/. A Mission Control deploy must not remove that cron entry or script.
