# 2026-11-24 late: tags display, Disk IO, Actions minutes

Fold into LEDGER, DECISIONS, INVENTORY, SESSION_LOG (supersedes the TAGS trigger described in 2026-11-24_glow_round_automation.md).

## LEDGER (done)
- hbnf_matrix_feed_v2 returns label TAGS when all teams have 18 holes (or scoresLocked), league_state.updated_at is older than 60 s and newer than 45 min. It does not depend on the admin complete-round toggle or on tag finalization. Entries come from hbnf_matrix_tags_v1. Field win lists entry indexes of tag holders on the winning team (best score, tiebreakerWinner applied).
- Firmware g84c flashed (source usermod_hbnf_foundation_v1.g84c.cpp, bin elite_618wl_prep/src_g27/matrix_elite_g84c_candidate.bin sha bdba64eda3de): TAGS pages loop continuously (2 names per page, 2.0 s, 3.2 s when a winner is on it), no hold page, no ACE POT page, overlay up to 40 min. Winner lines render rainbow with sparkle. Rollback: matrix_elite_g83a_candidate.bin.
- Supabase Disk IO: hbnf_cart_upsert_observed now skips the write when the same state was written under 40 s ago (uptime, fps, rssi ignored). Before, the Opal bridge wrote 2 rows about every 13 s all day. Crons reviewed, small.
- GitHub Actions: Layout guard ran 64 times in 20 h for about 743 minutes. PR 229: PR only, cancel superseded runs, skip docs-only changes, 15 min timeout, 3 day artifact retention. Alert received at 90 percent of the monthly minutes.

## Open
- Glow hole log: per-week tee and basket combos exist only for the 6/20 template and the 11/10 layout; other weeks need a UDisc readback. Build as a static data file on the site, not in the database.
- Confirm tag highlight look on the matrix (owner).
