# Throw analysis continuation
Updated: 2026-12-30. Authority: throw-analysis/CONTRACT.md (outranks every plan), throw-analysis/PLAN_v6_2.md. Older: PLAN_v5.md, continue_archive_*.md. Plan v6 and v6.1 are void (they needed the Mac or an iPad).

## Rule
Andrew: record the video and give feedback immediately ON THE IPHONE. Nothing at runtime may depend on the Mac or any server. iPad is not part of this tool. The Mac is build-time only (rules factory). Daytime only, any camera, any location, no cost, no outside contact.

## State
- Phone page LIVE: https://hbnf-throw.azworker.workers.dev (worker hbnf-throw, free, static assets, service worker offline cache, MediaPipe self-hosted). Source mc_v3/throw_web, Drive expert-corpus/code. Checks only head_off and reach_amp; elbow shows can't tell (unstable measure, C014 weak).
- Parity: JS analyzer matches Python math 18/18 on saved landmarks. Fair test page vs Python at 30 fps on 10 TechDisc clips: 7/11 events match, strict bar (8 of 10 clips) not met, so S2 not passed; head_off and reach_amp agree within 0.04.
- Not yet done: iPhone Safari test (speed, HEVC decode, airplane mode), recording in page, rules rebuilt as fault-vs-good once rescan finishes (unattended Mac rescan, status Drive expert-corpus/pipeline_status.json), elbow definition fix.
- TechDisc clips (practice samples only): Drive folder clips, id 17MzOKqHUMVbHznpNiNzf3Nzl6YQl694b.

## Next
Andrew tests the URL on his iPhone (wifi once, then airplane mode). Then S3 rules factory, S4 quality gate, S6 real-use test. Proposed thresholds (15 throws per group, 3 coaches, AUC 0.75) are not approved.
