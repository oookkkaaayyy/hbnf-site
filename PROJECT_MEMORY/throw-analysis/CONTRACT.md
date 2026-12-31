# THROW ANALYZER: REQUIREMENTS CONTRACT (2026-12-30)
Source: Andrew's own words, in memory (2026-12-11, 12-24, 12-30) and this chat. This file outranks every plan. A plan, task or file that breaks any line is wrong and must not be built. Only Andrew, in his own words, can change a line. Changes are logged at the bottom.

## Intended workflow (his words, 2026-12-11)
Open the tool on the phone, position the camera, hit record, then see playback with intelligent, genuinely useful feedback on throwing form.

## Requirements (each is checkable)
R1 Source of truth: expert and coach reviews WITH matching video. Each expert observation is mapped to visual evidence, then used to analyze new throws. Not built from scratch, not generic knowledge.
R2 TechDisc clips are practice samples only, never the source of rules.
R3 Camera is never standardized: any angle, distance, lighting. No fixed-camera dependence.
R4 Runs standalone on the IPHONE. Records or imports the video and gives feedback immediately on the phone. Nothing at runtime depends on the Mac, Drive or any server. Test: airplane mode. The Mac may only do build-time work.
R5 Daytime only. Location (course, garage, anywhere) is irrelevant.
R6 (CORRECTED 2026-12-30) Feedback is grounded in established coaching and research guidance. No invented metrics. Form over speed. "Can't tell" is NOT an acceptable product outcome for any form check. A measurement that is unstable or ambiguous is a defect in OUR system (capture, model, definition or rules) and must be fixed, not displayed. Only a video with no usable thrower may produce a capture instruction, and the live recorder must prevent that case.
R7 No cost. No contact with outside parties. Player data is private by default.
R8 Everything is backed up to Drive. Nothing lives only in chat.
R9 One plan with an acceptance test per stage. No message-by-message pivots. No iPad.
R10 (2026-12-30, owner, binding) The tool must be top-of-the-line, genuinely high quality, reliable and actually effective: definite, specific, useful form feedback on every throw. No hedging, no "close to what coaches show", no "can't tell", no softening of the target, no bargain-brand compromise. Anything that looks like a limit is work still to do. The owner must be able to show it to friends with no excuses.
R11 Before any plan, task or build: read this contract, the plan, START_HERE and the continue file, and state which line each step serves. Do not cobble or drift.

## Pre-flight check (required before any plan, task, script or file for this project)
Write one line at the top: "Contract check R1-R11: pass" or name the line that fails and stop. A task that touches the phone runtime must name where it runs; if the answer is the Mac or a server, it fails R4.

## Drift already caught (do not repeat)
Drive inbox plus Mac report service (broke R4). iPad checks (wrong device). Rules from the TechDisc p10 to p90 (broke R1/R2). Night footage as a goal or risk and "real course" wording (broke R5). Plans not backed up to Drive (broke R8). Weeks of Mac pipeline work with no phone deliverable (built the rules factory, never the product). "Can't tell" and "inside the coach range" feedback shipped as the product (broke R6 and R10).

## Open default (not a question, changeable by Andrew)
The tool is one page on the existing site that works offline once loaded, because that costs nothing and needs no signing. An installed iPhone app would need a cost or signing decision, so it is not assumed.

## Change log
2026-12-30: contract created from memory and chat. Canonical plan is THROW_PLAN_v6_2_iphone_standalone.md.
2026-12-30 20:21 ET: owner rejected "can't tell" and range-only feedback. R6 corrected, R10 and R11 added. Plan v6.2 and the v6 range page do not meet R10 and are superseded as end state.
