# 2026-11-30 evening: unification, map, names, Players tiles

## Owner statements (binding)
- One system: maps, leaderboards, Stats and every view shared by Mission Control, hbnightflyers.com and Layout Builder must be the same thing, context differences only as function layers. No parallel versions. Fix permanently.
- A map must be navigable wherever it appears.
- Stats Players list: best-practice UX (compact tiles shipped). Act as the UX/UI expert.
- 20:00: finish unification now, do not defer to round day.
- 20:11: names must always be the established first-name format and documented aliases. Do not leave things tangled.

## Current state (supersedes the earlier version of this note)
### Hole map: one file
- `mc_v3/site/holemap.js` (blob 2a57183c, marker HBMAP_UNIFIED) is live on the relay, on the Opal and on the public site (`/hm2.js` passes it through unpatched).
- Look: `mc_v3/site/holemap.css` plus `mc_v3/site/holemap-layers.css`, concatenated at publish (shared, `.page` public layer, `.dash` cart layer).
- hbnf-edge live version 86c7d2c8-6eb2-404b-ad16-58afa041353b (rollback 525d213c, then b0167baa; 4a49460f broken). Source not in this repo.
- Relay runs the repo v117/v118 Mission Control again, with the IP-address probe removed. Relay `/stats/` redirects to hbnightflyers.com/#stats (`mc_v3/relay_stats_redirect.html`).
- Opal backup before unification: /root/mc_pre_unified_20261130.tgz.

### Publish
- `mc_v3/remote/relay_sync.sh` publishes the relay from a tarball of `mc_v3/` (Mac copy: `_mc/relay_publish.sh`). The Opal copy is still published separately and needs the same CSS concatenation.
- Drift check: `.github/workflows/shared-copy-drift.yml`, daily, compares public and relay files with main. It cannot reach the Opal.

### Names: one resolver
- Supabase functions `hbnf_league_name` / `hbnf_league_names` (migration in `supabase/migrations/20261201_hbnf_single_league_name_resolver.sql`). Aliases: league_state.state_json.glow.playerAliases.
- Used by worker hbnf-udisc-layout (live 3ef28d1e, previous cacef04a, source `workers/hbnf-udisc-layout/worker.js`) and by `hbnf_oneoff_ingest`.
- Cause of the regression: the board worker returned raw UDisc names.

### Also shipped
- Players tiles on public Stats; `/hm2.js` re-reads the relay every 60 s. Never pass `cache:` to fetch at compatibility date 2024-09-01.

## Open
- Offline Stats (mc_v3/site/stats/local.html, shown when the phone has no internet) shares board rows, names, stats model and profile popup, but its page layout is separate from the public Stats page.
- Plain-language, new-user pass covered Layout Builder only; owner asked about the whole site (2026-11-30 23:40).
- DB alias data: league_state.state_json.glow.playerAliases holds "Alejandro"/"alejandro" -> "Alejandro villa", which loops against the opposite alias. Client resolver guards it (board.js). Removing the two entries was blocked by the permission classifier on 2026-11-30; needs the owner's yes.

## Closed 2026-11-30 night (supersedes publish, leaderboard, map and name lines above)
- One leaderboard view and name resolver: `mc_v3/site/board.js` used by Mission Control and, via hbnf-edge, by the public site. Public phone tab reads Stats.
- Layout Builder uses holemap.js/holemap.css from the relay (local-roots PR #420, squash 4b86c45); editing is a layer; vendored map deleted. Name field stays above the phone keyboard; labels: My layout, Auto build, Spots, History, Layout title, Print.
- holemap-layers.css merged into holemap.css. Phone: 3x6 hole chips only outside the public page layer.
- One publish step: `mc_v3/publish.sh <tgz of git archive mc_v3> <sha>` (relay and Opal, manifest check). relay_sync.sh and deploy/deploy.sh removed. Opal stats/index.html redirector is now in the repo (online: public Stats; offline: stats/local.html).
- hbnf-edge live c812a651-ce2f-4948-aa41-237360c19c1c (rollback 4efa8d0c, then 86c7d2c8): serves board.js and shared stats modules from the relay; refresh no longer rewrites an unchanged page (__hbStill), which fixed the jumping public Stats page. Worker source is only in Cloudflare (repo edge/ is stale).
- Offline Stats icons show tag numbers (setModel); profile edit pencil no longer covers the number.
- 2026-12-01: offline Stats leaderboard uses HBBoard.row (board.js). LR production guard 270 runs, 0 failures.
