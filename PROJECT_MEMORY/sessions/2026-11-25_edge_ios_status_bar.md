# 2026-11-25 iPhone top blur, second fix

- Owner screenshot 4:12 PM: home page top (logo, title, Menu) still faded under the status bar on iPhone in standalone mode.
- Cause hypothesis: page extended under a translucent status bar (viewport-fit=cover plus apple-mobile-web-app-status-bar-style black-translucent), and iOS fades content in that zone. The earlier safe-area padding fix kept the cover setting.
- Fix (deployed to Cloudflare worker hbnf-edge via API): outer wrapper over every GET text/html response removes viewport-fit=cover and sets apple-mobile-web-app-status-bar-style to black. The page now starts below an opaque status bar. Pre-change copy: worker hbnf-edge-prev9.
- Verified live: / and /glow serve the new meta tags. /hbnf-cart.html is served outside this worker and is unchanged (viewport-fit=cover, black-translucent); cart UI lane.
- Unverified on a real iPhone. Home-screen apps read the status bar style at launch; may need close and reopen, or remove and re-add to the home screen.
- Rollback: redeploy hbnf-edge-prev9 content to hbnf-edge.
