# THROW ANALYZER: REQUIREMENTS CONTRACT (2026-12-30)
Source: Andrew's own words, in memory (2026-12-11, 12-24, 12-30) and this chat. This file outranks every plan. A plan, task or file that breaks any line is wrong and must not be built. Only Andrew, in his own words, can change a line. Changes are logged at the bottom.

## Intended workflow (his words, 2026-12-11)
Open the tool on the phone, position the camera, hit record, then see playback with intelligent, genuinely useful feedback on throwing form.

## Requirements (each is checkable)
R1 Source of truth: expert and coach reviews WITH matching video. Each expert observation is mapped to visual evidence, then used to analyze new throws. Not built from scratch, not generic knowledge.
R2 TechDisc clips are practice samples only, never the source of rules.
R3 Camera is never standardized: any angle, distance, lighting. No fixed-camera dependence. (Clarified 2026-12-30 21:10 ET: side-ish views are fine; the tool must accept a WIDE band of side-ish angles, never one exact angle. The recorder steers toward the band BEFORE recording.)
R4 Runs standalone on the IPHONE. Records or imports the video and gives feedback immediately on the phone. Nothing at runtime depends on the Mac, Drive or any server. Test: airplane mode. The Mac may only do build-time work.
R5 Daytime only. Location (course, garage, anywhere) is irrelevant.
R6 (CORRECTED 2026-12-30) Feedback is grounded in established coaching and research guidance. No invented metrics. Form over speed. "Can't tell" is NOT an acceptable product outcome for any form check. A measurement that is unstable or ambiguous is a defect in OUR system (capture, model, definition or rules) and must be fixed, not displayed. Only a video with no usable thrower may produce a capture instruction, and the live recorder must prevent that case.
R7 No cost. No contact with outside parties. Player data is private by default.
R8 Everything is backed up to Drive. Nothing lives only in chat.
R9 One plan with an acceptance test per stage. No message-by-message pivots. No iPad.
R10 (2026-12-30, owner, binding) The tool must be top-of-the-line, genuinely high quality, reliable and actually effective: definite, specific, useful form feedback on every throw. No hedging, no "close to what coaches show", no "can't tell", no softening of the target, no bargain-brand compromise. Anything that looks like a limit is work still to do. The owner must be able to show it to friends with no excuses.
R11 Before any plan, task or build: read this contract, the plan, START_HERE and the continue file, and state which line each step serves. Do not cobble or drift.
R12 (2026-12-30 20:28 ET, owner, binding) ACTIONABLE feedback is the most important output. Not just "shoulder too low". Thorough, covering the WHOLE throw (run-up, reach-back, X-step, plant, hips, shoulders, arm, release, follow-through), never one narrow aspect. Output is a list ordered by priority and impact: what to change, how to do it (cue or drill), and how it affects real-world performance (distance, accuracy, consistency, injury risk where coaches say so). Each item links, in context, to the relevant coach video or clip (timestamped, from the R1 corpus) showing the correct form and how to achieve it.
R13 (2026-12-30 20:28 ET, amended 20:47 ET, owner, binding) SHAREABLE AND AUTO-SAVED. Each analysis produces a self-contained package: the user's video(s), annotated stills, the prioritized feedback and the coach links, integrated so it can be reviewed later without confusion. It saves to Drive BY DEFAULT, routed to a folder per thrower so the owner can share the folder. The thrower is chosen on the page before, during or after recording. Design: the phone page signs in with Google (Google Identity Services token flow, Drive API, scope drive.file so the page only touches files and folders it creates); the app creates per-thrower folders; uploads queue in IndexedDB when offline and send when online; token renewal is silent with a one-tap fallback; all of it must be tested on real iPhone Safari. No Mac and no server of ours is involved. R4 still holds: analysis and the package are built on the phone offline; only the upload needs internet. The Google Cloud project "throw-check" and its web client were created with the owner's approval (2026-12-30 20:48 and 20:52 ET). Share sheet is the fallback.

## Pre-flight check (required before any plan, task, script or file for this project)
Write one line at the top: "Contract check R1-R13: pass" or name the line that fails and stop. A task that touches the phone runtime must name where it runs; if the answer is the Mac or a server, it fails R4.

## Drift already caught (do not repeat)
Drive inbox plus Mac report service (broke R4). iPad checks (wrong device). Rules from the TechDisc p10 to p90 (broke R1/R2). Night footage as a goal or risk and "real course" wording (broke R5). Plans not backed up to Drive (broke R8). Weeks of Mac pipeline work with no phone deliverable (built the rules factory, never the product). "Can't tell" and "inside the coach range" feedback shipped as the product (broke R6, R10, R12). Feedback limited to two or three measures (broke R12).

## Open default (not a question, changeable by Andrew)
The tool is one page on the existing site that works offline once loaded, because that costs nothing and needs no signing. An installed iPhone app would need a cost or signing decision, so it is not assumed.

## Change log
2026-12-30: contract created from memory and chat. Canonical plan is THROW_PLAN_v6_2_iphone_standalone.md.
2026-12-30 20:21 ET: owner rejected "can't tell" and range-only feedback. R6 corrected, R10 and R11 added. Plan v6.2 and the v6 range page do not meet R10 and are superseded as end state.
2026-12-30 20:28 ET: owner added R12 (prioritized, impact-explained, whole-throw feedback with coach clip links) and R13 (shareable per-user Drive package).
2026-12-30 20:47 ET: owner amended R13: automatic Drive save, thrower picker before/during/after recording, per-thrower folders, no Mac.
2026-12-30 21:10 ET: owner clarified R3: side-ish is fine, wide band, not one exact angle.
