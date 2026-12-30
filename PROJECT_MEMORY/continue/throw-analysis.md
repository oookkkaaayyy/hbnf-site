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

## Update 2026-12-30 (page v5 deployed, worker hbnf-throw, version throw-f8555c4ee3ed)
- v5: camera capture button plus library picker, version line, gates (no person, more than one person, head or feet cut off), per-throw card with drawn points, plain-language coach range, single-throw selection (drop events with trunk lean over 45 degrees, keep first event in a 0.8 s cluster). Elbow still can't tell.
- Safari-engine test (Playwright WebKit, iPhone viewport, internet blocked): 10 TechDisc clips each 8 s, exactly one throw card; 3 bad clips say can't tell with no flags. Evidence: Drive expert-corpus/analysis/webkit_h10.json, webkit_h11.json. Test script mc_v3/throw_web/test_webkit.mjs.
- OPEN ACCURACY ITEMS (not done): the 10 clips are one session (same throw time, head_off about 0.25), so they do not prove accuracy on varied throws. The cluster/trunk-lean selection is a heuristic to validate on coach videos. B4 (elbow) and B5 (fault-vs-good rules) wait for the finished rescan. Real iPhone Safari test by Andrew is deliberately last, only after the build passes everything.
