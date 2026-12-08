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

- 2026-12-07 | Cart hardware | Extend existing harness advice into a removable, ventilated electronics tray for Elite, AUX, Opal, GameBridge and converter: screw-mounted rubber-lined P-clamps/anchors, relaxed terminal service loops, protected destination bundles and second anchors at exits; preserve existing electrical connections/voltage separation, power off during assembly; no purchase or build yet.
- 2026-12-07 | Arcade controllers | Finish dedicated MOVONE controller simplification beyond connection acceptance: remove unnecessary modes/procedures where genuinely supported, make Home shutdown and subsequent reconnect predictable; keep stable seats, pairing and game controls. No controller-internal firmware or unverified mode changes.
- 2026-12-07 | Arcade controllers | Owner target: maximize practical inactivity tolerance, ideally 60+ minutes, rather than factory ~15 minutes. Determine supported options only; distinguish genuine idle shutdown from loss of Bluetooth/Wi-Fi/HTTP. Prior handoff records no verified host-configurable timeout; no promise of feasibility.
- 2026-12-07 | Phone Arcade | Intermittent iPhone tap lands one button below intended target; later owner retest accurate, cause unresolved. Reuse draft #737's owner evidence and existing hit-test coverage; reproduce on actual Safari/Home Screen before any layout change, do not restore speculative CSS.
- 2026-12-07 | Phone Arcade | Show actual live Putting wind direction and strength (relative game units, not invented mph). Reconcile existing tested candidate in draft #737 with newer Arcade assets, use scoped deployment checks; no new implementation or deployment in this pass.
- 2026-12-07 | Arcade guides | Correct natural English, spacing/formatting and touch/controller instructions across all 15 game guides (including Tron); existing tested draft #737 is the continuation, not a second build. Reconcile latest shared Arcade files and use scoped release/real-device acceptance.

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
