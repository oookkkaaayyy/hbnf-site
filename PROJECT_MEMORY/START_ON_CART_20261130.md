# Start on Cart (2026-11-30 PT)
- Owner: wants to skip copy/paste when putting a UDisc round on Mission Control. Approved the iPhone share-menu approach ("I support this approach. Please do it").
- Owner rule (2026-11-30 18:59): the IP-address version of Mission Control is phased out and must not be used. Never link or redirect users to it. Use https://control.hbnightflyers.com/.
- Owner constraint (2026-11-30 19:19): the iPhone is the Opal's Wi-Fi hotspot during rounds and CANNOT join HBNF-Cart. Start on Cart, and any iPhone action at round time, must work over the internet. Establish the network path before designing. Never point iPhone tools at 192.168.77.1.
- Finding: no supported web lookup of an in-progress casual round (UDisc help: round history is app only). Official Glow rounds already reach the feed without a link.

## v2 (current)
- Shortcut posts the shared link straight to Supabase RPC hbnf_oneoff_start_link(p_key,p_link) and shows the returned message as a notification. No web page, no cart Wi-Fi.
- Migration hbnf_oneoff_start_link_share_sheet (project phcpbvuqibyarpfrftgx): table hbnf_start_keys (RLS, no anon access, SHA-256 of a start-only key) and the RPC (anon execute). Same active round returns "Round live"; otherwise ends the active round and inserts the new one, untagged.
- Build files on Mac only: ~/local-roots/work/_mc/start_on_cart/ (make.py, start_key). The key is never committed. Signed file copied to iCloud Drive "Start on Cart.shortcut".
- Verified by direct RPC: bad link refused, wrong key refused, active round returns "Round live". Pending: owner replaces the old shortcut on the iPhone; not yet run from the iPhone.
- Rollback: revoke execute on the RPC or delete the hbnf_start_keys row.

## v1 (superseded, router address, unusable from the hotspot phone)
- mc_v3/site/start.html?link=... (PR #475, #477) calls hbnf_oneoff_start and forwards to the control address. Unused by v2. Test rounds 14, 15; round 16 started by owner from the share sheet.
- Open: Worker hbnf-cart-remote sends clients on the cart's public IP from "/" to http://192.168.77.1:8080/ (observed in Mac Chrome). A hotspot iPhone may share that IP; use "/?remote=1" there until corrected.

## 2026-12-02
v2 added to the Mac Shortcuts library (it had still been v1). Old copy is "Start on Cart 2". Test call with a non-link reached the RPC (BackgroundShortcutRunner, 200).
