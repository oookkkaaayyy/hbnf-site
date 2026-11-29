# Lane B 2026-11-29: nav grid and review results

- hbnf-edge version f60bb648-faca-4c79-a8d4-faf783891950: index.js hbnf-ios-top style gains a max-width:600px rule making main.wrap>nav.nav[aria-label] a 2x2 grid, so Cart Control no longer sits alone on a row on /standings and /live. Scoped to main.wrap because an unscoped rule (version 7dfdfe72) shrank the home Menu button; that was caught and fixed.
- Reviewed at 396x860 with no change needed: Tags tab (names linked, dotted underline present), profile Skins tab (scrolls legitimately, no overflow), Standings table (names linked via .hbp-n).
- Not reviewed: /ace-ledger and /live content below the nav, portrait iPad, layout guard run.
- Rollback: hbnf-edge version 6660e028-4f68-461a-aec3-061d34b5b327 or later versions listed in earlier Lane B notes.
