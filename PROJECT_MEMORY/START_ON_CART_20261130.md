# Start on Cart (2026-11-30 PT)
- Owner: wants to skip copy/paste when putting a UDisc round on Mission Control. Approved the iPhone share-menu approach ("I support this approach. Please do it").
- Finding: no supported web lookup of an in-progress casual round (UDisc help: round history is app only). Official Glow rounds already reach the feed without a link.
- Build: mc_v3/site/start.html?link=<url encoded UDisc link> calls hbnf_oneoff_start, then opens index.html. Same active round is not restarted. Non-UDisc links are refused.
- iPhone Shortcut "Start on Cart": share sheet input, URL encode, open http://192.168.77.1/mission-control-local/start.html?link=...
- Deploy: new file only (RSEC substituted on the Opal copy). Rollback: delete /www/mission-control-local/start.html.
- Layout guard not run for this page (checked at 320x568 and 430x932 with mocked RPCs).
- Status of deploy and phone test: see the follow-up entry below.
