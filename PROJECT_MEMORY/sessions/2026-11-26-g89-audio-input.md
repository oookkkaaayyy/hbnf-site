# g89 audio input fix (2026-11-26)

Root cause of weak/spotty matrix response: at speaker volume 13% (JBL Charge 6 pair, JBLControl readout) WLED AudioReactive on manual gain 20, AGC off, squelch 3 delivered near-zero spectrum for quiet music (folk, ambient vol 0). WLED AGC Normal (1) over-drove the spectrum (fsum ~2800 vs calibrated ~250-800) and flattened beats (corr |dlum|~flux 0.0). AGC Lazy (3) kept dynamics (corr 0.3) but still ran hot (fsum ~2100).

Fix: AudioReactive config AGC=3 (Lazy), gain=20, squelch=1. Firmware g89 adds an input normalizer in the usermod (hbnfInTrack/hbnfInApply): peak-tracked gain (fast rise 0.25 s, slow decay 9 s, target peak fsum 1400, clamp 0.08 to 1.6) applied to the 16-bin spectrum and volume before every consumer. /json/state audio.inGain exposes it.

Measured after flash (live probe work/g89/probe.py, 5 Hz): rock vol mean 14, fsum ~810, |dlum|~flux corr 0.30, conf 48; quiet folk vol mean 16.5, fsum ~1000, corr 0.38, conf 69 (was vol 0 with AGC off).

UI: mission-control controls.js hides the Speed card while style is Auto (index.html controls.js?v=89). The Opal page files were otherwise unchanged since v75 (Nov 24); the layout seen on the iPad is the v75 dash.

Spotify web player note: a page reload mutes the tab's media element; a track skip restores audio. Verify audio level before logging a segment.

Files: work/g89 (controls.js, usermod.g89.txt, matrix_elite_g89.bin, probe.py), ~/b/g88/src/usermod.pre_g89.txt (previous). Rollback: g88b bin (~/b/g88/matrix_elite_g88b.bin) and AudioReactive AGC=0 gain=20 squelch=3. Opal backups: controls.js.pre_g89, index.html.pre_g89.

Open: 28-kernel sweep and per-stage timing for kernels 1, 2, 27 (55-58 ms); the Supabase write tool intermittently times out waiting for a confirmation; louder (course) volume not re-tested.
