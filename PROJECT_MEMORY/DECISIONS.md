Older decisions: DECISIONS_ARCHIVE_20261203.md (full copy).
2026-12-04 12:20 PT | Relay deploys | A single shared asset (me.js) may be pushed to the relay with the same admin/put call mc_v3/publish.sh uses, without running the full publish, when the Opal is unreachable; the Opal copy then lags until the next publish | Claude, under standing delegation

2026-12-03 17:37 PT | UI verification | Andrew approved replacing the blanket full-layout-matrix rule with scope-based checks: scoped page/state/viewports for isolated changes; full matrix for shared styles/components/tokens, guard tooling, or multi-site changes. Unrelated findings do not block isolated releases; report them separately. For sites absent from the guard, use targeted tests plus phone and desktop visual inspection. | Andrew

2026-12-01 23:38 PT | Player Rounds | Show the actual rounds with a view of performance, natural to the existing design, good for 2 or 20 rounds; no sparse cards | Andrew
2026-12-01 23:41 PT | Stats | Remove "Best round (strokes)"; it is not useful | Andrew
2026-12-01 23:43 PT | Stats | Replaced with Birdies per round; Stats glow leaderboard shows Best round vs par | Claude
2026-12-01 23:59 PT | Home icon | With a name selected, the top-left HBNF icon shows that player's current tag number (none if no tag), exactly like profile icons | Andrew
2026-12-02 00:00 PT | UI rule | Never tiny text with giant boxes or buttons; text readable, controls compact, everywhere | Andrew
2026-12-02 | Cart tray is never on the bottom edge; no home map Layout button (menu has it); menu destinations open as real pages, not an overlay browser; no links to legacy scorecard pages | Andrew
2026-12-02 | No page column reserved for the Cart tray; Start on Cart opens HBNF and the live round shows on the home page | Andrew
2026-12-02 | A live round appears as a default Live tab on home (full map, scores, leaderboard), easy toggle back to Home, never cart controls | Andrew
2026-12-02 | Cart tray is for controlling the cart only: no map, hole numbers or leaderboard | Andrew
2026-12-02 | A selected hole shows its length on the map itself, beside the line, in the difficulty colour, without clutter | Andrew
2026-12-02 | Player Rounds summary values must be visible at every window size | Andrew
2026-12-02 | Stats shows the key current-season stats first; deeper league stats stay, organised below or in tabs | Andrew
2026-12-02 | Use visuals widely (as Winning score / Players), always with the numbers, including on player profiles | Andrew
2026-12-02 | Any mention of a round, stat or player that has a formatted view is a link; a chart column opens that week | Andrew
2026-12-02 02:14 | Rejected the 02:08 Stats redesign as cluttered, random and unintuitive; whole page, all tabs, to follow design best practice with Claude making the recommended choice | Andrew
2026-12-02 | Stats pattern: one sortable table per tab, little else on screen; no repeated rankings of the same data | Claude, delegated by Andrew
2026-12-02 02:56 | Printed players sheet is one page; light guides never trigger a print popup, use no more space than needed, and 2-person fits two copies filling the page | Andrew
2026-12-02 | Printing runs from the page itself (shadow-root document), no print iframe; saved copies are served before waiting on the database | Claude
2026-12-02 11:39 | Supabase disk IO exhaustion must be permanently corrected | Andrew
2026-12-02 13:21 | Supports the Cloudflare migration; first wants proof whether Dyed & Unattached / Good Work causes the usage; migration not started pending his go | Andrew
2026-12-02 13:25 | Approved the Cloudflare migration only if it harms no user experience | Andrew
2026-12-02 13:26 | Questioned the migration after Cloudflare daily request limit email | Andrew
2026-12-02 13:35 | Migration paused; reduce polling first; recheck usage and database memory | Claude
2026-12-02 PT | Good Work sign-in recovery | An authenticated confirmed-email account without a Good Work profile receives a separate self-service profile; do not attach it to a staged or seeded profile | Andrew: "Fix now"
2026-12-02 17:30 PT | Owner: white bars still on the Matrix, fix now (at course) | Andrew
2026-12-02 PT | Good Work admin activity | Andrew requested an owner view of any account’s sign-in and setup status; show account-level status, never private résumé/document contents | Andrew: "Rebuild the site such that I CAN, as admin, check in on the status/activity of any account"
2026-12-02 | Good Work resilience | Prevent transient sign-in/profile loading failures from leaving a newly registered person at a dead end; preserve strict owner checks and avoid changing profile data | Andrew requested further UX optimization for all users
2026-12-02 | Good Work owner dashboard | Andrew approved the recommended admin console improvements, rooted in UX best practice, while retaining the standing requirements for clean UX, useful functionality, and no unnecessary language | Site v105 published
2026-12-02 | Names | UDisc handle then display name resolved to league names at ingest; handles never stored. Public UDisc data has no real name for new players, so the first word of the display name is used | Owner 18:41 PT
2026-12-02 | Arcade | Phone shows score and lives as text; the in-matrix live score is suppressed on phones except Pong, dimmed on the cart, removed for Frogger | Owner 19:58 PT screenshot
2026-12-02 | Arcade next | Add Pac-Man and Excitebike (mirrors of the originals) and a racing game (selected: Pole Position, Namco 1982) on web and cart; NOT started, next chat | Owner 19:38 PT
2026-12-02 | g160 IRAM | writePixel, calculate_oscillators, Distance_Experiment, Scaledemo1 moved out of IRAM; IRAM has little to no headroom | build overflow
2026-12-02 | Arcade challenges | Recommended link-based asynchronous challenges over a native iMessage app; queued after the new games, not built | Owner question 20:20 PT
2026-12-02 | Next chat order | Site challenges first, then the three games, all in one pass, best practice at every decision point; iMessage out of scope | Owner 20:24 PT
2026-12-02 20:40 PT | Good Work job-link documents | Added the option to paste a public job posting link and prepare the selected profile's résumé, cover letter, and interview guide through the existing document flow. Only verified posting details are used; unsupported or closed listings are rejected. Andrew: “can we make it so that users can paste a URL for a job description, and the tool will generate a resume and cover letter based on their profile/resume/etc (exactly as it does for positions it surfaces)?”

2026-12-02 21:13 PT | D&U | Owner wants four additional low-cost lamps matching Pepe's existing lamps; no purchase authorized or made. Recommend matching 75W ceramic emitters, rather than 250W red bulbs.
2026-12-02 | Good Work account management | Setup progress must list each required step as done, not done, or explicitly skipped. Users can skip optional setup steps and revisit them; owner view displays the same progress. Account pause/restore is reversible. Permanent removal is scoped to Good Work profile data and must retain the shared Supabase Auth identity used by D&U | Andrew
2026-12-02 | Good Work custom job links | Andrew clarified that a pasted URL is only for reading job details and preparing tailored documents inside Good Work. No résumé, profile, application content, or generated document may be transmitted to the employer. Keep authentication and profile-scoped saving; do not add a third-party writing service. | Andrew

2026-12-02 22:00 PT | Cart physical handle | Andrew requests a handle/post that remains attached and folds quickly for transport, with sturdy course feel and an integrated cleaner putter organizer replacing the large Infinite Discs pouch. Reuse or modify existing components as useful. Design review recommended a mechanically locked metal pivot and retained discs; no final hardware choice or purchase authorized. | Andrew

2026-12-02 22:05 PT | Cart physical handle correction | Andrew: the failed lower handle part was replaced; the cart is stock Rogue Iron V1 or V2. He expects the lower mount need not change. Design recommendation moves the pivot above the sound stock fixed shaft and preserves the lower bracket; exact revision and geometry require direct cart check. Supersedes preceding V3-family assumption. | Andrew

2026-12-02 22:20 PT | Cart folding handle | Andrew: stock removable upper handle/grip is not telescoping; previous forward fold leaves grip protruding upward. Discard previous build and start a new one, with a real replacement putter pouch design. Root final design in affordable parts actually purchasable from Amazon or nearby hardware retailers. Prior telescoping and single-joint proposals withdrawn. | Andrew
2026-12-02 22:25 PT | Cart design recommendation | Ground-up candidate uses a new straight left-to-right crossbar grip on a replacement square-tube mast; during forward folding around a left-to-right base axis, the crossbar remains horizontal and does not stick upward. One positively locked base pivot, no grip hinge or telescoping section. Exact cut lengths and receiver fit still depend on the physical cart. This is an advisor recommendation, not owner acceptance or a build. | Codex
2026-12-02 22:53 PT | Cart physical handle | Andrew supplied three photos of fully equipped cart and confirms lid top to highest handle point is 33 inches; accept this measurement. Many attached items complicate folding. He explicitly requires asking when the photos do not establish a premise. Prior one-pivot straight-crossbar recommendation withdrawn until attachments and stowed constraints are identified. | Andrew
2026-12-02 23:00 PT | Challenges | Both players get the same seed; one attempt, claimed at start; 7 day expiry; a claim unfinished after 24 h is a forfeit ranked below every score; direct challenges can be played only by the two named players, link challenges by anyone; head to head record computed per pair from finished shared-seed challenges; Pong ranked by margin. Basis: asynchronous score-challenge practice (equal conditions, single attempt, expiry). | Claude, owner delegated
2026-12-02 23:00 PT | Challenge UX | Full-width Challenges bar above the games (Your turn, Waiting, Open) and a popup, no new page; header keeps only the menu button; rematch and share link; league names through the existing resolver. | Claude, per owner rules
2026-12-02 23:00 PT | Touch controls | Large adjoining thumb zones labelled by direction, visible during countdown, one thumb per screen edge in landscape, swipe on the picture, held buttons resent every 300 ms (basis: Apple HIG game controls). | Claude
2026-12-02 23:00 PT | Games | Night Maze, Dirt Track, Grand Prix follow the originals' rules, levels, difficulty and scoring with our own names, characters, mazes and art; no original branding. Where sources conflicted on Excitebike track times, one set was chosen; Dirt Track scoring is our definition. | Claude
2026-12-02 23:00 PT | Web push | Only in the installed web app after a tap; payload-free VAPID so no content passes through push services; private key and secret only on the Mac and as hbnf-arcade worker secrets; database holds the secret's hash; endpoint host allowlist. No cost. | Claude
2026-12-02 23:00 PT | Firmware check | After every flash, game status responses must be non-empty and uptime must rise across repeated calls before the flash counts as good. | Claude, from the g161 lockup
 
2026-12-02 late PT | Cart post scope | Entire post apparatus to be replaced while preserving attachability of existing grip, Resonator, phone, iPad, cup holder and other mounted equipment. Replace Power Pocket function with more elegant putter organizer. Do not infer that the stock upper grip telescopes. 33-inch rise above lid is owner-confirmed. Fold orientation remains a clearance question until rear view and transport conditions are known. | Andrew

2026-12-02 23:10 PT | Cart folded state and pouch capacity | Andrew says folded post and loaded disc holder may cover lid; lid opens after unfolding. Current pouch routinely carries 9-12 discs. Rear photo shows gray components-box door open at lower left; do not treat that open door as stowed clearance obstruction. | Andrew

2026-12-02 23:30 PT | Cart transport envelope and suggestion status | Andrew measures black lid depth front to rear at 14 in. Folded total above lid ideally <=12 in; 18 in is hard upper limit and more than 12 is acceptable if genuinely needed. A stock angled grip pointing up in folded state is acceptable if it scarcely exceeds iPad/Resonator. Owner's forward-lower/backward-upper two-fold sketch is nonbinding, to be used only if sound. | Andrew

2026-12-02 23:24 PT | Arcade grading: separate 'challenges / head to head' row reads as separate things; interface feels like emulator buttons, not an arcade. Overhaul the UI within the HBNF design language | Andrew

2026-12-03 00:30 PT | Layout-guard runtime is unacceptable and has hindered work for over a week; permanently fix it so the same coverage takes far less time | Andrew
2026-12-03 00:36 PT | Every run must clean up after itself: automatically delete, from the Mac, Drive and everywhere else, anything it identifies as truly no longer useful (example: an old build with nothing not available elsewhere). Goal: no wasted storage | Andrew
2026-12-03 00:36 PT | Explicit permission to manage and edit any files and folders, including local-roots | Andrew

