# THROW COMPLETION PLAN (2026-12-31). Contract check R1-R13: pass. Gates are PROPOSED by Claude, not approved by Andrew.
Built from STATUS_20261231.md open work plus R12_RESULT_20261231.md. Live page: hbnf-throw.azworker.workers.dev. Source mc_v3/throw_web. Deploys only through Mac Bridge tasks (WebKit gate plus live check plus rollback).

R12 finding that changes the plan: stable measures exist (elbow_win_deg, hip_open_deg, shoulder_open_deg, hip_speed, shoulder_tilt_deg, wrist_fwd, wrist_h, arm_elev_deg, chest_dist_min) but none separates one coach channel from the rest (best AUC 0.599). Channel separation measures coach style, not good vs bad form, so it is the wrong gate for page admission. Proposed replacement gate: stability (done) plus agreement with a coach's timestamped comment on the same throw (validation set from the corpus). Needs Andrew's yes before it replaces the old rule.

## Stages, each with acceptance criteria
S1 Whole-throw coverage: add stable elbow, hip rotation, shoulder rotation measures to the page with coach-labeled clips. Accept: every phase (run-up, plant, hip, shoulder, release, finish) has at least one stable measure with a range from expert_ranges and a coach clip; WebKit gate passes; sample report shows all phases.
S2 Shot type (hyzer, flat, anhyzer) from release geometry, validated on corpus throws where the coach names the shot. Accept: at least 90 percent agreement on labeled corpus throws; finish-height advice returns only when type is known.
S3 Full-speed vs drill and handedness filter. Accept: drills never produce a report; left and right handed corpus clips both give correct side.
S4 Heavy pose model hosting (about 30 MB, above 25 MiB Worker asset limit; R2 or split, cached in the service worker for offline) and phone speed. Accept: under 25 s per 8 s clip on an iPhone, works in airplane mode after first load.
S5 Popup timing validated on real throws (not phase estimates). Accept: popups land within 0.2 s of the coach-marked moment on validation throws.
S6 Real iPhone Safari test with real Google sign-in and Drive routing. ONLY Andrew can do this (needs his phone and account). Accept: record, report, Drive folder per thrower, all offline-capable except upload.

## Cannot be completed by Claude alone
S6 (his iPhone and sign-in). Andrew cannot record until about 2026-12-31 13:00 ET per STATUS. Mac availability varies; every deploy needs the Mac Bridge.

## Order
S1, S2, S3 (analysis plus page code), then S4, S5, then S6 with Andrew. One Mac task per stage, new vNN files, never blind retry.
