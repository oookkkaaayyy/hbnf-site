# 2026-11-26 g91f iPhone portrait fix

- Defect: owner mission control on iPhone Pro Max portrait; Light card collapsed (heading text stacked, UV buttons missing), page scrolled.
- Cause: flex children with flex:1 1 0 inside a min-content grid row.
- Fix: portrait grid uses definite fr rows, overflow hidden, smaller --tap, UV bar and rim on one row. File mc_v3/site/mc.css, cache version mc.css?v=94.
- Deployed: Opal /www/mission-control-local/mc.css and index.html (v94); Worker hbnf-cart-remote /mc.css and /index.html (hash verified identical).
- Verified at 430x720 and 430x800 in a same-origin iframe: all five cards fit, no page scroll, guest page has no overflow at 430x720. At 390x664 there is 3 to 17 px clipping.
- Open: real iPhone check after Add to Home Screen.
