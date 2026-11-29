# Lane B polish, 2026-11-29 13:2x PT

- hbnf-edge version 5797a515-0df8-44fe-8bb3-3ded43d62c75 live at 100%. Prior: 3b3e6430 (dashboard), original rollback 5a80b63a-1c65-455b-841d-3bb80e8c9894.
- Header: 44px logo, 8px 16px padding, 40px Menu button, 12px gap to next banner.
- Hole chips: 9 columns (1-9, 10-18). Expanded view: All spans two rows at left, 9 uniform columns. Tap height 44px expanded.
- Dashboard fills viewport: body padding-bottom forced to 12px at 860px and up (JS, important); --mh computed from viewport. Status shown on one line.
- Stats tab: heading "Trophy Race" renamed "Season" (home JS, and a site-wide text replace via LINK_JS on all pages). Leaderboard rows are cards in an auto-fill grid (class lb).
- Player names: .hbp-n gets a visible dotted underline via border-bottom (iOS 12 ignores text-decoration shorthand "underline dotted"). Profile script now also loads on /standings, /ace-ledger, /live (PROF_PATHS extended). Audit found 0 unlinked names on standings and live; ace-ledger shows no names.
- Verified in built-in browser at 1024x704: doc height equals viewport, All chip 92px tall, rows 1-9 and 10-18.
- Not verified: real iPad Safari taps on names, portrait, iPhone, layout guard, Tags page card layout.
