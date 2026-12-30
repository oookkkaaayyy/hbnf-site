# Throw plan v6.2: IPHONE STANDALONE (2026-12-30). CANONICAL. Supersedes v6 and v6.1.

## HARD RULE (Andrew, permanent, all projects)
The product runs entirely on the iPhone. It records or imports the video and shows feedback immediately on the phone. NOTHING at runtime depends on the Mac, Drive, or any server being reachable. Test: airplane mode, still works. The Mac is a factory that builds the rules file ahead of time. It is never part of using the tool.

## END RESULT
Andrew films a throw on his iPhone in daylight, from any camera angle. Within seconds the phone shows which coach-backed checks passed or failed, with still frames as evidence and the matching coach example, and "can't tell" whenever the video or evidence is not good enough. Works offline. No cost, no outside contact.

## WHAT RUNS WHERE
- MAC (build time only): reads the coach corpus, builds rules.json. Already running unattended (rescan). Never used by the phone at runtime.
- PHONE (the product): pose model, throw finder, measurements, rules.json, feedback screen, all bundled in one page of the existing Cloudflare site (free, no signing, no expiry). After first load it is cached and runs offline. rules.json updates itself when the phone is next online; the phone keeps its last copy otherwise.

## STAGES (one finish test each; do not start the next until it passes)
S1 Rules factory (Mac, unattended, running). Rescan finishes, rules rebuilt as fault group vs good group per coach claim, elbow fixed, gates from v5. FINISH: rules.json with each rule marked supported or text-only.
S2 Phone analyzer core. MediaPipe pose in the browser on a video file, throw finder, measurements, compare to bundled rules.json, stills. Reference Mac code is used only to check the phone code gives the same numbers. FINISH: 20 TechDisc clips give matching results on desktop Chrome, then on iPhone Safari with airplane mode on.
S3 Phone capture and speed. Record in the page or pick from the camera roll (slow-mo clips come from the Camera app via the picker). FINISH: a fresh iPhone clip gives feedback on the phone in an acceptable time. Measured, not assumed: Safari speed, live recording frame rate, memory.
S4 Quality gate. Too far, cut off, blurred, wrong view gives "can't tell" with the reason.
S5 Offline install. Page cached for offline use, rules.json refresh when online, version shown. FINISH: airplane mode test passes from a cold start.
S6 Real-use test. Andrew films normal throws, marks items right or wrong, rules adjust.

## OPEN FACTS TO MEASURE (not assumed)
iPhone model and iOS version (Andrew's iPhone, readable from the first test run), MediaPipe speed in Safari, whether live recording gives enough frames or the camera-roll route is needed for sharp limbs.

## DROPPED
Drive inbox and Mac report service (violated the hard rule). iPad. CocoaPods. Old mc_v3 native code. 120 fps wording. Coach data is about 30 fps (62 of 81 at 30, 18 under 29, 1 at 60), so analysis timing is defined at 30 fps.

## STANDING RULES
Daytime only. Location irrelevant. Everything backed up on Drive. Records in PROJECT_MEMORY PR 1091. No cost, no outside contact.
