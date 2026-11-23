# hbnf-oneoff worker (live, Cloudflare account e3bc6b78...)
Cron every minute (plus a second tick 30 s later). Polls the active row of hbnf_oneoff_rounds and writes through hbnf_oneoff_ingest.
- 2026-11-23: added shared-scorecard support. If event_id matches scorecard_<16-80 alnum>, it fetches https://udisc.com/scorecards/<id> (public HTML), parses the scores table (same parser logic as src/udisc.ts parseScorecardPage) and ingests rows {members, rank, rel (strokes minus par over scored holes), scores, completed}. Event ids still use the XLSX leaderboard export.
- Deployed by patching the live script in place (bindings RPC_SECRET, SB_KEY, SB_URL kept). Rollback: Cloudflare version 2ea4e144-7c84-4223-addc-a9bf97f982ee (the 2026-11-15 20:30 UTC upload); new deployment c06f2c3ecbdf43c09c473a0a41c40e78.
- Mission Control paste box (mc_v3/site/dash.js rid()) accepts a scorecard link after the next Opal deploy. Until then, start a scorecard round by inserting the row with event_id scorecard_xxx (same effect as hbnf_oneoff_start).
- Limits: completion auto-end assumes 18 holes (hbnf_oneoff_ingest); a 27-hole card never reads complete, so the round ends after 1 hour with no score change.
