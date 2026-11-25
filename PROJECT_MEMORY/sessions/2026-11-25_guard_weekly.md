# 2026-11-25 weekly guard (replaces PR 237, which conflicted after PR 238 on SESSION_LOG.md)

- Adds .github/workflows/layout-guard-weekly.yml (full matrix Mondays 10:41 UTC, one run per week, failure report kept 3 days) and .githooks/pre-push (quick guard only when site files changed; skip with HBNF_SKIP_GUARD=1). package.json postinstall sets core.hooksPath and chmod +x on the hook; npm run hooks:install does the same by hand.
- DECISIONS (to append when next editing that file): 2026-11-25 | Cart heartbeat stays in Supabase (writes bounded to 1 per 40 s per device, about 4k per day); Cloudflare move deferred unless Disk IO stays elevated | measurement. 2026-11-25 | Opal uplink: single controller (gl-repeater). hbnf_netwatch never reloads wifi. Course uplink is the iPhone hotspot HBNFHotspot, home is Frontier3920 | owner incident 2026-11-24.
- SESSION_LOG line (to append): 2026-11-25 | Claude | Added weekly full guard and pre-push hook; Opal netwatch v3 is monitor only, gl-repeater is the single uplink controller.
- Rollback: revert the PR.
