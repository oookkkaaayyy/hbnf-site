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
- Leaderboard view is still two renderers (public standings; Mission Control board.js/dash.js). Data names are shared; the view is not.
- Layout Builder (local-roots hbnf-holes/studio) still has its own map.
- Public site name canon (hbstats.js makeCanon) is a second implementation of the alias rules.
- Single publish step covering Opal as well as relay.
- Public phone tab reads "Season" while desktop reads "Stats".
