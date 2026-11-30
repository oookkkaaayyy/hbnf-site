# g132 (2026-11-30), live on cart, md5 f2c2171a08d29c06bd5d4906b7df4f03

Owner feedback 13:29: jumps at look changes, looks cycling inside one verse.

Changes (usermod_hbnf_foundation_v1.cpp, backup .pre_g132):
- Part boundary changes the look only if 50 s passed since the last look change (one look per section). Inside that window the layer stage morph carries the change.
- Layer-on look crossfades: quick/dark-guard 1100 ms -> 5000 ms; applyPartVariant 1500 -> 5000 ms.
- transitionMix is smoothstep eased instead of linear.
- Lens/stage dt capped at 0.05 s so lag does not cause jumps.
- fw string g132.

Not yet verified against live music. Rollback: work/layers/fw_g131.bin.
Opal: fw binaries are now deleted from /tmp after flashing (13:21 reboot suspected tmpfs pressure).
Sources: work/layers/src_g132.tgz, fw_g132.bin on the Mac.
Still open: beat stage flash remnants, mood-driven look choice.
