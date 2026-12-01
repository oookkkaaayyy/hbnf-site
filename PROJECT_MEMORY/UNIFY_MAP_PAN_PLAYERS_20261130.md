# 2026-11-30 evening: unification rule, map pan, Players tiles

## Owner statements (binding)
- One system: maps, leaderboards, Stats and every other view shared by Mission Control, hbnightflyers.com and Layout Builder must be the same thing, with context differences only as function layers (Layout Builder editing, Glow pull flags, etc). No parallel versions. Fix permanently.
- A map must be navigable wherever it appears, not only in Expand.
- Stats Players list: two wide columns waste space; use best-practice UX (compact tiles shipped). Act as the UX/UI expert.

## WARNING: relay files feed the public site
- hbnf-edge `/hm2.js` fetches `round.hbnightflyers.com/holemap.js` (hbnf-cart-remote relay) and string-patches it. Public home also loads relay `holemap.css`, `holedata.js`, `mapx.js`, leaflet.
- If a patch marker is missing, `/hm2.js` silently returns a 241-byte unpatched loader. Check `/hm2.js` is about 13.6 KB with `livePulls` after any relay change.
- 19:11-19:24: v117/v118 uploads to the relay broke the public map. Restored about 19:40 from `_mc/deploy_src_39e9.tgz` (v116). Relay therefore does NOT have the v118 phone view; Opal does. This corrects MC_PHONE_ROUND_V118_20261130.md and the relay refresh noted in MC_NO_IP_BOUNCE_20261130.md.

## Shipped and verified in browser
- Relay `/stats/` redirects to https://hbnightflyers.com/#stats (backup `_mc/relay_restore_20261130/relay_stats_index_pre.html`).
- Map pan: relay and Opal holemap.js. Map options `dragging,touchZoom,doubleClickZoom,scrollWheelZoom,boxZoom` all `true`; `inter()` calls `m[k].enable()` always. Public and control maps drag verified.
- Relay holemap.js also: `pulls(x)` returns empty unless `M.glow` (insert `if(!M.glow)return w;` before `function pill(`). Non-Glow round no longer shows pull tags. md5 142fa3f6f5ddb842c19fff7979b9bb46, `_mc/pan_20261130/relay_holemap_glowgate.js`.
- hbnf-edge version 525d213c-5877-4b7b-951e-fd8ba6420ec5 (rollback b0167baa-6fd1-40c6-992d-51a81a3191ff; 4a49460f had a broken /hm2.js, do not use):
  - `/hm2.js` re-reads the relay every 60 s (was cached for the isolate lifetime), keeps last good copy on failure, max-age 60, loader `hm2.js?v=4`. Do not pass `cache:` to fetch at compatibility date 2024-09-01.
  - Players cards are tiles (min 220px; 5 across desktop, 2 across phone): rank corner, avatar, name, large par, Avg/Wins/Rounds. CSS appended to HOME_CSS in patch_home.mjs.

## Open
- Repo `mc_v3/site/holemap.js` (v118) does not yet carry the pan change; apply the two edits above (Opal copy: `_mc/pan_20261130/opal_holemap.js`, blob c7ad0c37e1a03b937ad74c60fc1d76943f7d7c94).
- hbnf-edge live source is not in this repo.
- Unification: (1) one canonical holemap.js/css = Opal v118 plus the public patch features (VP positions, nm2, chip grid, HBLive pull layer, map reset), hm2.css folded in; (2) `/hm2.js` passes that file through unpatched; (3) one publish step from main to relay and Opal; (4) shared leaderboard component; (5) Layout Builder (local-roots hbnf-holes/studio) uses the same map; (6) drift check comparing live hashes to repo.
- Public phone tab still reads "Season" while desktop reads "Stats".
