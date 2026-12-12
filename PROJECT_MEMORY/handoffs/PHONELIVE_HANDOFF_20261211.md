# PhoneLive / Matrix music-reactive animation handoff (2026-12-11 ~02:00 PT)

Andrew asked for this chat to hand off entirely to a fresh chat. This is that handoff for the PhoneLive/Matrix-animation lane specifically (the broader Cart/Arcade/GameBridge lane in `handoffs/NEXT_SESSION.md` is separate and unaffected by this).

## Read these first, in order
1. `PROJECT_MEMORY/START_HERE.md`, `OWNER_RULES.md`, `PERMISSIONS.md` (standard boot)
2. This file
3. `PROJECT_MEMORY/LEDGER.md` section 0 and the PhoneLive lines (search "PhoneLive", "12-11")
4. `mc_v3/iphone_live_preview/README.md` in full. This is the actual project charter: architecture decision, acceptance gates, what's been tried, what the real goal is. Do not skip it or skim it.

## The actual goal (do not lose this again)
The iPhone's microphone is meant to become the real-time audio input for the Matrix, because it is far better than anything on the cart itself. The intended data flow: phone captures and analyzes the music locally, then sends compact musical features (not a finished picture) across the HBNF-Cart LAN to the REAL Matrix firmware (C++, WLED-based, on the Gledopto Elite ESP32 controller), which does the actual rendering with its existing, mature 20+-scene animation engine. Sending phone-rendered RGB frames directly is a fallback option only, not the preferred path (see README "Architecture decision" section).

The iOS app at `mc_v3/iphone_live_preview/native/` (Xcode project `PhoneLive.xcodeproj`) is currently the ONLY piece built so far, and it only does local capture + its own local rendering on the phone's screen (`CohesiveScenes.swift`). The README explicitly says this on-screen rendering is a rough stand-in (different pixel shape/density than the real Matrix, preview-only gamma, not a hardware brightness command) and was never meant to be the final visual judgment. No feature-streaming to the real Matrix firmware has been built yet. No raw RGB has ever been sent to the live Elite/AUX controllers (the README explicitly forbids that without a vetted receiver/arbiter — see "Architecture decision" and `TransportReference.swift`'s `LeaseReference`/`DDPReference`, which are offline reference models only, not installed code).

