# Mission Control pathways (single view for everyone)

One page set, no guest variant. Header on every page: Cart is home; every other page has a Cart pill back.
- Cart (index.html): header Arcade, Stats, More, All off, status. More: mix, brightness, tags, Join (Wi-Fi QR sheet), Arcade players (admin).
- Arcade (play): header Cart, Stats.
- Stats: header Players (in-page back), Cart, Arcade.
- Arcade players (admin): header Cart, Arcade, Stats.
- guest/index.html, v2, classic, games: redirect stubs only (keep old bookmarks and the captive-portal ?cp=1 welcome).
- No links to hbnightflyers.com from Mission Control. Layout button on the map opens the Layout Builder in a new tab.
Relay (control.hbnightflyers.com): same pages, no key needed to view or control (rate limited, all keys). Round admin (start, tag, end) only renders when the page carries RSEC (Opal page or key holder; /index.pub.html has RSEC empty and html.ro hides .adm). Arcade pill omitted on relay (needs cart Wi-Fi). Sync: mc_v3/remote/relay_sync.sh <deploy_src.tgz> on the Mac (key in _mc/.rk).
Cloudflare zone redirect hbnightflyers.com/guest and /join still target guest/index.html (stub forwards to Cart); not changed.
