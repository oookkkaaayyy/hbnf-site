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
R6 Feedback is grounded in established coaching and research guidance. No invented metrics. Form over speed. Say "can't tell" rather than guess.
R7 No cost. No contact with outside parties. Player data is private by default.
R8 Everything is backed up to Drive. Nothing lives only in chat.
R9 One plan with an acceptance test per stage. No message-by-message pivots. No iPad.

## Pre-flight check (required before any plan, task, script or file for this project)
Write one line at the top: "Contract check R1-R9: pass" or name the line that fails and stop. A task that touches the phone runtime must name where it runs; if the answer is the Mac or a server, it fails R4.

## Drift already caught (do not repeat)
Drive inbox plus Mac report service (broke R4). iPad checks (wrong device). Rules from the TechDisc p10 to p90 (broke R1/R2). Night footage as a goal or risk and "real course" wording (broke R5). Plans not backed up to Drive (broke R8). Weeks of Mac pipeline work with no phone deliverable (built the rules factory, never the product).

## Open default (not a question, changeable by Andrew)
The tool is one page on the existing site that works offline once loaded, because that costs nothing and needs no signing. An installed iPhone app would need a cost or signing decision, so it is not assumed.

## Change log
2026-12-30: contract created from memory and chat. Canonical plan is THROW_PLAN_v6_2_iphone_standalone.md.
