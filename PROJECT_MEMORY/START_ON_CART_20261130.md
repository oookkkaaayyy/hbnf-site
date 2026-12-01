# Start on Cart (2026-11-30 PT)
- Owner: wants to skip copy/paste when putting a UDisc round on Mission Control. Approved the iPhone share-menu approach ("I support this approach. Please do it").
- Finding: no supported web lookup of an in-progress casual round (UDisc help: round history is app only). Official Glow rounds already reach the feed without a link.
- Build: mc_v3/site/start.html?link=<url encoded UDisc link> calls hbnf_oneoff_start, then opens index.html. Same active round is not restarted. Non-UDisc links are refused.
- iPhone Shortcut "Start on Cart": share sheet input, URL encode, open http://192.168.77.1/mission-control-local/start.html?link=...
- Deploy: new file only (RSEC substituted on the Opal copy). Rollback: delete /www/mission-control-local/start.html.
- Layout guard not run for this page (checked at 320x568 and 430x932 with mocked RPCs).

## Status (PR #475 merged, f8d9d5bd)
- Deployed to Opal: HTTP 200, content matches repo. /root/mc_repo_sha not changed.
- Live test: active round 14 not restarted; ended; same link started round 15 and Mission Control showed Waiting for scores; round 15 ended. No one-off round active.
- Shortcut signed (mode anyone) at iCloud Drive root "Start on Cart.shortcut". Build script: Mac ~/local-roots/work/_mc/start_on_cart/make.py.
- Not added to Shortcuts yet (Mac import dialog did not appear). Owner step: iPhone Files > iCloud Drive > Start on Cart > Add Shortcut.
- Unverified: UDisc iOS share sheet passing the round link to the Shortcut.
