# 2026-11-25 hbnf-edge: iPhone top inset and league data retry

Owner report: every page sits too high on iPhone (top vignetted); friend's screenshot 11/24 5:21pm PT (8:21 ET) showed 'Can't reach league data' on the home page.

## Findings
- /glow and /skins had apple-mobile-web-app-status-bar-style black-translucent but no viewport-fit=cover, so env(safe-area-inset-top) was 0 and the header sat under the status bar/island in the home-screen app. Home already had viewport-fit=cover.
- Home header only had padding-top: env(safe-area-inset-top) with no breathing room.
- Outage: Supabase pg_cron logged 'job startup timeout' failures at 00:21, 00:32-00:50, 01:17 (3 jobs) and 01:52 UTC; 5:21pm PT = 01:21 UTC, so a short database stall most likely made the 15 s league fetch fail. The home page had no auto retry and a first-time visitor has no cache.

## Changes (worker hbnf-edge, deployed through the Cloudflare API; the repo edge/ dir is not the deployed bundle)
1. Adds viewport-fit=cover to any HTML page in PROF_PATHS whose viewport meta lacks it.
2. Injects style id hbnf-ios-top2 (iOS only): .top padding-top = safe-area inset + 8px.
3. Home only: league data load retries 4 times (1.5, 3, 6, 12 s) before showing the offline card, and the offline card auto retries every 20 s. Verified with Playwright: first two Supabase calls aborted, page rendered all rows.
4. Response headers are rebuilt (content-length, etag, content-encoding removed) whenever the body is rewritten.

Rollback: worker hbnf-edge-prev8 holds the pre-change code; redeploy its content as hbnf-edge. (HEAD requests bypass the rewrite by design.)
Not verifiable here: real iPhone rendering in home-screen mode; Chrome emulation has no safe-area insets. Owner should confirm on the device.
