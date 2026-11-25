# 2026-11-25 glow 11-24 count FIXED (supersedes the open item in 2026-11-25_glow_count_finding.md)

- 2026-11-25 ~02:00 PT | HBNF Glow data | Set league_state glow.weeks.2026-11-24.cards[0].players[2].partner2 from empty to 'Cam' (entry UDISC_20261124_02, partner1 'JB Douglas'). Andrew approved ('Apply'). Evidence: live /glow now shows Glow Payouts $105.00 and Reserve $200.00, matching home page and hbnf_ace_pots_v1 (15 players). Rollback: set that partner2 back to ''.
- Audit: for every week in glow.weeks, players-vs-cards name counts were compared; no other week differs.
- Cause class: the card entry lacked the partner2 that week.players had. The post-round runbook step 'partner2 on team' must set partner2 on the card entry too.
