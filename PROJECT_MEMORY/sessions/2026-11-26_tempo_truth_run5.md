# 2026-11-26 Tempo ground truth, run 5 (g96 Flux16)

Method: Chrome-tab meter (BlackHole 2ch input via Multi-Output Device, spectral flux autocorrelation, 3 s log, window.__A.log) vs cart log on Opal (/tmp/opal_log.sh, 2 Hz, bpm/beatConf/fluxBpm/volume, started with `sh /tmp/opal_log.sh N </dev/null &`; nohup/setsid do not exist on the Opal). Music: Spotify web player, Course Mix, volume 25%.

Meter truth: Fortunate (Atmosphere) ~81 BPM, King Kunta ~108 BPM (matches web 107-108).

Cart (g96) vs meter, ~7 min, 642 samples:
- Fortunate: 221 samples, median 82, 88.2% within 4 BPM, 6 jumps of 12+ BPM (2.7%), max 122.
- King Kunta: 363 samples, median 107, 99.4% within 4, 100% within 8, 1 jump (0.3%).
- Overall 12+ BPM jumps about 1.2% vs ~4% baseline before g96.
- Meter itself shows double-time glitches (162) on Fortunate; treat meter as truth only where it is stable.

Cart left all off after test. Raw: work/tempo_truth/cart_run5.csv (local-roots).
Course Mix playlist note 2026-11-26_course_mix_playlist.md lists removed tracks; current playlist is 13 tracks (Fortunate, King Kunta, Great Day Four Tet remix, HiiiPower, Take My Time, Polymood album).
