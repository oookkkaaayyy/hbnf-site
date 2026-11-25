# 2026-11-24 Glow round automation

Fold into LEDGER, DECISIONS, INVENTORY, SESSION_LOG.

## LEDGER (done)
- Mission Control live Scores card now reads hbnf_matrix_feed_v2 (official Glow week first, then one-off, then skins). Opal /www/mission-control-local/dash.js v75, index.html ?v=75. Backups dash.js.pre_v75_20261124, index.html.pre_v75_20261124 on Opal. Source: local-roots/work/_mc/v75/dash_v75.js. Verified in browser: label TAGS, 9 entries.
- hbnf_matrix_feed_v2: after scoresLocked and 4 min past tag finalization it returns label TAGS with Name N entries (from hbnf_matrix_tags_v1). Before that, WIN shows team payout (pool = 7 x paying players, split by tiebreakerWinner).
- Firmware g84b flashed (source usermod_hbnf_foundation_v1.g84b.cpp, bin elite_618wl_prep/src_g27/matrix_elite_g84b_candidate.bin sha 11a237575f1a): underglow never black on frame mismatch (g84a fix) plus live label TAGS, 2 names per page, 2.2 s per page, last page held 20 s, no ACE POT page. Rollback: matrix_elite_g83a_candidate.bin.
- 2026-11-24 round data: Jacob O, Jacob C aliases; Cam partner of JB Douglas; tiebreakerWinner UDISC_20261124_02; 15 players; winners pot $105 (Cam 53, JB 52); ace pot +$45 derived by hbnf_ace_pots_v1 from players. Tags: Rusty 13, Daniel 14; recomputing with both in the pool gives identical tags.

## DECISIONS
- Matrix payout and ace pot derive from league_state players only, so correcting players/partners/tiebreakerWinner corrects every display. No separate payout table.
- Tags display is automatic, no button.

## Post-round runbook (owner tells Claude, Claude applies one jsonb update, verifies with hbnf_matrix_feed_v2(date), hbnf_glow_tag_projection_v1, hbnf_ace_pots_v1)
- Rename: add alias in glow.playerAliases and rename in glow.weeks.<date>.players and cards.
- Add partner without UDisc: set partner2 on that team and append to team name; do not touch solo records.
- Tiebreak: set glow.weeks.<date>.tiebreakerWinner to the winning team player id.
- Tag purchase: select hbnf_buy_tag_v1('Name').
- Round data from UDisc is already synced by udiscSync; nothing else is required.

## Open
- Supabase Disk IO exhaustion root cause not investigated (suspect Opal bridge polling). Glow hole log for site not built. Cart-dependent leftovers unchanged.