2026-12-03 | Good Work | Andrew authorized a comprehensive repair after reporting that listings were inaccessible until saved and the Jobs view showed only saved work. Keep discovery and saved jobs distinct, allow full posting review before saving, and never send résumé or profile content to employers. Preserve employer-provided facts and structure; do not invent missing listing details. | Andrew
2026-12-03 | Good Work interface | Reduce visual clutter and repeated actions: one job-level preparation action, a unified Job / Prepare / Track workspace, and one selector for the available preparation tools. Preserve direct access to the full listing and private profile boundaries. | Andrew
2026-12-03 | Good Work discovery results | Apply the concise job-workspace pattern to search results: show only core job facts, keep full employer text expandable in Good Work, and open preparation directly from the result action. Avoid repeated search-scope metadata and external links for reading. | Andrew
2026-12-03 | Layout guard | Runs every page run independently, caches a green whole-site pass by content, --fast for iteration. Coverage unchanged | Andrew asked for a permanent speed fix; Claude chose the method
2026-12-03 | Cleanup | scripts/cleanup/run_cleanup.py runs at the end of every run on the Mac; deletes only rebuildable material | Andrew 00:36 standing rule
2026-12-03 | Good Work UX | Keep job discovery and preparation as one clear workspace: one primary action per job, Job / Prepare / Track controls before long employer text, and expandable details. Home should show one contextual next step and avoid duplicated routes or actions. No backend or user-data changes.
2026-12-03 02:09 PT | All projects | "Set everything up to work perfectly for all future chats/tasks: retrievable, up to date, etc. no exceptions." Also: he is a layman and expects Claude to judge technical matters itself | Andrew

2026-12-03 | Good Work search quality | A match is not considered fully vetted from its search title alone when the actual posting description cannot be read. Keep this limitation visible in project truth; do not claim verified relevance. Andrew authorized authenticated read-only search for QA; no job decisions or profile data may be changed.

2026-12-03 | Good Work | Preserve v119 as current Site release and deploy Ashby/Lever public posting readers as D&U Edge v12 with JWT verification. Authenticated search is authorized only for read-only QA; no job decisions or profile data changes. Live search shows the reader works for Rula, but relevance/compensation accuracy remains unresolved; do not claim final rollout readiness.
2026-12-03 10:21 PT | Arcade | Excitebike (Dirt Track) "comically terrible": fix or remove. Removed from the phone/web arcade: not reproducible legibly on 32x16 | Andrew / Claude judgment
2026-12-03 10:30 PT | Arcade controls | Tap and slide anywhere, not on-screen buttons; all games | Andrew

2026-12-03 12:14 PT | Good Work documents | Andrew requested a complete overhaul of résumé and cover-letter templates and editing. Use structured paragraphs, headings and bullets, distinct polished document layouts, and preserve legacy saved content. No unverified claims or fabricated personal details; keep the change frontend-only.

2026-12-03 13:37 PT | Arcade | "Ok I approve the three you recommended" (Connect Four, Dino Run, Tron). Wants to hear other viable games afterwards | Andrew

2026-12-03 Owner: build Air Hockey, disc golf Putting, Lunar Lander; skip Missile Command (cannot aim with eyes on the matrix) and all other ideas. ANIMartRIX Spiralus2/Caleido3 call render_value through a volatile pointer to fit fast memory.

2026-12-03 PT | Good Work documents | Keep résumé experience entries clearly structured as role headings, employer/location paragraphs, and achievement bullets, including when upgrading legacy text. Keep cover letters conventional and uncluttered; place document actions where users can reach them before scrolling. Preserve user-edited structure and avoid invented claims. Andrew requested a tidy, visually compelling, share-ready result.

2026-12-03 PT | Good Work release | Andrew authorized a one-instance override of the phone-review-before-publish instruction and directed direct publication of the two focused visual fixes. Preserve the existing public Site audience; no backend or account data changes | Andrew

2026-12-03 Owner: online 2-player only if certain of no usage-limit risk on any platform. Result: not built.


2026-12-03 PT | Good Work sign-in | Preserve D&U Auth rate limits. The failure pattern was invalid or expired one-time email links followed by rapid resend attempts that hit the configured limit. Andrew authorized a frontend recovery fix and release. v124 adds duplicate-submit protection, a per-address countdown based on rate-limit responses, a conservative cooldown after uncertain network results, and clear instructions to open the newest link once. No test email or profile/account change.

### 2026-12-03: Preserve durable browser sessions across Site releases
Andrew reported repeated sign-in link prompts after frontend updates. Existing Supabase persistence was enabled, but the app rendered sign-in before initial session restoration completed. Keep the current D&U localStorage key stable and render a restoring state until Supabase reports the initial auth state. This prevents a transient null session from appearing as logout; browser storage clearing, explicit sign-out, revocation, or another browser/device still requires sign-in. No auth settings or account data changed.
2026-12-03 16:55 PT | DONE LIVE (no code change to hbnf main worker): hbnf cron schedule changed from '* * * * *' to '*/5 * * * *' plus '* 0-7 * * WED' (UTC; every minute only during Tuesday round windows). Rollback: PUT workers/scripts/hbnf/schedules [{cron:'* * * * *'}]. Confirmed 00:45 and 00:50 UTC runs. A round bound on any other day syncs every 5 min: add its day to the cron. hbnf-oneoff idle memo 270 s (version bc4d5459-0172-4f99-a833-2cf0f9a504d8, rollback f3d6a38f), skips only part of idle minutes. FOUND DEAD: Opal cart bridge (desired state unchanged since 11-22, no writer in any worker or DB stats) and telemetry (flag expired 11-26). PENDING router: bash ~/local-roots/work/cart_router_usage.sh retires both, agent idle 300 s, relay idle 120 s (supersedes the 15:58 values). Estimated total cut about half; under 1 GB/month is NOT yet proven; dashboard check scheduled 12-06. RULE: no new polling of Supabase from any device or cron without an idle interval of 120 s or more and a logged row estimate.

2026-12-03 17:05 PT | Owner: live rounds must be LIVE. Supersedes 16:55: hbnf cron now '* 0-7,23 * * *' plus '*/5 8-22 * * *' (UTC; every minute every day 3pm to midnight PT, winter and summer). hbnf-oneoff idle memo reverted (version f3d6a38f; first score within 60 s, 30 s while active). Router script no longer slows hbnf_relay (matrix scores stay 45 s idle, 15 s active). Estimated total cut now under half (about 45 percent). Do not trade live-round freshness for quota.

2026-12-03 17:20 PT | DONE LIVE: one-off scoring starts from 'Start on cart' by database trigger; no idle polling (see ONEOFF_WAKE_20261203.md). hbnf main worker NOT changed (latest uploaded version is the regressed one; unsafe). Glow schedule unchanged since 17:05.

- 2026-12-03: hbnf cron limited to Glow days (WED 0-7, TUE 23, daily 18:00 UTC). Cron only, no code upload. Details ONEOFF_WAKE_20261203.md.

- 2026-12-03 19:30 PT: hbnf latest version repaired (v441 5d2dc545, not deployed, identical to live). Arcade requests recorded: game guides, starred players, challenge from game select. See ONEOFF_WAKE_20261203.md.

- 2026-12-03 19:34 PT: hbnf v441 (5d2dc545) deployed by Andrew and verified live. Rollback 1fedce2a (v438). Source worker/hbnf-v441/.
- 2026-12-03 19:28 PT: Andrew: build arcade visual guides on selection (Putting wind unclear), star players for quick challenges, Challenge option on game selection. Starred list is per device (Claude choice).

2026-12-03 20:10 PT | Arcade game guides, starred opponents, Challenge beside Play | DONE, LIVE on phone arcade after Andrew's "merge and deploy 614" (PR 614, c17a0e3; hbnf-arcade 72bd968f-7349-4e50-a7af-c9b58cfe7d10; rollback Mac work/hbnf-arcade/worker_prev_c17a0e3.js). Supersedes the 20:00 not-merged line. Verified live: Putting popup. Cart copy: asset v128 on this PR, deploy gate passed (984 runs, 0 failures), NOT merged; cart_update_g163.sh still publishes b14a7ec. Not tried on a physical phone.

2026-12-03 20:12 PT | Cart copy of arcade guides | PR 615 MERGED (21563ab) on Andrew's approval; Mac work/cart_update_g163.sh now publishes Mission Control 21563ab (source work/_mc/mc_src_21563ab.tgz, sha256 dc472ac5474ded6305aa6b522cd0be99d1189e2d3a2889cbdb3b141898c27e89). Script edited, NOT run; relay and Opal untouched. Supersedes the 20:10 'cart copy waits' text. HOLD: a parallel chat is repairing Opal connectivity; do not run cart_update_g163.sh or cart_router_usage.sh until it is done. If it changes mc_v3 or Opal files, re-point the script first.

- 2026-12-03 20:20 PT: Opal switch_interval 45; router usage cuts and cart g163 + Mission Control 21563ab installed and verified. Opal short internet drops still open. See ONEOFF_WAKE_20261203.md.

2026-12-03 20:50 PT | Owner dashboard | Andrew: 'Build an owner-only admin dashboard covering all my sites... one dashboard, built into an existing admin page where possible, no extra standalone pages. Sign-in enforced on the server. No new cost, no tracking cookies, no secrets in any repo. It must not threaten any usage limit: load data only when I open it, cache it, no polling... Real data only, label estimates. No explanatory text on screen. No scrolling on iPad mini landscape, and good on iPhone.' | Andrew
2026-12-03 21:25 PT | Owner dashboard | Placed in Local Roots /admin; 15 min server cache; Supabase logs are not queried (egress and log figures are dated recorded readings); email counts are digest only (Resend key not repurposed) | Claude
- 2026-12-03 21:10 PT: Opal drops fixed (duplicate IP; new uplink MAC, address .87). Admin dashboard requested for a new chat. See ONEOFF_WAKE_20261203.md.

2026-12-03 21:19 PT | Arcade instructions | Guides "INSUFFICIENT". Minimal words allowed; mirror the real games' succinct instructions with illustrating visuals; adapted games and phone controls follow the same style; ground in real practice. | Andrew
2026-12-03 PT | HBNF physical tee markers | SVG v1 created and geometry verified: 21 three-inch circles (3 x 7), 0.5-inch closed plus apertures with 1/16-inch arms, 1/4-inch spacing, 9.5 x 22.5-inch layout. Owner specifies HOOLOURUM 12 x 24-inch 10-mil sheet and no separate test cut. Best reported starting settings: fresh Deep-Point blade, max custom pressure, 4x, More; https://www.reddit.com/r/cricut/comments/1wuls2j/10_mil_mylar_how_to_cut/ (machine and brand unspecified); Cricut explicitly requires material-specific validation https://help.cricut.com/hc/en-us/articles/360009383274-How-do-I-change-the-cut-pressure-on-my-machine. Physical cuts, Design Space import, peg fit, and durability are untested. No hardware, live systems or production data changed. | rollback: revert documentation PR | next: owner import/read dimensions, production cut only if accepts remaining uncertainty.

2026-12-03 PT | HBNF physical tee markers | Owner requests more spacing. SVG v2 retains 21 circles (3 x 7), 3-inch diameter and centered 0.5-inch plus apertures with 1/16-inch arm widths. Gaps increased from 1/4 inch to 1-1/8 inch horizontally and 3/8 inch vertically; 11.25 x 23.25-inch overall footprint fits 11.5 x 23.5-inch usable mat. Verified digitally by reopening and checking 42 closed contours, centers, dimensions and bounds. Physical cut and Design Space import not tested. No hardware or live systems modified. | rollback: SVG v1, PR 622 | next: owner imports v2.

