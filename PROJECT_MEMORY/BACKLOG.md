# BACKLOG (re-derived 2026-12-02 16:50 PT from PROJECT_MEMORY plus spot checks; older items not re-verified live; verify before acting)

## Time-bound
1. Supabase restriction date 12-09 (previous-cycle egress). Glow round 12-08.
2. Database freeze cause unknown; Mac recorder running (16:45 PT: 28 samples, 0 FAIL, swap and available memory flat). Migration paused.
3. Cloudflare Workers: check first full day under 100k after 12-03 00:00 UTC.

## Built, awaiting owner grading or real-device/live check
Stats tabs; one-page printing and light guides (iPhone print, on-course routes); Tags button; name picker; first load; Live tab and home live board in an official round; Layout Builder (one-tap Apply on iPhone); phone arcade and profile on real devices; Start on Cart (delete old "Start on Cart 2"); Cart underglow/UV after recent changes.

## HBNF not built or open
- Approved view merges: cart Round page, Arcade leaderboards, ace-ledger.
- New-user friendliness pass beyond Layout Builder and Stats.
- Admin caller for hbnf_buy_tag_v1; durable unsent-draft queue on /glow.
- Offline Stats snapshot does not include /arcade/me.js (unverified now).
- DB function hbnf_season_standings_v1 keeps its own round definition.
- Layout guard: full mc run does not complete; hbstats findings; 2 studio light-guide failures.
- PR 233 (draft, historical geometry), PR 347, PR 197; issue 339 (likely superseded by Layout Builder work).

## Cart
- Matrix: white bars fix unconfirmed; animation lag undiagnosed; music-mode fps under 33 on some looks; live musical judgement.
- Hotspot/WAN field test (issue 116). UV bar adapter board dead (hardware, owner deferred). Opal memory tight.

## Local Roots
- Review queue 139 open (live 12-02). Issues 10, 162. PRs 397, 373, 201, 123.
- 8 sources disabled pending organizer permission.

## D&U / Good Work
- Dye accuracy calibration (issue 62); stencil gallery quality; jig not built.
- Digest never sent as of 11-26 (not re-checked). Good Work reconcile report; remove old HBNF digest keys and job-search function; drop job_search_retired_20261128 about 12-28.

## Owner-gated (needs money or outside contact)
Merch, chapters, TechDisc, organizer outreach, Cart Companion purchase.

## 2026-12-02 arcade: next build (owner)
Pac-Man, Excitebike, Pole Position (see handoffs/NEXT_SESSION.md). Also: mc_v3/tests t_arcade.py, t_arc2.py, t_arc3.py fail on unchanged main too (stale selectors #st.good, #gf).
