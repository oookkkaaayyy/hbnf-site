# 2026-11-26 g91e icons and guest short link

Short guest link: https://hbnightflyers.com/guest (also /join, /guest/) is a Cloudflare Redirect Rule (zone hbnightflyers.com, phase http_request_dynamic_redirect, rule description guest short link) that 302s to http://control.hbnightflyers.com:8080/mission-control-local/guest/index.html. Cart Wi-Fi: lands on the Opal guest hub (direct, games). Elsewhere: relay guest page. Rollback: delete that rule (PUT the entrypoint ruleset without it).

Home-screen icon: remote owner page and both guest pages (Opal /www/mission-control-local/guest/index.html and relay /pub/guest.html) now carry apple-touch-icon (led-icon-180.png) plus apple-mobile-web-app tags (guest title Guest). The Worker serves the icons and led-manifest.webmanifest publicly (stored base64 under /pub/ in the Hub storage, decoded for .png) at /led-icon-*.png, /mission-control-local/led-icon-*.png and /mission-control-local/guest/led-icon-*.png. Opal backups: guest/index.html.pre_icon, index.html.pre_g91.

Note: iOS saves the icon and URL of the page open when Add to Home Screen is tapped; on the cart Wi-Fi that is the Opal page, elsewhere the relay page. Both carry the same icon.
