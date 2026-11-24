# 2026-11-24 matrix audio resume session (Claude.ai, cloud container)

## Done
- Read START_HERE, OWNER_RULES, HANDOFF_PROTOCOL, NEXT_SESSION, LEDGER, DECISIONS, INVENTORY, WHERE_THINGS_ARE from branch docs/matrix-audio-g75-session.
- PR 199 (session record and handoff) merged to main, squash 6eeb0cbc, checks check and guard green.

## Blocked
- NEXT_SESSION items 1 to 5 need the Mac (cart 192.168.77.10, harness ~/local-roots/work/matrix_tuning/g75). device_request_folder_access for ~/local-roots was denied by the permission classifier; device_bash then reports no connected folders. The cloud container has no route to the cart. No cart reads, tests or firmware actions were run. No physical conditions were needed because no test ran.

## Item 6 status
- PR 199 merged.
- PR 195 (bridge key finding) cannot update its branch: merge conflict with main in DECISIONS.md and WHERE_THINGS_ARE.md (both are append-only tails). Content of PR 195, to be applied when conflicts are resolved:
  - DECISIONS: hbnf_cart_bridge_report_v1 stays executable by anon. The Opal bridge (~/local-roots/work/opal_cartbridge/hbnf_cartbridge.lua, runs on Opal as /root/hbnf_cartbridge.lua) calls it with the publishable (sb_publishable) key. Revoking would stop cart state reporting. SECDEF_AUDIT_20261123.sql revoke must NOT be run as written. A p_secret check would need a Lua change on the Opal.
  - WHERE_THINGS_ARE: Opal bridge script source path above.
- This supersedes the DECISIONS line 2026-11-24 "hbnf_cart_bridge_report_v1 NOT revoked ... key role could not be read": the key role is now known (publishable key).

## To unblock
- Andrew approves the folder prompt for ~/local-roots, or adds the folder with Add folder in the Claude desktop app (chat linked to the Mac), or a Mac-side Claude Code session runs NEXT_SESSION from item 1.
