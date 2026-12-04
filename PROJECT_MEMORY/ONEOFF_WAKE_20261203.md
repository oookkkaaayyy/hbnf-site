# One-off rounds: started by trigger, no idle polling (2026-12-03)
Worker hbnf-oneoff version f0c44554-15a6-4e26-b951-8deb6cecaca1 (previous f3d6a38f-a5a3-4042-a40a-885cd72594bc). KV hbnf-oneoff-state (1bfa173364ad4a25bcf557bdd7cbaf94, binding STATE).
Supabase migration oneoff_wake_on_start: trigger hbnf_oneoff_wake (after insert, status active) posts to https://hbnf-oneoff.azworker.workers.dev/wake.
Cron every minute reads the KV flag only; checks Supabase when set, plus a backup check at minute 0 and 30. 30 s updates while active.
Tested: /wake returns 200 idle; trigger enqueues one request (rolled back test); idle minutes make 0 Supabase requests. NOT tested: a real UDisc round end to end.
Rollback: deploy f3d6a38f; drop trigger hbnf_oneoff_wake on public.hbnf_oneoff_rounds.

# HAZARD: main worker hbnf
Latest uploaded version bdcc46b1 (the regressed 11-20 wrangler upload, missing vars) differs from deployed 1fedce2a. Never PUT content, PATCH settings or upload a version on hbnf: any of these builds on bdcc46b1. Cron schedule changes are safe.

## 2026-12-03 evening: hbnf timer limited to Glow days (APPLIED)
- hbnf crons (UTC) now: "* 0-7 * * WED", "* 23 * * TUE", "0 18 * * *". Replaces "* 0-7,23 * * *" + "*/5 8-22 * * *" (rollback). Cron change only; deployed version unchanged (1fedce2a).
- Covers Tuesday round windows every minute (PST and PDT); daily 18:00 UTC run does event discovery and week arming.
- LIMIT: a Glow round moved off Tuesday would not sync until the crons are changed.
- Idle Glow checks drop from about 1,400 log rows/day to a few hundred (estimate).
- Checks scheduled: 12-04 10:20 PT (daily run fired), 12-08 16:12 PT (round sync).

## Step 2 (replace broken latest hbnf version): NOT done
- Exact code of a version is downloadable (GET /workers/workers/{id}/versions/{vid}?include=modules); static files are not.
- live-snapshot/ compared with live 12-03: 39 files, 20 identical, 19 differ, at least 4 live files absent (cart.html, matrix.html, hbnf-live-season.html, hbnf-main-icon-180.png). Do NOT rebuild hbnf from it. The hazard rule stays: never upload to hbnf.

## 2026-12-03 night: stored-copy hazard FIXED (supersedes "Step 2 NOT done")
- hbnf latest uploaded version is now v441 5d2dc545-2c46-42c8-ac4b-7808602f9340, identical to deployed v438. Source: worker/hbnf-v441/. Future uploads that inherit from "latest" start from the good copy.
- NOT deployed: live traffic still on 1fedce2a (identical). The deploy call was refused by the permission classifier; only deploy if Andrew asks. Until deployed, secret/setting edits in the dashboard or API may be refused.
- Technique: on a version preview URL, HEAD returns the asset fingerprint as ETag (blake3(base64(file)+ext)[:32]).
- Do not rebuild from live-snapshot/. Never upload anything else to hbnf without comparing its preview first.

## Andrew requests 2026-12-03 ~19:00 PT (arcade, NOT built yet)
- Brief visual guide per game on selection, intuitive, matching site style (example: he does not know how wind works in Putting). Data and short labels, no filler text.
- Star players for quick selection when challenging.
- Challenge available as an option when selecting a game, not only from the challenge screen.
