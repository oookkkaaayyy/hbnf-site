# Cart quiet-room ambient mode (2026-11-29, ~01:30 PT) - CURRENT STATE: g110

Owner requirement: with no music the Matrix shows the SAME animations and subject behavior as with music, but calm, smooth, slow-to-medium, followable subject plus reacting background. No sparkle dots. Not frenetic.

History this session (cart firmware, built from work/g102_s57 on the Mac):
- g104: raised clock floor only. Rejected (still static; audio lanes drive amplitude).
- g105/g105b: replaced animations with my own flow/scene renderer. Rejected (only 3-4 abstract scenes, not the real animation set).
- g106: "virtual music" = built-in synthetic FFT feed into the real pipeline when the mic is exactly silent. Concept kept. Groove with kicks/hats rejected (jumpy, tracker locked 156 BPM).
- g107: slow swells only. Rejected (too dark/static; kernels ignore slow steady signals).
- g108/g109: rounded slow pulses (cos^3, periods 2.3/3.1 s), level raised. Subject visible, smooth.
- g110 (flashed 01:29 PT, sha256 60c0f92fb75f8f05): treble pulses removed (no sparkle dots). Silent-room measurement: frame-to-frame 31/s, 1 s-apart change 9.7/255, 35 fps, layout 32x16 present, heap ~29.8k.

Mechanism: usermod_hbnf_foundation_v1.cpp, hbnfVirtFill() + engage logic in readAudio(): engages after 1.5 s of exact mic silence (fsum<24, volume<6), hands back to the real mic 0.25 s after sound appears. Kernel rotation, beat tracker, lens, stage and underglow all run as with music.

Rollbacks (Mac, ~/local-roots/work/g102_s57): fw_g104.bin (pre-ambient), fw_g105.bin (own flow renderer; owner said "much better" than g104), fw_g110.bin = current. Sources: usermod_hbnf_foundation_v1.cpp (current) plus .pre_g105/.pre_g105c/.pre_g106/.pre_g107/.pre_g108. Measurement tool: measure_motion.py.

UNVERIFIED: owner has not yet judged g110 visually; handoff to real music untested with sound.

## Opal footprint (for the Mission Control / deploy chat)
The Matrix chat made NO site deploy to the Opal and changed nothing under the web root. Only: /root/hbnf_matrix_guard.sh (LAN check, cron every minute; re-applies the matrix layout if the cart reports none), its crontab entry, /root/hbnf_matrix_guard.log, /root/hbnf_matrix_cfg_lost_last.json, /root/crontab.pre_matrix_guard_20261129 (backup of the previous crontab), /root/guard_test_logs/. The Opal state "last updated from 39e96ac" was not produced by this chat. A Mission Control deploy must not remove that cron entry or script. Files this chat wrote on the Mac are under work/g102_s57 and work/claude_matrix_recovery_20261129 (cart firmware/recovery only).
