# Lane B: hbnf-edge layout defenses, staged not deployed, 2026-11-29 PT

## Finding
The guard run against the real live pages (`--base-url https://hbnightflyers.com/`, 3 viewports, home, skins, glow, skills, random) found 275 failures (small text 53, tap targets 15, controls touching 7, clipped text 5, low contrast 4, escapes panel 2). The repo live-snapshot hid them because it carries the defenses block and live does not.
With the defenses CSS injected (GUARD_INJECT_CSS, new guard option) the same run has 0 real failures. The only remaining failure is the home page request to 192.168.77.1:8080 blocked by headless Chromium (environmental, not a defect). Warnings left: ios12-css, one text-tight on the home brand.

## Staged in Cloudflare
- Worker hbnf-edge (front worker on hbnightflyers.com). Live version now: 7fcd7e2c-de7b-45a1-95a0-783461c4f919 (deployed 2026-11-29 00:32 UTC). Rollback target = this id.
- NEW version 5a80b63a-1c65-455b-841d-3bb80e8c9894 (number 36) uploaded, NOT deployed. Change: one constant LGX plus ` + LGX` appended to the `inject` return, so every HTML page gets `<style id="lg-defenses">` (6,941 chars, minified from scripts/layout_guard/hblive_defenses.css) and a script that removes it when the page is inside an iframe (embedded Mission Control views keep their own compact layout). Bindings and compatibility date unchanged (HBNF service binding, 2024-09-01).
- The deployment call was blocked by the session permission gate, so live was not changed. Verified after: no lg-defenses on /, /glow, /skins, /skills, /random, /admin, /standings, /ace-ledger.

## To ship (one action)
Cloudflare dashboard > Workers & Pages > hbnf-edge > Deployments > Deploy version 5a80b63a (100%). Rollback: Deployments > deploy 7fcd7e2c.
Or tell Claude in chat to deploy version 5a80b63a and approve the permission prompt when it appears.

## Local, uncommitted on the Mac checkout
- scripts/layout_guard/guard.mjs: GUARD_INJECT_CSS option.
- scripts/layout_guard/hblive_defenses.css: two appended rules (headings line-height already merged; home tap targets button.mbtn, #mbtn, button[id^=t-], button.row min-height 44px).

## Not tested
- /standings and /ace-ledger live markup (guard page paths use .html which 404 live).
- Real devices.