2026-12-03 PT | HBNF physical tee markers | Owner has only standard Fine-Point blade and needs immediate cutting. Revised guidance only: Explore 4, existing v2 SVG, purple StrongGrip 12x24 mat, Fine-Point custom material pressure 350, 3x, Default; inspect while mat loaded, repeat only if machine permits and material secure. Cricut Explore 3/4 official Mylar baseline is 292, single pass, Fine-Point (https://help.cricut.com/hc/en-us/articles/360009504773-Which-materials-can-I-cut-with-my-Cricut-smart-cutting-machine); community 350/3x advice and subsequent success on unspecified thickness https://www.reddit.com/r/cricut/comments/1iu6do0/advice_cutting_stencils/. Exact 10-mil HOOLOURUM Fine-Point result remains untested; no hardware operation, file revision, or live-system changes. | next: owner physical result.

2026-12-03 PT | HBNF physical tee markers | Owner reports Explore 4 refuses loaded 12x24 mat with error requiring 26 inches, detecting 24 inches; Mylar already mounted, v2 preview fits. Likely mat-length sensing error, not confirmed. Guidance: confirm On Mat 12x24, power off/unplug, clean left material sensors per https://help.cricut.com/hc/en-us/articles/10241984497047-Roller-bars-continuously-rolling, reload; community-reported opaque trailing-edge tape tab workaround https://www.reddit.com/r/cricut/comments/1ss3kk0/error_message_and_cricut_support_wasnt_super/. No cut, hardware action, SVG change or production changes performed. | next: owner retries load and confirms outcome.

2026-12-03 23:33 PT | Owner dashboard | Andrew: dashboard on Mac Chrome was "Terrible. Tiny. NOT user-optimized." | Andrew
2026-12-04 00:10 PT | Arcade guides rebuilt to mirror the originals (owner 2026-12-03 21:19 feedback) | DONE, LIVE: PR 620 merged (6e168f2), PR 627 merged (3a98441). All 15 games: objective line, controls, point table with dot-matrix sprites in engine colours, 2-player line on the cart; every value checked against hbnf_games.h and arcade.js gestures; sources per game in handoffs/TASK_arcade_instructions.md. Snake copy fixed (edges wrap). hbnf-arcade 59089dbe-a7fb-4ea0-ba52-c804c448c5c1 (rollback Mac work/hbnf-arcade/worker_prev_3a98441.js; deploy file arcade_worker_3a98441b.js). Guard: 1122 runs, 0 failures; all 15 guide states added to sites.mjs. Live check iPhone 390: all 15 guides fit with no scroll. Cart copy (Mission Control on relay and Opal) NOT republished: other chats may be on the Opal; republish with mc_v3/publish.sh once it is free.

2026-12-04 00:00 PT | Optimization | Andrew: "I approve any/all of your best recommendations... you may change or consolidate or remove [automated tasks]... only use usage allotments to the degree actually necessary... updates must IN NO WAY CHANGE OR HINDER OR REDUCE THE QUALITY OF the user experience." | Andrew

2026-12-03 PT | HBNF physical tee markers | Created vinyl overlay v1, 21 solid 2.9-inch circles with 0.25-inch gaps, 9.2 x 21.8-inch layout, 0.05-inch radial inset on 3-inch Mylar v2. No center aperture: owner requires continuous green glowing face hiding stake head. Reopened SVG and verified 21 closed circular paths, exact dimensions and mat bounds; SHA-256 627485a05e8f0a0678cb46d09b022165ad42eac871be5f1dc42eb7999c7d929d. Recommend Fine-Point, StandardGrip, permanent vinyl default as starting point and verify kiss-cut before production; stake-head profile, physical bond and cut not tested. No hardware or production changes. | next: owner applies after seating stake.

2026-12-04 00:45 PT | Identity | Andrew: if Matt and Matt L. are very likely the same, merge under "Matt" | Andrew
2026-12-04 00:45 PT | Tidying | Andrew: skip inconsequential tidying; Chrome zoom is his, do not mention it again | Andrew
2026-12-04 01:15 PT | Supabase Disk IO | Andrew: another Disk IO warning after days of fixes; "review, assess, and advise". Keep Disk IO and memory separate from usage quotas; test the memory explanation against data; no routine log queries; safe reversible work only, verified by measurement | Andrew
2026-12-04 01:45 PT | Supabase Disk IO | Finding: swapping, not queries, is the IO (DISK_IO_20261204.md). Not changed: shared_buffers (Postgres touches only about 45 MB of it). Recommended: owner restart plus recorder restart, 24 h test; if IO stays over 5 MB/s, no $0 Supabase setting fixes it and the $0 path is a staged move of the live data path to Cloudflare D1 (Workers about 11k to 16k of 100k requests/day). Earlier claim "cached read proxy is the permanent fix" corrected to "resilience, not a fix" | Claude
2026-12-03 20:21 PT | Opal hold | Andrew: "Opal chat done". Hold lifted (from PR 618) | Andrew

2026-12-04 01:20 PT | Growth | Andrew: open but inactive browser windows must not eat usage in any capacity; design for sustainable growth as he shares the sites. Approved deleting the listed unused workers | Andrew

2026-12-04 01:34 PT | Idle guard | Andrew: "deploy the idle guard" | Andrew
2026-12-04 01:34 PT | Disk IO test | Andrew: do all steps on my behalf, including the 24-hour check; explicitly authorizes the restart; no costs, no external communication | Andrew

2026-12-04 01:36 PT | Name picker | Andrew: a long wall of name buttons is not intuitive; the choose-name prompt appears too often, even for him; remove the friction | Andrew
2026-12-04 01:41 PT | Follow-ups | Andrew: he cannot be responsible for remembering follow-ups; deliver results at normal waking hours (next morning), not overnight. Result check moved to 12-05 09:20 PT (trig_01J6Yb6SXea4rPUT4Dnuyqhv); 01:50 trigger deleted | Andrew

2026-12-04 01:44 PT | UI | Andrew: dashboard buttons comically large; carets too close to box edges; admin banner huge and empty with tiny text; fix on public site too if present. Then: "deploy the name picker" | Andrew

2026-12-04 | Good Work documents | Andrew required deeper primary-source research and substantive further improvement to document effectiveness and formatting, with Word as master and PDF derived from it. Keep claims tied to each profile's saved facts, support sparse and rich histories without fabrication, and test rendered output. The v131 frontend release implements the scoped improvements; no Docs integration or backend change. | Andrew
2026-12-04 | Good Work document presentation | Keep on-site contact display consistent with the editable Word master and derived PDF. If the generator omits a clearly parsed full street address, the on-site document preview should show the same city, state and ZIP. Released in Site v132. | Codex implementation of Andrew's document-quality request

2026-12-04 09:41 PT | Dashboard and stats | Andrew: the dashboard is an overwhelming wall of data and must forefront what matters, for a layman; visit and engagement stats are invalid because they count his own visits from iPhone, iPad Pro, iPad mini and Mac, and must exclude his and Claude interactions | Andrew

- 2026-12-04 14:40 PT | Andrew: views and visits must be clearly differentiated or one eliminated; unique visitors wanted as headline metric. Decision: views removed; visits kept as sessions; unique visitors shown daily with peak (period sums not valid).


2026-12-04 PT | Good Work document-generation decision | Keep Word as the single document master and generate PDF from the same document model. The generator must select only candidate facts supported by the profile and the verified posting; missing high-consequence requirements are shown for review rather than filled with generic or invented claims. The professional review of three real Andrew job packets is recorded in becca-site/docs/document-quality-audit-2026-12-04.md. Site v135 is the current rollbackable production result; subsequent UX requests are a separate pass.

- 2026-12-04 14:50 PT | Andrew: 480 unique 'visitors' not credible; asked for accuracy. Decision: visits only; no per-browser ID (no-tracking rule); bot score unavailable on plan.
2026-12-04 15:16 PT | Good Work | Andrew requested full ownership of a connected product-quality pass: task-led Home and job view, structured preferences and résumé, evidence-based documents and interview preparation, search quality, admin separation, cross-device QA, D&U-only backend, no Supabase logs, no test accounts, no email, no HBNF changes, and release evidence before grading. v137 is an interim UI release, not acceptance of the full work order.
2026-12-04 15:24 PT | Good Work | Continuing Andrew's full-scope instruction. Record last search and document activity only on explicit user actions; owner overview reads compact activity fields without private document contents. D&U-only migration; no HBNF access.
2026-12-04 15:33 PT | Good Work owner requested completion of the entire scoped product-quality pass without another interim reply. Execution decision: deploy v138 after 140 passing tests, D&U-configured build, and local flow inspection; retain v137 as rollback while live checks continue. No account enrollment, employer application, HBNF change, or external message was authorized or performed.
2026-12-04 15:37 PT | Good Work release decision: a live v138 Workable listing lacked a readable description although Workable officially exposes published descriptions at www.workable.com/api/accounts/{account}?details=true. Deployed one function change to D&U job-search-ingest-public v16; keep v15 for rollback.
2026-12-04 15:51 PT | Good Work owner objective requires Home to surface applications needing action. Execution decision: add a narrow, read-only, member-guarded D&U RPC that exposes application status without private document contents; no account or job rows changed.
2026-12-04 15:42 PT | Good Work execution decision: publish v139 after local tests to make Home application status and saved-listing context visible; retain v138 as rollback until live checks. No user account, application, or job row was changed by the release.
2026-12-04 15:42 PT | Good Work release decision: immediately restored Site v138 after live v139 Jobs crash. Source cause was a missing preview parameter in Jobs component. A corrected release requires fresh deployment and browser verification.

- 2026-12-04 17:35 PT | Andrew: separate own visits from visits by day, non-actionable attention items removed, wants depth/UX. Decision: owner-free totals from Dec 4, faded history, alerts only for actionable live items.

## 2026-12-04 Arcade UX overhaul (owner request 18:31)
- Hold-to-quit replaced by a tap Pause button (corner, 46px) opening a Resume/Quit sheet; on-device games truly pause (engine clock frozen, auto-pause when the app is hidden); cart mode Resume just closes the sheet.
- Every guide and briefing now carries Format / Ends / Win rows per game (RULES in arcade.js), shown before play, practice, challenge and accept.
- Racer: HUD says Qualifying (lap time of 73) then Race lap n of 4 with time left; toasts on qualify to race and each lap (+65 s); game over states why (missed qualifier, time ran out, race finished).
- Challenges: share text names the challenger, game and score to win; link opens a landing briefing (challenger, result to beat, one attempt on the same course, time left, rules, controls, Play).
- DEPLOYED 2026-12-04 19:00 PT after Andrew said "Deploy": hbnf-arcade patched through the Cloudflare API (wrangler on the Mac has no API token; live bundle is esbuild-wrapped, so arcade.js, arcade.css, local.js were patched in place with hash-checked diffs; secrets PUSH_SECRET and VAPID_JWK kept; cache version ux1x9to4w8, previous b4f27d1a08). Rollback: redeploy the previous Cloudflare version of hbnf-arcade. Mac local-roots/work/hbnf-arcade/arcade_worker_ux1.js is the full unbundled build of the same sources. Opal copy of arcade.js still to deploy when Andrew is home (separate gate).

## 2026-12-04 19:10 Arcade briefing made succinct (owner: screen overwhelming)
- Cabinet, ready and challenge briefings now show: screen, one-line objective, "Win" line, control chips, and a collapsed "Scoring and details" (Format, Ends, scoring table, wind, 2-player note). Buttons stay above the fold. DEPLOYED 19:10 PT (V ux2x9u2tj8), live files verified identical to repo.

## 2026-12-04 19:30 Arcade instructions rewritten in plain language (owner: wording was confusing)
- All 15 games: one-sentence goal, plain control labels ("Slide up and down to move your paddle"), 3 short scoring rows with units, "Win" line states the real win condition. Source: GUIDE and RULES in mc_v3/site/arcade.js.

## 2026-12-04 19:45 Grand Prix lap progress bar (owner: no way to tell when a lap ends)
- Phone HUD shows a full-width bar with a FINISH label for the current lap (qualifying and race). The engine does not report lap position, so the client integrates the reported speed (lap = 4400 units); verified within 1 percent of the engine's true value in a side-by-side test (temporary engine build, not shipped). Lap-change toasts remain. Cart mode (no local engine) shows no bar. Shipping a real engine field would need a firmware-shared change; not done.
2026-12-04 20:43 PT | Good Work: v140 deployed after correcting v139 live Jobs crash. Live verification required before acceptance.

## 2026-12-04 20:00 Arcade audit of all 15 games (owner: find similar oversights)
- HUD labels now match the rules: Pong/Tron/Hockey show "First to N"; "You" vs "CPU" in solo duels; Breakout shows Balls and Wall 1 of 2; Invaders Bases and Wave; Frogger Frogs and Round; Lander Ships and Level; Tetris Level. Game-over screens state why the game ended for every solo game; Breakout and Dino units fixed (points, obstacles). Racer lap progress bar deployed with this.


## 2026-12-04 | Good Work
Andrew requested completion of the full Good Work product-quality pass without sacrificing scope. Published v143 after live review caught interview examples leaking into unrelated question guidance; suggested outlines and “Relevant experience” now require question-matched profile evidence. Verified on the live signed-in role guide. Existing scope limitations remain recorded in the ledger.


## 2026-12-04 | Good Work verification supplement
Further read-only production QA after v143: signed-in owner People view shows last activity/search/document activity, daily email state, setup completion, and account access for four accounts; 390px Chrome views of Home, Jobs, Preferences, résumé editor, and People dashboard fit without horizontal overflow. No forms were saved and no account/job/activity data changed. Native iPhone Safari, new registration, and failed-network/save/generation scenarios remain unavailable or unperformed.

## 2026-12-04 | Good Work document-quality follow-up
Andrew reiterated that the document system must eliminate wasted contact lines, strengthen cover-letter substance, improve resume hierarchy, include a suitable summary, keep the resume to one page when supported, and tailor the packet to the actual role. Follow-up implementation filters industry-specific supplied summaries when the job lacks matching domain language and removes the unsupported claim that experience “connects directly” to an unreadable posting. Cover-letter opening names the applicant's recorded roles. These changes are local only: source push authentication failed twice; no release or live verification occurred. Preserve user edits and do not infer fit from an unavailable job description.

## 2026-12-04 | Good Work v145 release
Andrew explicitly authorized independent recovery using Sites, Chrome, ChatGPT, GitHub and local resources without cost or external communication. Reused the previously successful Sites Git credential command after discovering that later attempts used a different command shape. Pushed existing source commit and published v145 to the current Site audience. Live résumé for Oula omits an education-specific summary when the healthcare posting lacks matching résumé summary support; cover opening names recorded roles. Keep the healthcare leadership review warning and require human review of the posting before use.

- 2026-12-04: Traffic daily-visits query split from breakdowns with retry (Cloudflare returned a single capped row once).

## 2026-12-04 | Good Work v146 document quality
Andrew rejected narrow symptom fixes after showing that the live résumé copied first-person Preferences text into Relevant Skills, lacked a professional summary, and used excessive bullet spacing. The document system now treats Preferences as evidence inputs, generates employer-facing categories and summary prose from supported experience, and keeps user-edited document overrides distinct. Broader experience selection uses remaining one-page space; résumé export writes compact bullet glyphs instead of a large numbering tab gap. Live Oula PDF was inspected before completion; no unsupported healthcare qualification was added.

## 2026-12-04 | Good Work v147 posting context
For saved jobs with a missing description, fetch the supported employer posting on detail open and use its readable text for job review and document tailoring. Preserve existing descriptions and user edits, retain the existing signed-in reader and supported source guard. Andrew requested a comprehensive document system pass; live Oula readback of this final integration is pending because Chrome automation detached.
## 2026-12-04 22:55 Bluetooth controllers for cart games and phone arcade (owner request 21:45)
- Owner goal: two Bluetooth controllers, one per player, for cart games and phone arcade; no typed addresses, no second home-screen app, clear status per controller; keep touch.
- Decision (Claude, technical): controllers pair to the phone or iPad running the arcade page (browser Gamepad API), not to the cart. Reason: Elite ESP32 has ~42 KB free heap and a nearly full OTA slot, the Opal has no Bluetooth, and the cart already accepts two players by client id, so no firmware risk. Two controllers on one device seat both players there; one controller per phone also works (each phone is its player).
- Hardware on record: two Stadia controllers (Bluetooth LE). No separate "Bluetooth module" exists in PROJECT_MEMORY, archives, AKS Drive or the Mac. Google's conversion site closed 2026-01; a backup tool exists on GitHub if a controller was never switched to Bluetooth mode.
- Limit stated plainly: the iOS 12 iPad mini cannot use the controllers.
- DEPLOYED 22:50 PT to hbnf-arcade (c1010682); Opal copy pending 2026-12-05.

## 2026-12-04 23:25 PT Correction and controller path (owner 22:43: module is in AKS; controllers delivered today)
- Module: ELEGOO ESP32-WROOM-32 dev board = GameBridge (AKS Delta Inbox 795, 851-866, 1021). The 22:55 claim that no module was documented was wrong; root cause: searched only PROJECT_MEMORY, Mac and Drive full-text for 'Bluetooth', not the Delta Inbox sheet or Amazon orders.
- Controllers: MOVONE Switch-style 2-pack (Bluetooth Classic, Switch Pro protocol), not Stadia.
- Recommendation (Claude, technical): cart games use the GameBridge: both controllers pair to the ESP32 in the box, which joins HBNF-Cart Wi-Fi and sends each player's input to the Elite game endpoint. Reason: no phone or iPad needed to play, works with the iOS 12 iPad mini, reconnects on its own, Bluepad32 supports Switch Pro and compatible clones on the ESP32's Bluetooth Classic radio, no Elite firmware change. Phone arcade keeps the browser Gamepad path.

## 2026-12-04 23:35 PT GameBridge firmware and Mission Control controllers launch (owner request: NEXT_SESSION item 0)
- Owner: build GameBridge (Bluepad32, MOVONE pair, HBNF-Cart 192.168.77.30, Elite /hbnf/g as two fixed client ids), Mission Control 'controllers' launch seating those ids; Wi-Fi password read from the Mac at flash time, never committed; build and test tonight, prepare the flash for 12-05, publish Mission Control to the Opal then, give physical and pairing steps, document and commit.
- Technical decisions (Claude): fixed ids 770301/770302; controller rules ported line for line from arcade.js and proven identical by an equivalence test; inputs ride pre-opened connections because the Elite server is Connection: close with a 3 s idle drop and Bluetooth forces Wi-Fi modem sleep; credentials and OTA key provisioned over USB into board flash (password source order: Opal uci, Mac Mission Control bundle, keychain); flash is automatic when the board is plugged in (watcher), so no Terminal step for Andrew; controller games write no leaderboard rows (couch rule).
- Note: the cart Wi-Fi password is already present in the repo by design in mc_v3/site/index.html (guest join QR); the GameBridge adds no copy.
2026-12-04 23:38 PT | GameBridge timing | Andrew: earliest physical work is 12 to 18 h away; questioned the long background job. Check moved to Sat 12-05 18:30 PT (one more at 21:30 if the board is not yet plugged in). Watcher kept: local loop, no usage. | Andrew
2026-12-04 23:43 PT | GameBridge | Andrew asked what more backend work would make 12-05 smooth. Done: restart-proof watcher, boot test while still on USB, BOOT-button prompt, no blind Wi-Fi switching. | Andrew
2026-12-05 09:22 PT | Disk IO | Test result: holding on a quiet day, thin margin; no migration now; final verdict after the 12-08 round (12-09 09:20 PT check) | Claude

## 2026-12-05 11:50 PT Arcade feel pass (owner request; lens 11:08)
- Andrew 11:08: Grand Prix round too long: drop qualifying, 3 laps instead of 4; arrow marks not uniform (up/down vs left/right); apply both as a lens to all games.
- Decisions (Claude, technical): rules changes live in the shared engine source (mc_v3/games/src/hbnf_games.h), not client hacks. Round-length lens: games that end on failure scale with skill and stay; fixed formats measured by design length; Pong to 11 was the outlier (Hockey 7, Tron 3 rounds, Putting about 40 s), now first to 7. Gesture marks are drawn shapes, never text glyphs (iOS emoji substitution). Sound and haptics added as one shared layer from engine status; no firmware event fields needed.
- Limit stated plainly: iPhone Safari gives haptics only during a touch, so collisions and lost lives vibrate on Android but not on iPhone.

## 2026-12-05 13:55 PT Box work plan: UV pigtail swap + GameBridge power (owner 13:42)
- Owner: the Typheoniks USB female pigtails (delivered 12-04) replace the two old USB female UV adapters (bar adapter failed, bar UV dark). Do both UV swaps and the ELEGOO install in one box session.
- Plan sent (Claude): existing wires stay on their terminals (reds on the fused 5 V 3-way lever, greens on Aux PWM2 IO26 bar / PWM3 IO25 rim). Old sockets removed; new pigtails joined with the CH-2 style spring connectors packed with the pigtails. Rim red is a 3-way solder-seal join (old rim red + rim pigtail red + ELEGOO pigtail red, red Kuject; blue if the pair will not fit) so the ELEGOO gets fused 5 V without a fourth lever slot. ELEGOO pigtail black to TOBSUN output minus (free since 11-15). Board taped pins-to-wall with electrical tape over pin tips, 3M 03614 over that, antenna end up and away from batteries and the Elite. Pigtail black on the UV lines is the switched return, not ground.
2026-12-05 13:36 PT | Arcade | Andrew: Grand Prix speed in mph instead of km/h. Done in the client display only (engine units unchanged). | Andrew
2026-12-05 12:10 PT | Arcade deploy method | Claude: hbnf-arcade deploys go through the Mac runner with wrangler deploy of the full built bundle (mc_v3/games/worker.py); the API patch method is not needed and cannot carry an engine rebuild. | Claude

2026-12-05 14:07 PT | Cart controllers | Andrew: the MOVONE controllers support vibration (documentation saved in AKS/Drive); add vibration that works intuitively per game, in appropriate contexts, when playing on the cart. Plan (Claude): GameBridge reads p1, p2, l, w from the Elite status it already polls and rumbles through Bluepad32 on events mirroring the phone FX layer (start, own point, opponent point in duels, lost life, Grand Prix crash = speed drop to 0, lap, win double pulse, loss long); frequent events (maze dots, bricks, invader hits, frogger hops) stay silent; one seat rumbles only its own controller. Check PR 666 (gb2) and the controller chat before editing mc_v3/gamebridge. | Andrew
2026-12-05 14:04 PT | Box work | Andrew asked whether to leave the Opal powered while he installs the ELEGOO and rewires. Answer: power everything down for the wiring; the Opal is not needed for the g164 build (Mac) and the flash needs the Elite and Opal both on. | Claude

## 2026-12-05 14:30 PT Box plan v2 supersedes 13:55 (owner: most elegant, fewest failure points; has spare lever connectors)
- Old USB UV sockets removed entirely with their wires. New pigtails go straight to terminals, one connection per circuit, no splices: 3-way fused 5 V lever replaced by a 5-way (fuse lead, rim red, bar red, ELEGOO red, one spare); rim black to Aux right column screw 2 (PWM3 IO25); bar black to screw 3 (PWM2 IO26); ELEGOO black to TOBSUN output minus. ELEGOO on top of the owner's stacked controllers, pins in white (never black conductive) foam, antenna end clear.

2026-12-05 14:45 PT | Cart rules | Claude: GP3/PW per-engine flags removed (one rule set everywhere) instead of setting them true; dead qualifying text deleted. Flash verification uses Grand Prix lap state, not the firmware name. | Claude
2026-12-05 14:50 PT | Cart controllers vibration | Claude (technical): patterns weak motor for dull hits (opponent point, loss), strong motor for sharp ones (own point); full rumble only for lost life and crash; new events replace pending pulses; no vibration toggle yet. MOVONE vibration documentation not found in Drive, AKS sheets by search, PROJECT_MEMORY or the Mac; built to the Bluepad32 Switch rumble driver; physical check with /buzz. | Claude
2026-12-05 16:30 PT | GameBridge link | Claude: fix the Opal isolation at its source (preferred) rather than routing controller traffic through the Opal; fallback is DNAT plus gb4 host change. | Claude
2026-12-05 16:45 PT | Arcade iOS 12 | Fix at the shared arcade.css level (intrinsic preview height, inset fallbacks) rather than a device-specific branch | Claude
2026-12-05 16:50 PT | GameBridge link | Claude (technical): path a fixed isolation at its source, but the Opal chip still drops 2.4 GHz client-to-client traffic, so path b also applied: GameBridge talks to the Elite through the Opal (port 8010 forward), gb4. Owner 16:21: finish fast, no repeated work; 16:27: Wi-Fi drops were from the restarts (finished). Owner 16:30: vibration test 'buzzed'. | Claude
2026-12-05 18:35 PT | GameBridge follow-up | The 21:30 Claude check was replaced by a local Mac watcher (no usage) that notifies when the board is linked. | Claude
2026-12-05 18:50 PT | One-off round end | Andrew (18:23): a live round must end on UDisc concluded, UDisc card deleted or gone, no score activity for a set time, or manual End; site and Matrix clear within a minute with no manual step; no orphan may persist beyond a short defined time; cover every path. Claude (technical): UDisc finished/deleted read from the scorecard page ends the round in seconds; timers idle 30 min, all 18 done 2 min, unreadable card 3 min, UDisc errors 15 min, no poll 20 min, hard cap 6 h; the same rule is applied when the site and Matrix read, so no closer is needed for the display to clear. Glow and Skins Matrix display hidden after 60 min without a league write.
2026-12-05 21:40 PT | Opal nginx | New gl-conf.d locations need /etc/init.d/nginx restart, never reload; record it so no session loses time on it again | Claude
2026-12-05 22:10 PT | UV fault | Claude: underglow is Elite bus2 pin 12, not the Aux; treat the TOBSUN 5 V output as the single suspect and test the fuse lead and the new 5-way lever before replacing anything | Claude
2026-12-05 22:20 PT | UV fault | Root cause is a single loose wire (Aux left GND to TOBSUN input minus), not the converter, the fuse or the new lever; no parts to replace | Claude
2026-12-05 21:37 PT | AKS tiered boot | Andrew approved Claude's PR #689 review recommendation: tiered boot read (core files, LEDGER snapshot and lane, DECISIONS newest 40; INVENTORY, WHERE_THINGS_ARE and archives searched on demand), compact LEDGER, enforce via the existing PR check. PR #689 qualification tools not adopted. | Andrew / Claude
2026-12-05 22:40 PT | Aux startup | Boot preset must leave both UV channels on at full and let the Elite's DDP set actual brightness; a boot preset that switches UV off is the fault, not a safety feature | Claude
2026-12-05 22:45 PT | Cart wiring | Andrew: lever connectors are the weakest link and ferrules as he crimped them pull off; wants a durable harness approach rather than more connector types | Andrew
2026-12-06 00:36 PT | Owner | One arcade only: the separate phone-arcade and cart-arcade pages must become one address that any device on the Opal can open, with controller-driven menu navigation (move through games, select, start). The cart controls page is to be phased out in favour of the tray | Andrew
2026-12-06 00:55 PT | Scheduling | Andrew: Claude is never permitted to decide that work waits. Claude wasted a day and then proposed deferring the remainder; that is unacceptable and must never recur | Andrew

2026-12-06 PT | Good Work execution | Andrew: continue existing project without rebuilding; regular ChatGPT handles independent research/review and Codex handles integration, tests and deployment; keep private mirror and shared pointer current, one-hour packages, no added spending, unauthorized production data changes, external messages, accounts or automatic applications. | Andrew

2026-12-06 13:51 PT | Cart Job 4 | Andrew reports: "Nothing happens when I tap the ?. And this overlay (top left of screenshot) is permanently on arcade screen". Screenshot also shows blank cabinet previews. No acceptance or hardware change. | Andrew

2026-12-06 PT | Cart Job 4 | Andrew: continue PR #713 in a one-hour pass; independently correct layout and routes, verify five indicators/previews/popup/controller behavior, gate, merge, publish and verify, with rollback and PROJECT_MEMORY; prefer deterministic scripts, no Codex unless unavoidable, consolidate Mac-only steps; authorized software only, no firmware/hardware/production data/unrelated changes. | Andrew

2026-12-06 PT | Good Work v152 release | Andrew authorized the scoped improvement release and required coherent batches, current source/memory/shared-state records, and no email, applications, added spending, unauthorized applicant-data changes or routine approval. | Andrew

2026-12-06 PT | Cart acceptance | Andrew reports both controllers finally vibrated/lit, but site says "box not responding", no connected visual indicator or control. Acceptance withheld. | Andrew

2026-12-06 PT | Cart controller recovery | Andrew: "GO. GET IT DONE. NO MORE OF THIS CORRESPONDENCE. THE WORK MUST GET DONE ASAP". Resume controller lane; no unrelated changes or repeated prompts. Earlier software-only release scope did not authorize a new firmware flash. | Andrew

2026-12-06 16:49 PT | Cart controller recovery | Andrew authorized a vetted GameBridge-only firmware update with rollback protection if necessary, preserving existing Bluetooth pairing, network settings and working cart functionality; requested actual paired-controller, indicator, navigation, game selection and gameplay verification, with no simulated acceptance. | Andrew

2026-12-06 17:27 PT | Cart controller recovery | Andrew reports he power-cycled after GameBridge OTA; direct status still timed out. Opal neighbor became FAILED.

2026-12-06 17:35 PT | Cart controller recovery | Andrew reports GameBridge connected over USB-C to the Mac.

2026-12-06 PT | Owner connected GameBridge directly to Mac over USB-C for serial diagnosis after board Wi-Fi failure. Current gb4 boots and saved Wi-Fi credentials are present; no association. This is a physical recovery step, not authorization to alter pairing or saved network settings. PR #718 remains open; actual navigation/gameplay not accepted.
2026-12-06 19:33 PT | Cart controller recovery | Andrew: "I restarted mac and now 11+gb free. Go." Resumed the authorized rollback-protected GameBridge-only repair; retain Bluetooth pairing and saved network settings.
2026-12-06 19:58 PT | Cart controller recovery | Andrew reports pressing Home once on both controllers. Paired readback subsequently showed c:[1,1].
2026-12-06 20:08 PT | Cart controller recovery | Andrew reports pressing physical D-pad Right once on a controller. Arcade remained on the game grid with no visible focus, exposing live menu poll gating on transient render mode; fixing source before physical recheck.
2026-12-06 20:30 PT | Cart controller recovery | Andrew reports pressing Home on both controllers, then physical D-pad Right once; latest live paired readback shows c:[0,1] and Arcade indicator says controller 1 off/controller 2 connected. Right press caused no visible selection movement. Preserve pairing/settings; game selection and gameplay remain unaccepted. | Andrew
2026-12-06 PT | Cart controller recovery | Andrew reports Controller 1 is reconnected, then that he closed all Arcade instances on iPhone and iPad mini. Live readback confirmed c:[1,1] at 20:33 PT; after the other pages were closed, later readback showed c:[1,0]. Physical Controller 1 Right and A presses did not visibly navigate or start a game. Preserve pairing/settings. | Andrew

2026-12-06 21:07 PT | Cart controller recovery | Andrew reports both Home buttons reconnected the physical controllers (after Controller 1 dropped while Controller 2 cycled). Readback c:[1,1], cart1. Physical Right and A still produced no GameBridge menu event (seq0), highlight, game selection or gameplay. Preserve pairing and Wi-Fi. | Andrew
2026-12-06 PT | Interaction preference | Andrew requests one-tap button confirmations for physical checks so he does not have to type a reply. Use concise button choices for future required physical actions. | Andrew
2026-12-06 21:25 PT | Cart controller recovery | Andrew reports pressing Home on both; Controller 1 connected briefly then shut off, Controller 2 did the same, and both reconnected. Direct paired readback then showed c:[1,1]. After the protected firmware update, pads must reconnect again before physical input acceptance. | Andrew
2026-12-06 21:50 PT | Cart controller recovery | Andrew reports both pads keep shutting off and are hard to reconnect; the shortest A tap while Putt sent the ball too far. Controller A is a shot, not a press-duration power input; default was 40/63. Lowered GameBridge and browser controller starting power to12/63, retaining D-pad adjustment. After final OTA, Andrew reports Controller 1 reconnected immediately, but Controller 2 struggles and does not respond even to a power-off hold. | Andrew

2026-12-06 22:29 PT | Cart Arcade Putting | Andrew specifies: “how long you hold ‘A’ determines the ‘speed’ of the putt.” Hold duration charges speed; A release fires; left/right aim; touch swipe remains. | Andrew
2026-12-06 PT | Cart Arcade | Andrew approved isolated one-hour iPad mini preview-only repair; no duplicate/conflicting controller work, no firmware changes; minimal usage and owner work. | Andrew
2026-12-06 PT | Cart Arcade | Andrew approved independent preview tests now, with deployment held for one coordinated release with the controller lane. No duplicated or competing implementation. | Andrew
2026-12-06 PT | Cart Arcade | Andrew authorized all safe independent scoped work using existing accounts; retain one coordinated release and no duplicated/conflicting work. | Andrew
2026-12-06 22:43 PT | Cart controller recovery | Andrew reports whichever controller is connected second typically searches indefinitely, HOME hold over 15 seconds often fails to power it off, and repeated attempts sometimes connect. Symptom follows connection order, not a particular controller. Requests updated continuation prompt for existing controller chat, with no duplicate work. | Andrew
2026-12-06 23:00 PT | Cart controller recovery | Andrew's two-hour work order prioritizes reliable simultaneous MOVONE connections and preserves pairing, player assignments, navigation, gameplay, rumble and Putt; integrate existing PR #720; one short physical-check session; custom controller firmware requires separate approval.
2026-12-06 23:08 PT | Cart controller recovery | Andrew reports neither controller now connects reliably and Home still fails to power them off; requested a fresh GameBridge readback before changes and basic connectivity first. | Andrew
2026-12-06 23:10 PT | Cart execution efficiency | Andrew reports less than 16% usage remaining for about five days; reuse prior evidence, prioritize second-pad reliability, integrate #720 directly, automate repeatable checks, retain release gates, no defer/restart/extra agent. | Andrew
2026-12-06 23:25 PT | Cart physical check | Andrew reports iPad mini previews move on /play/; after one short Home press on each controller with five seconds between, neither connected. | Andrew

2026-12-06 23:40 PT | Cart Arcade acceptance | Andrew requires iPad preview on the actual site URL, never a temporary IP URL, and no regression in display or behavior on other devices. | Andrew

2026-12-07 00:03 PT | Cart Arcade and controllers | Andrew reports the provided HTTPS URL opens Safari’s certificate warning at router IP 192.168.77.1. Second MOVONE takes about 45 seconds to connect, at which point first disconnects. | Andrew

## 2026-12-07 Cart controller continuity
- Andrew requires immediate, lightweight checkpoints in the existing private GitHub/Drive for all unique repair work and exact continuation commands because weekly usage is nearly exhausted. Preserve source, upstream patches/revisions, scripts, binary hashes, tests, rollback, local paths, failed approaches; verify retrieval before continuing.
- Andrew reports the second MOVONE takes ~45 seconds to connect and the first disconnects at that time. Prioritize Bluepad32 #230/#231 qualification and basic simultaneous connectivity; no further website refinement.

## 2026-12-07 Cart controller autonomous completion
- Andrew authorized necessary GameBridge software/firmware changes and rollback-protected installation while unavailable for physical checks; no controller-internal firmware, purchases, or unrelated hardware changes. He requires no false physical acceptance claims and one consolidated physical test after waking.

2026-12-07 | Codex | Andrew authorized autonomous GameBridge software/firmware changes and rollback-protected installation while unavailable for physical checks; no controller-internal firmware or unrelated hardware changes. Candidate installed by authenticated OTA. Do not represent physical acceptance as complete; provide one consolidated test on waking.

2026-12-07 | Codex | Executed Andrew's standing authorization for rollback-protected GameBridge firmware installation while owner is asleep. Installed rollback-gated `gb8-bp32-rbguard`; keep image pending until both controllers and cart pass the 15s health gate. Physical acceptance is deferred to one owner session; no owner button presses required tonight.

2026-12-07 | Codex | Executed the planned rollback-protected deployment sequence: rebooted pending rbguard once so ESP selected the prior stable gb8 app before replacing the alternate OTA slot with parser-corrected r2. Readback confirmed stable baseline and retained pairings; no NVS/network erase.

2026-12-07 | Codex | Completed Andrew-authorized rollback-protected install of parser-corrected r2 after first returning pending rbguard to stable gb8; uploaded r2 over authenticated OTA, leaving stable gb8 as fallback and r2 pending until paired controllers/cart pass health gate. No physical input requested or claimed.

2026-12-07 | D&U physical observation | Andrew reports repeated use of existing three-disc rig; one recent edge-to-edge paint-on Floetrol stencil under the smaller gifted lamp/reflector barely dyed at the disc edge despite full Floetrol coverage. Requests analysis/options, not a new purchase or hardware modification; no claim that temperature gradient was measured or diagnosed. | Andrew

## 2026-12-07 11:47 PT — Owner physical acceptance and Wi-Fi disconnect report
Andrew reports Controller 1 initially connects with expected short rumble; Controller 2 connects after ~6s but gives long rumble and both controllers subsequently lose indicator lights. Mac remains on HBNF-Cart while iPad mini has dropped twice today. Preserve pairings/network and do not speculate or change settings. Current evidence does not establish cause; retain r2 pending and stable rollback, pursue one targeted diagnostic when devices are available.


## 2026-12-07 12:09 PT — Cart Matrix wiring resolved; controller status
Andrew found and fixed the Matrix data-wire connection; reports the Matrix is now lit. This confirms the physical data connection caused the dark display. At the next paired readback, Controller 1 is connected and Controller 2 off; Andrew has not touched Controller 2 again. Keep the existing firmware, pairings, network and rollback state unchanged while completing one targeted Controller 2 reconnection check.


## 2026-12-07 12:10 PT — GameBridge simultaneous connection accepted
Owner reports Controller 2 connected ~3 seconds after a single Home press, with Controller 1 remaining connected. Automated readback held both seats plus cart link for 24 seconds and advanced r2 from pending to valid with unchanged boot nonce and preserved pairing IDs. Keep r2 installed; proceed to targeted controls acceptance.


## 2026-12-07 13:08 PST — Arcade status polling diagnosis and narrow correction
Owner reports Arcade Live/Offline and numbered controller indicators flicker although iPad Wi-Fi icon remains; D-pad navigation works with ~1s delay; A launched the game on the Mac IP page, not iPad. Correctly reached Opal at 192.168.77.1 (earlier SSH probes to .2 were misaddressed). Read-only router station/log state shows the iPad associated, while measured GameBridge route calls were delayed/failed and cart-service calls reached 2.24s. Source aborts cart status at1.5s every500ms and GameBridge status at1.8s, retrying menu status after1s; local proxy permits4s. Decided to increase request allowance to4.5s, serialize cart status polling, tolerate one missed GameBridge read, and retry menu status after120ms. No router/network/pairing/firmware change.


## 2026-12-07 13:12 PST — Deployed targeted Arcade status polling correction
Following owner reports of Live/Offline and controller-icon flicker, read-only timing established valid route replies up to2.24s against 1.5s cart and1.8s GameBridge aborts; Opal allowed4s upstream reads. Deployed only `arcade.js` and `play/index.html` to Opal’s `arcade.hbnightflyers.com` local Cart Arcade host; changes serialize cart status reads, use4.5s deadlines, debounce one failed GameBridge read and retry menu reads after120ms. App cache token is142. Pairings, Wi-Fi, firmware, and other site assets unchanged. Public relay was not touched.

2026-12-07 PT | Cart throw analysis and music | Andrew authorizes actual offline build work on either capability; requires durable accessible/reviewable/revisable Claude handoff and full documentation. Form-first field accuracy and controller-first requirements from music PR721 README retained. | Andrew

2026-12-07 | Owner | Restore Opal's verified Frontier 5 GHz uplink while keeping the HBNF-Cart 2.4 GHz network enabled; reconnect the Mac to HBNF-Cart only when local access requires it | Andrew
2026-12-07 PT | Cart music + throw | Andrew directs independent development in both lanes through productive completion before reporting; preserve accessible/reviewable/revisable durable source and records. | Andrew

2026-12-07 | Owner | Trace Controller 2 D-pad through raw input, seat mapping, menu-event creation and browser consumption; fix the first proven defect only, preserve Controller 1 and network/pairing state | Andrew

2026-12-07 | Owner evidence | After OTA, Controller 1 dropped when Controller 2 connected; Controller 1 reconnected after one Home press (~8s). Both could then navigate; Controller 2 played Putting, but game exited without intentional input and Matrix returned to idle animation. Menu lag remains noticeable. | Andrew

2026-12-07 | Owner | Reports Controller 2 can navigate/select a game but cannot control gameplay; Controller 1 was required. Requests firmware correction and update ASAP with no unnecessary work. | Andrew

## 2026-12-07 Cart Arcade controller handoff
- Owner direction: “Build the next one AND develop a COMPLETE handoff for Claude ... ensures it is fully up to speed and able to access ANY/EVERY RELEVANT FILE”; preserve access to all accomplishments over the prior 3–4 days. Earlier same-turn instruction remains: do not install while Andrew is leaving. Built GameBridge r4 candidate only; not installed. Elite pause firmware must not install until its matching base builds and both sides are integrated.

2026-12-06 PT | Cart iPhone Live | Andrew: "Let's build it. Must be done here in regular chat, not Work or Codex." Claude to take over after usage reset; complete all feasible regular-chat work, preserve scoped/completed work, files and retrieval instructions. Preview-only first pass, no physical/live release or payment acceptance implied. | Andrew
2026-12-07 PT | Cart iPhone Live | Andrew requests comparison with current build, research for musical layers/nuance/novelty and real visual examples; declines further manual Xcode troubleshooting and plans Claude continuation. No live install approval. | Andrew
2026-12-07 PT | Cart iPhone Live | Andrew explicitly rejects fixed per-instrument overlays (blue bass band, hi-hat zigzag, expanding circles): retain cohesive selected animation, expand distinct variety, no perceptible lag. | Andrew
2026-12-07 PT | Cart iPhone Live | Andrew requires at least full existing animation scope/variety, allows better replacements, ideally expands range with phone headroom. Latency must not regress. | Andrew
2026-12-07 PT | Cart iPhone Live | Andrew requests broad option exploration before committing to current iPhone music architecture, including non-music applications using existing hardware. Research only. | Andrew
2026-12-07 PT | Cart exploratory direction | Andrew prioritizes controller-accessible social interaction, not participant phone requirement; low interest in personalized celebrations/disc-flight visualization; strong interest in shareable throw-analysis replay and Matrix data mode. Research only. | Andrew
2026-12-07 PT | Cart throw analysis | Andrew owns TechDiscs; form feedback #1 HBNF request. Prioritize accurate form + speed/spin on ordinary on-course throws; daytime-only acceptable, night preferred if reliable; fully exclude speculative/unreliable metrics. | Andrew
2026-12-07 PT | Cart music + throw | Andrew directs independent work in both lanes before reporting; preserve durable cross-client continuity. | Andrew

2026-12-07 19:55 PT | Cart new lanes | Andrew directs regular Claude (not Claude Code), asks whether to separate the lanes, and grants access to all relevant Mac files/accounts/apps; independent scoped execution, no new cost, external communication or unnecessary usage. | Andrew

2026-12-07 | Owner | Add the iPad mini Cart tray failing to populate when opened from the Arcade screen to the Cart repair scope | Andrew

2026-12-07 | Owner | iPad mini dropped HBNF-Cart Wi-Fi 4–5 times in under an hour at the course; Opal repeatedly failed to auto-connect the phone hotspot, which eventually connected after repeated Repeater attempts. Preserve prior solution and diagnose only to prevent recurrence. | Andrew
2026-12-09 09:25 PT | Disk IO | Verdict DONE: reserve refilled to 78 percent, no stall or warning through the 12-08 round; no migration; a new Supabase Disk IO email is the tripwire for the D1 plan; recorder left stopped (not needed day to day) | Claude

2026-12-07 PT | Cart new lanes | Owner's Mac music v0.3 unsigned Apple SDK build succeeded as recorded in #756 README; raw log not independently available in ChatGPT review. Owner requires complete, retrievable cross-chat records and is willing to do necessary exact minimal Mac steps. | Andrew
2026-12-08 00:38 PT | Cart music | Andrew reports actual iPhone preview improved nuance and compelling looks substantially; sync sometimes early/late and drifts, within-look behavior repetitive; must preserve gains and add dynamic evolution. Not final acceptance. | Andrew
2026-12-09 PT | Cart music scene design | Reject "build it around the WLED catalog" as the ceiling for iPhone-rendered scenes; the point of the iPhone build is to exceed LED-firmware-grade visuals (closer to generative, not proscribed), using published research (WLED, Synesthesia, reaction-diffusion, particle ecosystems) as a foundation to build on, not a template to copy. Claude owns this body of work and should design with that authority rather than defaulting to the simplest known-safe pattern. Any content already committed to GitHub must be read before starting related work, every session, without exception. | Andrew

2026-12-09 18:36 PT | Owner | Andrew confirmed Minus hold/tap physically worked (including UV after auxiliary power cycle); wants exact work/source/evidence backed up so Claude can resume without repeating it. Preserve verified lighting and pairing; restore reliable Opal behavior rather than redesign, allow Claude to independently reject earlier hypotheses. | Andrew

2026-12-10 04:22 PT | Cart | PR #790 merged after local PROJECT_MEMORY check passed; PR #788 confirmed superseded/unmerged, left as draft. Actual installed/rollback GameBridge binaries hash-verified and backed up to Drive, closing prior gap. Andrew's newer Opal repair (12-09 16:15) preserved as authoritative over ChatGPT's earlier Opal hypotheses. | Andrew (via recovery instructions)

2026-12-10 20:55 PT | Cart controller button ideas | Andrew rejected UV-only toggle (unnecessary, risks accidental triggering by unfamiliar users) and seat-swap gesture (controllers already both/either work, no swap needed - confirms r3/gb10's existing any-seat routing, nothing to build). Accepted the buzz-confirm idea but called it trivial/not a real upgrade. Next session must open with genuinely useful new controller-button functionality, not restate buzz-confirm as the answer. | Andrew
2026-12-10 21:26 PT | Cart controller buttons | Andrew: brightness-step control approved but must not consume many buttons; scene-cycle approved but not on D-pad (heavily used elsewhere already, needs a different control); guest-session auto-revert rejected outright ("I don't want to deal with a guest mode at all; should be basically the same for everyone", and a button he could accidentally press adds friction he's working to eliminate). Pause during games approved and wanted. Stop proposing further controller-button ideas for now; other controller work besides pause goes on the back burner until there is a more robust plan/framework. X/Y bridge deprioritized, not a current priority. | Andrew
2026-12-10 21:38 PT | Cart priorities and tracking discipline | Andrew: remote OTA firmware delivery that works away from home Wi-Fi is now the top Cart priority, ahead of the pause button (pause still wanted next after that). Claude must be intentional and persistent about not losing track of any established in-scope work - he said Claude has been getting tunnel vision lately and calling work "done" when items are actually partway done or not started. Equally, Claude must stay in its lane and not suggest out-of-scope work when asked to proceed with scoped tasks, which has also happened recently. | Andrew
2026-12-10 21:58 PT | Cart scope audit | Andrew flagged the iPad mini Cart tray defect as a possibly-overlooked item while this audit was in progress. It was already tracked (LEDGER Cart Open section, NEXT_SESSION.md): PR #770 has the real fix staged but not swapped into production or verified live. | Andrew

2026-12-09 PT | Throw analysis | Andrew: on-course app has no TechDisc sensor, only garage sessions do; per-user outcome calibration against TechDisc data must not be built into the current pass since it's slow to accumulate and rare. Defer to Phase 2. Phase 1 ships general research-grounded form checks only, no personal history required. | Andrew
2026-12-10 22:05 PT | Cart agent watchdog | Blocked by the session's own safety classifier from adding a cron line on the Opal (installing an unattended recurring task), even though it is a straightforward reliability fix (auto-restart a hung lua agent, modeled on an existing approved pattern already running). Did not route around it; left the crontab untouched and will ask Andrew directly. | Claude (self-flagged, pending Andrew)
2026-12-10 22:13 PT | Cart agent watchdog, "proceed with all other scoped work" | Andrew approved installing the cron watchdog line and said to proceed with all other scoped work without checking in further. | Andrew

2026-12-11 ~02:20 PT | Throw Analysis vision reset | Andrew rejected the entire prior Throw Analysis direction as shallow and under-expert; directed Claude to become genuinely expert in markerless sports biomechanics via real research before proposing anything, then produce a new state-of-the-art roadmap with no inherited assumptions from the prior session. | Andrew

2026-12-13 PT | Good Work profile coverage | Owner clarified that Good Work improvements must be equally effective for all current and future user profiles; use shared profile-independent behavior and representative cross-profile regressions, not Andrew-only conclusions | Andrew

2026-12-13 PT | Quick Round continuation | Andrew said "go" to continue the shared inline Quick Round start work after the initial guard blocker; proceed with scoped fixes and review preparation, keep Cart paused, no production deployment or round creation. | Andrew
2026-12-13 PT | UDisc Main basket labels | Andrew explicitly authorized updating HBNF active basket references to match the target-letter column in the open UDisc Main layout. UDisc showed target A for every hole. Update labels only; preserve coordinates and one-active-basket-per-hole records. | Andrew

2026-12-13 PT | Quick Round release | Andrew authorized merge and deploy. Public hbnf-arcade and relay may be deployed without the physical Opal/cart; do not claim Opal installation or physical acceptance until the owner checks the connected cart. | Andrew

2026-12-13 PT | Quick Round public bundle reconciliation | The merged tray source was rebuilt with `mc_v3/games/worker.py` and deployed to the sanctioned hbnf-arcade Worker without Opal/cart access. Public routed arcade and relay verification passed for the tray markers. No Opal installation or physical acceptance is claimed. | Codex

2026-12-13 PT | Quick Round custom-host route repair | Authorized release follow-up fixed the hbnf-arcade custom host so `/me.js` is served locally instead of redirected to a 404 path. Deployed without Opal/cart access; physical acceptance remains pending. | Codex

2026-12-13 PT | Quick Round tray guidance | Added plain-language tray guidance and an accessible dialog label describing create, reorder, and score actions; preserved the existing editor and live surfaces. | Codex

2026-12-13 PT | Quick Round native tray | Replaced the iframe editor with a native HBNF tray component using active course references, normal tee/basket defaults, drag-dot reorder, clear/remove/par controls, player/score inputs, local persistence, and `hbnf_quick_round_upsert`. | Codex

2026-12-13 PT | Layout Builder Quick Round picker | Andrew reported that alternate basket selection, cancel, suggestions, and hole labels were confusing. Corrective behavior: active course basket first for the selected tee, only active positions offered, explicit Cancel and Clear controls, and factual Main N / Basket X labels. | Andrew
2026-12-13 PT | Responsive spacing baseline | Andrew directed a comprehensive review of HBNF and Layout Builder using the native iPad mini viewport as the baseline, then correcting the same spacing defects across other device sizes. Shared header/profile/menu spacing and Layout Builder control gaps are in scope; preserve touch-target floors and existing layout hierarchy. | Andrew
2026-12-13 PT | Unified overlay behavior | Implemented the expert recommendation that persistent tools and menus share one interaction contract: explicit dialog semantics, backdrop/Escape dismissal, focus return, scroll containment, and predictable compact spacing. This applies to the HBNF Quick Round tray and Local Roots admin navigation without changing the existing data model or cart lane. | Codex
## 2026-12-14 — Keep HBNF tray and site menu mutually exclusive
- Owner goal: preserve the tray model while eliminating layered controls and clutter on narrow screens.
- Decision: opening the HBNF site menu closes an open Quick Round tray; opening Quick Round removes an open site menu.
## 2026-12-14 — Name the live-board action after its destination
- Decision: use `Open Quick Round` for the live-board action because it opens the native tray; do not describe it as a separate editor/page workflow.
## 2026-12-14 — Public navigation closes on link activation
- Decision: link activation is a close event for the shared Local Roots/D&U mobile navigation, followed by focus restoration to the trigger, so all dismissal paths behave consistently.
## 2026-12-14 — Restore focus after HBNF site-menu dismissal
- Decision: all shared HBNF site-menu close paths return focus to the opening control, keeping keyboard and assistive-technology navigation anchored to the user’s originating action.
## 2026-12-14 — Contain keyboard focus in the HBNF site menu
- Decision: the shared HBNF menu is a keyboard-contained dialog-like surface: focus enters its first control, wraps at both ends, and returns to the opener on close.
## 2026-12-14 — Expose HBNF menu state to assistive technology
- Decision: the shared HBNF menu opener exposes `aria-expanded`, and the open focus-contained overlay exposes modal semantics, with state reset on close.
## 2026-12-14 — Associate the HBNF menu opener with its overlay
- Decision: use the stable `hb-site-menu` id for the shared menu and expose it through the opener’s `aria-controls`, alongside `aria-expanded` and modal semantics.
## 2026-12-14 — Reserve separate right-edge control zones
- Decision: keep Cart centered on the right edge and place Quick Round in a separate upper zone with a fixed gap, preventing overlapping hit targets at the same viewport size.
## 2026-12-14 — Protect edge-control spacing on short screens
- Decision: below 600px viewport height, Quick Round moves to an upper 16% band while Cart stays centered, preventing edge-control overlap on compact-height devices.
## 2026-12-14 — Hide competing edge controls while Quick Round is open
- Decision: the native Quick Round tray owns the interaction layer while open; Cart and the Quick Round handle are hidden/non-interactive until the tray closes.
## 2026-12-14 — Reset menu state before Quick Round takes ownership
- Decision: when Quick Round opens over the site menu, reset the menu opener’s expanded state before removing the menu and moving focus into the tray.
## 2026-12-14 — Standardize admin merge confirmation
- Decision: replace the browser-native merge confirmation with an accessible in-page dialog so destructive admin actions use the same controlled surface, copy, focus, and cancel conventions as the rest of HBNF.
## 2026-12-14 — Standardize Local Roots/D&U admin decisions
- Decision: replace browser-native prompt/alert/confirm interactions with one shared controlled dialog component for review notes and destructive gallery actions, preserving explicit copy, cancellation, focus, and error presentation.
## 2026-12-14 — Make action intent explicit in LR/D&U admin
- Decision: every control that is not the form's primary submit action must explicitly be a non-submit button, preventing accidental saves or navigation when controls are activated inside forms.
## 2026-12-14 — Complete LR/D&U form-action semantics
- Decision: the same explicit submit/non-submit rule applies to the remaining pairing, recovery, review, and utility controls; no admin action should rely on browser-default button behavior.
## 2026-12-14 — Quick Round mode is durable state
- Decision: Build holes / Enter scores is part of the native Quick Round state and must survive every redraw caused by hole edits, score entry, reference loading, clearing, removal, or reorder.
## 2026-12-14 — Quick Round completion action is render-owned
- Decision: Finish round must be rendered by the same native state path as the rest of the tray; no mutation observer may be required for the primary completion action.
## 2026-12-14 — Quick Round score mode requires prerequisites
- Decision: never show an empty score surface. Enter scores is available only when at least one player and one hole exist; stale saved score mode returns to Build holes.
## 2026-12-14 — Quick Round layout summary stays current
- Decision: changing a tee or basket must immediately update the user-facing factual summary; score entry must not trigger a redraw that interrupts rapid input.
## 2026-12-14 — Preserve Quick Round modal semantics after panel replacement
- Decision: the actual native tray panel must retain dialog role, modal state, and title association after any DOM replacement; initial wrapper semantics are not sufficient.
# 2026-12-14 — Priority boundary and Layout Builder Quick parity
- Owner direction: spend constrained usage on meaningful UX/functional improvements; record low-impact polish for Claude/surplus usage rather than treating it as current priority.
- Decision: align Layout Builder Quick Round with the shared Quick Round mental model by adding explicit Build holes / Enter scores modes and direct left-handle hole reordering, while preserving its existing map/reference workflow.
- Release: Local Roots PR #498 merged as `7785176141a6dfa052718629ca0fa29d24a83c53`. Full local TypeScript verification was unavailable because `tsc` is not installed; hosted build, domain, release-evidence and Pages checks passed.
# 2026-12-14 — Touch support is required for Quick Round reorder
- Decision: the Layout Builder Quick Round reorder control must work on the owner’s iPhone/iPad workflow, not only desktop HTML5 drag. Added touch drag handling to the existing left-side handle; preserve the two-mode workflow and score remapping.
- Release: Local Roots PR #499 merged as `05c9111971d2ef172d41f12bb13a813c4bc35fce`; hosted checks passed.
# 2026-12-14 — Empty Live Round score age is not a live score
- Decision: when HBNF Stats has no live scoring rows, the Live Round Score age metric must be neutral (`—`) rather than reporting the age of an unrelated/stale state timestamp. Active rows continue to show elapsed age and warning styling.
- Delivery: PR #500 (`f13d8fd2929e22c4179c4cadb399e87de39a3e04`) plus PR #501 (`0a0602f64b9d4120154d1c51eda2c75465dcc007`) for cache-busted script delivery; live browser verified.
# 2026-12-14 — Tablet navigation must stay contained
- Owner priority applied: a menu that overlaps a primary action or escapes its header is a functional defect, not low-impact spacing polish.
- Decision: collapse the shared Local Roots/D&U public menu at iPad-mini widths, keep the opened menu in normal header flow, and enforce the rule in the final audit CSS layer so later skin rules cannot restore the overlap. D&U studio close/search controls also receive explicit spacing.
- Delivery: PR #502 (`af13aed6b9d6642855f7c2b684bd06d4d107c9f4`) and follow-up PR #503 (`6a0557674ea9305a2eecbe57cac61c88d60b70e4`) merged; local full builds and hosted checks passed. Production propagation and live guard readback remain the acceptance boundary.
# 2026-12-14 — Stencil dialogs use the shared modal contract
- Decision: D&U Stencil dialogs must use the same `.sheet`/`.card` structure as Dye Studio so spacing, close-control separation, focus entry/restoration and modal semantics do not diverge between tools.
- Delivery: Local Roots PR #504 (`37ab3c159602ee110b0c2be7d405dfdcea571606`) merged; local full build, hosted checks and post-deploy scoped guard passed with 54 runs and 0 failures. Cosmetic warnings remain deferred.
- 2026-12-14 — Usage boundary for remaining UX work
- Owner direction: prioritize changes that materially improve task completion, comprehension, accessibility, or workflow reliability. Preserve lower-impact spacing, padding, density, line-height, truncation, and visual polish findings for Claude or a surplus-usage pass. Every deferred item must remain discoverable in the handoff records and must not be presented as a release blocker.
- 2026-12-14 — Quick Round tray map and labels correction
- Owner review supersedes the earlier completion claim: the tray must expose a usable course map, display factual tee names and user-facing basket numbers, and must not make backend reference identifiers the primary user-facing language. Selector options remain limited to active physical course references, so inactive basket positions are not surfaced.
- 2026-12-14 — Alternate tee selection correction
- Owner review clarified that alternate tee pads must remain selectable even when they are not the currently active basket layout. Tee references are therefore selectable by hole regardless of active state; basket references and map markers remain active-only so inactive basket positions cannot be suggested.
- 2026-12-14 — Layout Builder pad-label parity
- Quick Round tee choices must use the same number/name convention as Layout Builder, such as `Main 1` and `Short 1`, and the hole summary must use that same identity.
- 2026-12-14 — Complete ordered reference lists
- Quick Round pad and active-basket selectors must list every available choice in course order, independent of the hole row being edited. The current hole's normal pad/basket remains the default, but it must not constrain the choice list.
- 2026-12-14 — Quick Round has no current course hole
- Owner clarification: Quick Round creates a user-defined layout. A displayed `Hole N` is only the round's sequence position, not a course-reference filter or current hole. All pad and active-basket choices must remain available for every sequence row.
- 2026-12-14 — Preserve Layout Builder custom reference names and positions
- Quick Round must consume the shared Layout Builder custom-reference state, not only the normal course-reference table. Names such as Parking Lot and Practice 1 are user-facing data and must remain selectable and mapped. The pad/basket pair controls must remain on one usable row at phone widths.
- 2026-12-15 — Permanent AI usage optimization (Andrew's work order in the improving-usage Duet channel)
- Andrew: implement, test and commit permanent efficiency improvements across hbnf-site, local-roots and good-work-cloudflare: task-specific startup context with at least 70 percent less startup text, executable deploy scripts that keep bundles, base64 and deploy output out of model context, one authoritative continuation record usable by every client, less administrative overhead with no new recurring AI task, reusable checks against failed deploys, no production deploys, no new cost, no external communication.
- Implemented as: START_HERE BOOT block plus one generated lane pack (`scripts/ctx.mjs`, config `context/lanes.json`, published to branch `context-packs` by a free Action) replaces the 2026-12-05 tiered boot; `continue/<lane>.md` replaces per-lane NEXT_SESSION prose (old file kept verbatim as `handoffs/NEXT_SESSION_ARCHIVE_20261215.md`); `ctx.mjs verify` replaces the AI cold-start test in HANDOFF_PROTOCOL; `npm run preflight` and `scripts/pm.mjs` handle routine record checks; `scripts/deploy/arcade.sh` is the only hbnf-arcade ship path. The 2026-12-09 approval to deploy without Andrew stands; only the method changes, because a connector upload puts the 764 KB bundle into model context.
- The PROJECT_MEMORY check runs on every PR again (reverses the 2026-12-09 dispatch-only setting): hbnf-site is public, so Actions minutes are free, and PR #990 merged a live release with no LEDGER record while the check was local-only.
- 2026-12-15 — Usage optimization corrections (Andrew's final work order in the improving-usage Duet channel)
- Andrew: required layout verification before an Arcade production deploy must fail closed while keeping an independently executable Mac path with no routine commands for him; generated context packs need reliable freshness validation and a compact fallback so agents never unknowingly use outdated authority; conflicting startup requirements in repository entry points and persistent preferences are to be corrected.
2026-12-15 PT | Quick Round scoring | Tray handles setup and editing only; during a Quick Round the main HBNF screen is the scoring dashboard, keeping its layout and map, with a UDisc-style scorecard (leader on top, current-hole entry, running totals, hole navigation, edit players and holes, clear finish) in place of the leaderboard; no extra pages or explanatory text | Andrew
2026-12-15 PT | Quick Round expiry, history and map | A live Quick Round becomes inactive after 60 continuous minutes without user activity (score, player or hole edits, round navigation; polling, refresh and sync do not count), even with the device closed; expiry keeps the whole round and is neither deletion nor completion. Quick Rounds never count toward stats, standings, ratings or official records. History is a small text link near the bottom of the Quick Round tray, available with no round active, to review, edit, delete (with confirmation) and resume rounds, on durable storage; no change to the top-right menu, no home card, tab or main-menu button. Resuming resets the timer and never silently overwrites another live round. During a live Quick Round the home map follows that round. | Andrew
2026-12-15 PT | GitHub Actions deploy ban lifted for hbnf-arcade | Andrew explicitly overrode the 2026-12-08 "GitHub Actions is BANNED as a deploy path" rule: hbnf-site is now public, Actions minutes are free and unlimited on public repos (the ban was about a shared private-repo quota pool, which no longer applies here), and he wants deploys faster. `arcade-deploy.yml` now runs `scripts/deploy/arcade.sh --production` on push to main (arcade paths) and on demand, with the same fail-closed layout guard and Quick Round journey gate as before. Scoped to the arcade deploy path only; worker-`hbnf`'s disabled `deploy.yml` is untouched. | Andrew
2026-12-15 PT | Ship Quick Round with the freeze fixed, track the remaining click race | Andrew: "1. Go" — ship now with the detached-focus freeze fix in, and track the remaining iPhone/iPad actionability-timeout race (re-scoring an already-finished round) as a separate follow-up rather than holding the whole release. The freeze was a real frozen-screen risk; the remaining issue is a non-hanging double-tap at worst. | Andrew
2026-12-16 PT | Official scoring and unified league operations | UDisc is and must always be the scoring surface for official HBNF rounds. HBNF official score entry is excluded unless a supported reliable live write-through to UDisc becomes available; the absence of a supported API is settled, not a recurring research task. Preserve unofficial Quick Round isolation. Optimize existing accessible exports, layout transfer, player/card matching, tag confirmation, payouts and all downstream operations; reduce Andrew's duplicate management and manual calculations. Prefer ChatGPT/direct connectors and deterministic batched local execution; no routine Codex/Work/Claude usage while constrained. Andrew must receive exact just-in-time human instructions for truly necessary access actions, never memorize commands. | Andrew
2026-12-16 PT | HBNF ownership transfer | Andrew directed HBNF overhaul handoff to Claude; the originating ChatGPT conversation is reserved for the Mac-to-ChatGPT connection. Preserve the existing HBNF plan and draft PR, no competing work or reliance on the experimental relay. This is the specific exception to the earlier preference to avoid routine Claude usage; standing no-cost, usage and release constraints remain. | Andrew
2026-12-16 PT | HBNF player alias: Jose Salcedo = Pepe | Andrew: Jose Salcedo and Pepe are the same person; merge going forward and for last night's (2026-12-15) round. Applied live in league_state.state_json.glow.playerAliases ("Jose Salcedo", "jose salcedo", "pepe562" -> "Pepe"); raw per-week player names unchanged (same convention as prior merges, e.g. Carlos Celio -> Carlos). Verified via hbnf_season_standings_v1: Pepe now shows 3 rounds including 2026-12-15, no separate Jose Salcedo entry; jaikub salcedo (a previously reviewed, distinct, not-merged name) untouched. | Andrew
2026-12-19 PT | Andrew | Throw Analysis: single cart phone, playback, garage TechDisc/video personal baseline, observable movement first, estimated angles labeled, descriptive feedback default, corrections require research and personal evidence, no course outcome estimates. Approved isolated scaffold and preservation of existing capture and data.

2026-12-19 PT | Andrew | Owner visual review of six disputed TechDisc clips: exclude non-Andrew 1778965480, 1778965585, 1778970129, 1778969014; retain 1778038544 as genuine left-handed forehand reference; exclude misclassified right-handed 1771716142 from calibration, retain both Andrew clips as handedness ground truth for classifier validation. Do not relabel excluded clips into baseline. Original records unchanged.

2026-12-21 PT | Build the usage-reduction system | Andrew: "Build everything you can now, documenting thoroughly as you go". Scope he approved: scripts and free event triggers do waiting, merging, retries and status digests; AI only for judgment; universal across projects and across Claude and ChatGPT; no recurring AI usage, no manual steps for him, no new cost.

2026-12-21 PT | Autonomous worker goal and wake-up approval | Andrew confirmed the goal (state it once, work runs to completion without him) and approved AI waking itself only when a batch of his work finishes, within a limit he sets. Timers and daily AI runs stay ruled out.

2026-12-21 PT | Hourly ChatGPT wake-ups allowed as fallback | Andrew accepts hourly scheduled ChatGPT wake-ups if nothing better works, and wants a faster, lower-usage method found first. Supersedes the 2026-12-20 closure of scheduled ChatGPT chats for this purpose.

2026-12-21 PT | Script approves before AI wakes | Andrew: a local script should follow a set procedure to approve ChatGPT's or Claude's recommendation, so work continues without usage. Any AI wake-up uses ChatGPT Instant by default.

2026-12-21 PT | Storage order | Andrew, permanent for every platform and project: Google Drive first (1.5 TB free, keep it organized), the connected T7 SSD labeled Etc second, Mac internal storage last. He also approved installing the autonomous worker.

2026-12-21 PT | Worker runs under python3.15 | Andrew fully approved it, with steps blocked from Mail, Messages, Photos, Documents, Desktop and saved passwords. He also approved deleting unused things that can be reliably rebuilt.

2026-12-21 PT | Backend lane scope | Andrew: the backend job is to optimize the system for all future chats and tasks. It must not touch Throw Analysis or any other product, including as a test case.

2026-12-21 PT | ChatGPT does the wake-up | Andrew strongly prefers ChatGPT, not Claude, for waking and planning the next batch, on an hourly schedule. Replaces the 3-a-day Claude wake-up.
## 2026-12-21 PT | Shared player accounts
- Andrew explicitly superseded the former no-accounts standard and authorized real persistent shared player accounts, always-available profile editing, one shared HBNF/LR tag identity and history, accurate historical links, and mandatory per-round Tuesday Glow tag confirmation, including a forgotten-tag path. UDisc remains the scoring surface. Andrew owns acceptance.
- Andrew directed implementation on the existing `shared-accounts-foundation-20261221` branch, regression testing, identity authorization review, PROJECT_MEMORY updates, preflight and a draft PR, with no deployment or production player-data changes.
- Historical player identities must not be linked by display-name guess. Pending account claims are not identity proof and must not grant player/tag writes.
## 2026-12-21 PT | Shared account cost and friction acceptance
- Andrew makes zero new cost at any time a hard requirement. Player and administrator journeys must be simple, persistent and require no routine troubleshooting. An option with uncertain future charges is not accepted as a permanent foundation unless a no-cost path is maintained.
- Do not make players reselect their identity every round or require Andrew to troubleshoot ordinary account use. Keep Tuesday Glow tag confirmation visible per round, with a clear forgotten-tag path. | Andrew
2026-12-21 PT | Durable, cross-chat project recordkeeping | Andrew requires every scoped action, plan, decision, changed file, test receipt, limitation and handoff state to be recorded continuously in the existing PROJECT_MEMORY governance so any client or chat can resume without relying on conversation history. Keep concise canonical records and update the HBNF continuation and inventory as work changes. | Andrew
## 2026-12-21 PT | Shared profile must follow a proven standard
- Andrew clarified that the existing device/name picker is unreliable: the selected name often has to be chosen again, most site pages do not visibly show the selected player, and there is no consistent user-managed profile. Do not treat its existing device mechanism as an accepted foundation.
- Andrew requires adopting a widely used, real-world-vetted account/profile pattern and adapting it to HBNF, Local Roots and D&U, with as little custom code and ongoing maintenance as possible. The goal is one persistent player identity, a visible and consistent account/profile control, and a user-manageable profile. Do not reinvent authentication or profile-management mechanisms. | Andrew
## 2026-12-21 PT | Inline, site-native profile access
- Andrew rejected the standalone HBNF full-page sign-in screen as completely unacceptable. Profile access must not navigate to a separate page: it must open in place as a compact popup/popover or drawer, remain frictionless, and match the established colors, fonts and interaction patterns of each individual site. A visible account/profile control and current identity must be consistently available on every relevant site page. | Andrew
2026-12-22 | Andrew | Sign-in: no Supabase sign-in, UX first, no new header icon, existing menu items stay, Player Profile is the entry (tag, UDisc name, display name stay). One universal identity across HBNF, Local Roots, D&U. Continuity and backups must use established, precedent-backed tools only (his words: nothing invented), every project included.
- 2026-12-22 Andrew: the Events/Weather/HBNF/D&U bar must not appear on Local Roots or D&U; the menu icon is the only navigation.

2026-12-24 | throw analysis | Andrew: build the on-cart form analyzer from real expert and coach reviews with video, mapping each expert observation to visual evidence. His TechDisc clips are practice samples only. Public coach videos are usable as foundational truth (no commercial intent). Camera setup is never standardized. No outreach to outside parties. Plan: PROJECT_MEMORY/throw-analysis/PLAN.md.

2026-12-24 | throw analysis | Andrew: AthletePose3D is approved for private use in this project (pose validation reference); no redistribution, no publication of its data.

2026-12-24 | throw analysis | Claim extraction method: AI reviews pilot batches once to write verified claims with measurable body-relative checks, then a local deterministic matcher (Mac Bridge task k4) assigns the rest of the corpus to those claims; AI reviews only leftovers and new claim candidates. Reason: Andrew's standing rule to do repeatable work locally. All claims stay candidates until pose grounding confirms them. Forehand and backhand claims are kept apart.

2026-12-28 | lr | Recurring events with a clear schedule or established pattern are listed even when individual dates are not posted ("shouldn't the events be included? even if specific dates aren't listed?"). Done as short-expiry pattern series; policy v3 records it.
2026-12-28 | lr | Public site details must be consumer language, never backend wording like "low confidence".
2026-12-28 | lr | Keep listings fresh by checking often; no visitor-facing "details may be out of date" notice ("it looks sloppy and amateurish"). Notice removed (local-roots #519).
2026-12-28 | lr | Escondido has one course; use Kit Carson Park.
2026-12-28 | lr | Approved coverage watchlist plus weekly gap report. Declined: data-license agreements with UDisc/PDGA/DGS, organizer claim flow, club calendar feeds, Facebook group-admin route.
2026-12-28 | lr | Approved merging local-roots #519 without the release receipt, and approved the systemic freshness fix (DB hides unconfirmed listings after 21 days, owner pin override, Thursday task deleted, review digest, policy v3). Warning from Andrew: "I don't have a ton of faith in your judgment re: hiding listings", so hiding is mechanical only and listings are pinned, not judged.

2026-12-29 | throw analysis | Andrew approved an unattended background pipeline on his Mac (launchd, no cost, no outside contact) to scan the coach corpus and rerun the measuring stages without further prompts.

2026-12-30 | throw analysis | Andrew: night footage is out of scope for the throw analyzer; scope is any camera placement, distance and daytime lighting. Everything must back up to Drive by default and nothing may live only in chat. The plan must be one grounded plan that is stuck to. Canonical: throw-analysis/PLAN_v5.md (Drive expert-corpus/THROW_PLAN_v5_grounded.md).

2026-12-30 | throw analysis | Andrew (binding, stated repeatedly): the throw tool records and gives feedback on the iPhone; nothing at runtime relies on the Mac or any server; no iPad. Canonical: throw-analysis/CONTRACT.md and PLAN_v6_2.md. Hosted as free Cloudflare worker hbnf-throw (not the hbnf worker).

2026-12-30 | throw analysis | Andrew: quality and accuracy of the analysis and feedback is the most important thing; he tests on the iPhone only after the build passes all checks. Page v5 deployed to hbnf-throw; flags ship only when validated, otherwise can't tell.
2027-01-01 | Andrew (about 02:34 to 02:49 AM Pacific): max 5 public throws per person, the rest private but shareable; the owner sees and manages all users' videos and profiles; every analyzed throw must be reachable by its owner through the dashboard and tip slideshows; full-quality versions must always be available; applies to historical throws, tagged later by HBNF name; build it into the HBNF site player profile.
2027-01-01 | lr | Approved adding the Supabase usage-rows check to the Monday event sweep ("Yes"). Bookmark and typed-copy options not built.
