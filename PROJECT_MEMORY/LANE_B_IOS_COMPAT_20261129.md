# Older iPad Safari compatibility and Stats cards, 2026-11-29 13:5x PT

Owner report 13:32: Stats page spacing missing in status bar, long name underlines, stat text crammed, profile popup rendered at bottom-left on iPad.

- hbnf-edge d0e65984-0a9a-482a-a95d-3631503cfe44 live. Prior 5160ed9f, 8d44ebb0. Original rollback 5a80b63a-1c65-455b-841d-3bb80e8c9894.
- Root cause (inferred from the iPad screenshot, matches CSS): iPad Safari predates flex gap and the inset shorthand (Safari 14.1). Flex gap rules rendered with no spacing. The original profile popup CSS used position:fixed;inset:0, so the overlay collapsed to the bottom-left.
- Fixes: inset:0 rewritten to top/left/right/bottom in the served hbprofile.js. Site-wide detector adds class nofg to html when flex gap is unsupported; LINK_CSS carries margin fallbacks for profile popup, status ace chip. Status line and ace chip use margins.
- Stats: leaderboard rows are cards, two per row, with four labelled values (Par, Avg, Wins, Rounds) parsed from the original row text. Name links are shrink-wrapped so the dotted underline matches the name width.
- RULE for all HBNF site CSS: no flex gap, no inset shorthand, no grid span of auto rows on the iPad. Test with html.nofg class forced on in desktop emulation.
- Verified with nofg forced on at 1024x704: status spacing 16px, name underline 60px, 2 cards per row, page height equals viewport, popup box 980x648 centered. NOT verified on the actual iPad.
- Open: other pages with flex gap in their own CSS (standings, live, skins, glow, cart pages) not audited for older Safari.