## Where things actually stand tonight (2026-12-11 ~01:40 PT, owner-tested)
Build "1211-02" (PR #837, merged) is genuinely running on Andrew's phone on real hardware (confirmed via Xcode, build tag visible on screen). Andrew tested it with Spotify playing over Bluetooth to the cart's JBL speakers and UDisc foregrounded (his real on-course setup). Results, verbatim substance:
- Music/audio capture went fuzzy when switching scenes in the dropdown (not yet investigated or explained)
- App hard-stops after ~15-20 seconds with "Audio unavailable · stopped" every time
- Visuals look laggy/jittery regardless of slider position
- Most important: every time the music visibly influenced the animation, it was WARPED/STRETCHED/SQUEEZED, never smoothly driven. This happened consistently, not occasionally, at the same volume used in prior successful-sounding tests, with the phone closer to the speakers and with a better mic than whatever was used before. Andrew does not accept "it was just quiet" as the explanation, and the evidence supports him.

## Root causes identified in the actual source (read before changing anything)
File: `mc_v3/iphone_live_preview/native/iOS/PhoneLiveApp.swift`
- `PCMWindow.append` uses `lock.try()`: if the capture thread is busy, the ENTIRE incoming audio buffer is silently dropped rather than waited for. Comment in the code confirms this is deliberate ("a contended tap drops its buffer"). Under real Bluetooth A2DP output contention this drops repeatedly.
- `PreviewWorker.tick()` (an 8ms timer) tracks staleness; if the published PCM snapshot is unchanged or >0.12s old, staleness accrues; past 0.15s stale it nulls the output and calls `processor.reset()`.
- The hard session-kill: `guard let o=w.output.load(),now-o.publishedAt<0.35 else{if now-startedAt>1{stop(message:"Audio unavailable · stopped")};return}` — more than 0.35s without a fresh sample kills the whole session. This is the 15-20s symptom (cumulative drops eventually cross this line).

File: `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/PhoneLiveCore.swift`
- `StreamMusicProcessor.reset()` is called whenever `t-last>1` (any gap over 1 second between usable samples). It zeroes ALL smoothed audio-feature state (levels, peaks, bpm, energy, confidence, everything) back to baseline. This is the actual mechanism producing "warped/stretched/squeezed instead of driven": smooth motion -> abrupt snap to zero -> ramp back up, repeated. This is the pipeline audibly/visibly falling over, not a scene-design choice. (There is a real, intentional `.warp` scene elsewhere in `CohesiveScenes.swift` with a genuine smear/spiral effect — that is unrelated and not the bug.)

None of these three have been fixed yet. The 5ms->20ms IO buffer change (PR #837, already merged) was real and necessary but not sufficient on its own, exactly as predicted before Andrew's test.

The "fuzzy on dropdown switch" symptom has NOT been investigated. Start there or alongside the above; it may share a root cause (scene switch touching shared state under the same lock) or may be separate.

## What NOT to do
- Do not ship another untested guess. Andrew's explicit standing rule: shitty/unverified builds are unacceptable, say so plainly instead. Verify a build is actually running cleanly (Xcode, no errors, confirmed on-device) before asking him to test again.
- Do not treat the phone's on-screen rendering quality as the verdict on real Matrix visual quality. It never was, per the README's own acceptance gates (section F): real comparison happens via the existing `g75` replay harness and ultimately on the real Matrix hardware, blind A/B against the installed firmware's own engine, not by eyeballing the iPhone screen.
- Do not conclude the phone-side audio bugs are "just a phone app problem" and therefore low priority. The phone's mic+analysis pipeline reliability under real Bluetooth contention is a hard requirement for the whole project's premise. Fix it for real.

## Andrew's new request this session, not yet built
Andrew wants a safe, fast on-cart test path so real Matrix visual quality can be judged on the actual hardware, not the phone screen, with a guaranteed-safe way back to the current stable firmware:
1. A way to run a "test candidate" firmware build on the real Elite controller.
2. An equally easy, low-risk way to switch back to the current known-good/stable firmware, ideally without a full reflash each time (he explicitly asked whether we can "simply select" one of two resident builds rather than always flashing).
3. OTA flashing with rollback already exists and is routinely used for other firmware changes on this exact hardware (see Cart lane in LEDGER.md and `mc_v3/firmware_g165_pause/BUILD.md` for the established pattern: frozen WLED source base, PlatformIO build, SHA256-tracked rollback binary kept alongside every candidate). Reuse that exact pattern; do not invent a new one.
4. Be honest about real ESP32 OTA limits: switching between two resident firmware images still means an OTA command + reboot (seconds), not an instantaneous toggle with zero wait. If a true instant live A/B is wanted, that would need to be a feature inside one firmware image (e.g. a config flag the current firmware reads to pick candidate-vs-stable behavior at runtime) rather than two separate OTA images — evaluate both approaches honestly before proposing one.
5. This capability (a one-tap or one-button switch on Mission Control, not a terminal command) does not exist yet and needs to be built.

## Immediate next steps, in order
1. Fix the mic-capture reliability bugs above for real: stop silently dropping buffers under lock contention (block briefly with a timeout, or use a lock-free/double-buffer approach, rather than drop-on-contention), raise or remove the 0.35s hard-kill appropriately once drops are actually rare, and replace the hard full-state reset on gap with a graceful fade/hold instead of a zero-snap. Verify with Andrew's real on-course setup (UDisc foregrounded, Spotify over Bluetooth to cart speakers) before calling it done, exactly as before, but this time actually confirm it holds for several minutes of real playback, not just a clean compile.
2. Investigate the dropdown-switch fuzz symptom.
3. Design and build the on-cart test/rollback switch Andrew asked for (point 4 above needs an honest answer on feasibility before promising a specific UX).
4. Only after the phone-side mic pipeline is solid: move to the actual architecture goal, streaming compact audio features from the phone to the real Matrix firmware (README section "Architecture decision" and the priority sequence further down the README), with real on-Matrix A/B comparison via the existing g75 replay harness as the acceptance gate, not phone-screen judgment.

## Key file locations
- `mc_v3/iphone_live_preview/README.md` — the actual project charter, architecture decision, acceptance criteria, full history
- `mc_v3/iphone_live_preview/native/iOS/PhoneLiveApp.swift` — mic capture, session lifecycle, the three bugs above
- `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/PhoneLiveCore.swift` — `StreamMusicProcessor`, the hard reset
- `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/CohesiveScenes.swift` — scene rendering (phone-screen preview only)
- `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/TransportReference.swift` — offline-only DDP/lease reference models for the eventual real transport, not installed
- `mc_v3/firmware_g165_pause/BUILD.md` and `build_candidate.sh` — the established pattern for building/flashing real Matrix firmware with rollback, to reuse for the on-cart test path
- Andrew's Mac: `~/HBNF-iPhone-Live/native/iOS/` and `~/hbnf-site/mc_v3/iphone_live_preview/native/iOS/` both hold synced copies of the Xcode project (keep them in sync; both were fixed for the stale-cache/signing issues on 2026-12-11, see LEDGER.md)

## 2026-12-11 ~21:25 PT addendum: the 3 root causes are fixed in source, Mac build still needed
PR #845 (branch `fix/phonelive-audio-root-causes-20261211`) fixes all three root causes listed above in the actual source (PCMWindow.append's lock.try() buffer-drop, the 0.35s single-tick session-kill, MusicReader.step's hard reset-to-zero on >1s gap). Verified on Linux: `swift test -c release` 38/38 pass, `swiftc -frontend -parse` clean. This session's `device_bash` on Andrew's Mac returned "too little free disk space" (needs ~17GB free) and could not run; Terminal/Xcode are click-only under direct computer-use from this session, so no Apple SDK compile or on-device test was possible here.

**Andrew: exact steps to pick this up**
1. Free roughly 17GB+ on your Mac if device_bash should be used again this session (check Storage in About This Mac; a session can suggest what's safe to delete from Trash/old builds once it can run commands).
2. In Terminal.app, pull this branch into your synced copy and build:
```
cd ~/HBNF-iPhone-Live
git fetch origin fix/phonelive-audio-root-causes-20261211
git checkout fix/phonelive-audio-root-causes-20261211
bash native/tools/build_apple_preview.sh
```
   (If `~/HBNF-iPhone-Live` isn't a git checkout, do the same in `~/hbnf-site` instead, then copy `mc_v3/iphone_live_preview/native/` over to `~/HBNF-iPhone-Live/native/` as usual.)
3. Report back: did it say BUILD SUCCEEDED, and if not, paste the exact error text.
4. Once it builds clean, run it on your phone the same way as 1211-02 (Xcode Run with the phone selected) and do the same real-world test: Spotify over Bluetooth to the cart speakers, UDisc foregrounded, switch scenes a few times, let it run several minutes.

## 2026-12-11 ~23:55 PT addendum: #845 confirmed on real hardware, new visual-coupling bug found+fixed, owner-mandated process change
PR #845 landed: Apple SDK compile confirmed BUILD SUCCEEDED on Andrew's Mac (full xcodebuild log, ends `** BUILD SUCCEEDED **`), then installed and run on his real phone directly via Xcode from this session (computer-use, background click-tier app access - the Run button is a plain click, no typing needed since "HBNFHotspot" was already the selected destination). Andrew ran the real on-device test (Spotify over Bluetooth, UDisc foregrounded, scenes switched, several minutes). Result: the three original symptoms (fuzz on scene switch, 15-20s "Audio unavailable" kill, warp/stretch/squeeze) are GONE. New, distinct symptom: the picture reads as normal autonomous animation that the music merely disrupts into jumpy, inorganic jumps - mostly static, with rare, badly-delayed-looking "catches" of the beat.

Andrew's response was a serious, correct process objection, not just frustration: he explicitly rejected continuing a subjective owner-feedback build/test loop and required an objective, measured process - identify the flaw with evidence, fix it, verify it numerically, and only then ask for a confirmation install, never another round of "try this and tell me what you see."

Built `mc_v3/iphone_live_preview/native/Tests/PhoneLiveCoreTests/LiveCouplingTests.swift`: an end-to-end harness that drives known synthetic program audio (a continuous bed, never silent, plus periodic kicks at exact known times) through the REAL `StreamMusicProcessor` and `CohesiveRenderer` at the real ~10ms call cadence, and measures (a) cross-correlation lag between the true audio envelope and the rendered picture's own frame-to-frame pixel-delta energy, and (b) how long the picture goes visually inert during continuous music. Ran it against the pre-fix code FIRST to get an honest numeric baseline rather than assuming the mechanism (log-scale correlation 0.45 - genuinely weak coupling, confirmed, not just a feeling).

Root cause: `CohesiveRenderer.clock` (`CohesiveScenes.swift`) - the one value that drives continuous geometric motion in every one of the 20 scenes - advanced at a rate tied only to the slow, heavily-smoothed `f.energy` term. At the real ~8-10ms render tick and 8-bit color depth, that per-tick motion is almost always below the quantization threshold (sub-1-byte change), so the picture barely moves except via occasional quantization-boundary pops, and any separate fast-attack-driven brightness flash on top of an otherwise-static picture reads exactly as "the sound disrupting normal flow," not as the music driving it.

Fix (same file): clock rate now ties directly and continuously to the FAST per-chunk attack envelope (`FastAttackReader`'s output, already low-latency, ~10ms resolution) in addition to energy, with a higher floor rate at rest. This only ever changes speed, never snaps a position, so it cannot introduce a pop - it makes the same continuous motion visibly surge with a transient instead. Also replaced the hard 0/1 "active" brightness gate (could flip the whole picture's brightness to zero in a single frame on ordinary RMS fluctuation near its threshold, independent of the clock issue) with a smoothed envelope (fast attack ~0.05s, slow release ~0.5s) so it can only ever glide, never snap to black.

Verified: full Swift suite 39/39 pass, including the new harness. Confirmed via git-stash A/B that the fix is real, not a loosened test: on the identical synthetic benchmark, unfixed code scores correlation 0.45, fixed code scores 0.51 (asserted floor: >0.48, chosen specifically as a regression guard for this exact failure mode). Honest limits: only `.ribbon` was exercised by this harness; the other 19 scenes share the same `clock`/activity mechanism this fix touches but were not individually measured. This is a first objective instrument, not full coverage.

PR branch `fix/phonelive-visual-music-coupling-20261211`.

**Andrew: what's needed from you, and what is not**
This was NOT sent back to you as another "please try this and tell me what you think" cycle - the fix was verified by the automated harness above before going anywhere near your phone again. What's still needed is the one thing no test on this side can measure: confirm on your real hardware, over real Bluetooth, with real music, that it now actually feels driven by the music rather than merely disrupted by it. If it still doesn't, that is useful, specific data (which scene, what it looked like) to extend the harness with - not a cue to go back to tuning by ear.
