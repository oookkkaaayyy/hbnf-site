# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)
Updated: 2026-12-21 PT. Authority: LEDGER §1, DECISIONS (2026-12-21 scope).

## State
Goal: reliable cart-mounted disc-golf analysis for any/all players. Andrew's TechDisc throws are one evidence source, not the target population.
Existing cached first clip and its TechDisc record match by throw ID in record route, embedded video path and local filename. Clip is H.264, 1920×1080, 120 fps, 360 frames/3 sec; SHA-256 3a6ab0bde44005c5e7880f1729d53afa9afa1247fe7cd43f8a036dd77affc129, unchanged in owner-only Drive copy. No embedded creation time. Video/contact-sheet review shows one subject in a fixed, wide, dim/cluttered garage through a rotational throwing-type sequence. Twelve samples at 4 fps show the subject, but 250 ms spacing cannot resolve release timing; fast motion, clutter and low light limit fine landmark inspection. No independent action label assigned from filename.
The second matched record's live player reports 3840×2160/6 sec; local metadata read failed with macOS Resource deadlock avoided. No verified video-time sync.
Private cached 16-row association, filtered to 13 owner-confirmed Andrew rows after excluding three other players: TechDisc release speed vs heuristic pose peak wrist speed, r=0.81735. Directional association only; not metric agreement, calibrated accuracy, timing, or cross-player evidence. Details: Mac Bridge PR #383/BUILD_STATE.
## Component status
- 2D accuracy: no disc-golf GT or blinded manual landmark passes; unvalidated.
- 3D accuracy: unvalidated; monocular video/TechDisc disc metrics are not joint GT.
- Action recognition: no independent labeled test.
- Event timing: no verified synchronized capture/release reference.
- TechDisc agreement: no agreement test; spin/nose/hyzer/launch/wobble untested. Speed correlation is not agreement.
- Cross-player performance: unvalidated; current private association is Andrew-only.
The Waterloo abstracts report a nine-participant study but link no frame-level data. The MIT-licensed repository tree was checked; it contains demos, code and a report, with no raw pose/mocap GT exposed there. #351/#352 found no verified raw-trial-to-image mapping. Do not infer action labels from filenames. Six AP3D overlays are figure skating and excluded from disc-golf claims; corrected #359 metric results remain a separate 2D benchmark.
## Artifacts / receipts
- Existing-video contact sheet and sampled times: owner-only Drive folder https://drive.google.com/drive/folders/1XqPf3kdf-jQ0h79dNAfumsk8W1Qe5OD3; #385 receipt; video copy #387. No download or inference.
- Pairing/correlation details: private Mac Bridge PR #383.
- AP3D evidence/limits: V3 #359, #367; mapping audit #351/#352.
## Open
Build a defensible multi-player dataset and independent labels. Available footage can support exploratory visibility/phase review only. Do not claim 2D/3D/action/timing/metric agreement from it. Any validation report must stratify results by player, clip, view and component and preserve visibility/abstention counts.
