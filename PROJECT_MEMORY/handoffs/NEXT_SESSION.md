# NEXT SESSION (overwrite at every handoff; written 2026-11-23)
Status: handoff audit run 2026-11-24 by the long chat. Source of truth for what is next.

DONE this chat: handoff system (PR 188, 334 merged); MC v73 LIVE on Opal; PR 183 conflict resolved (CI pending).

## Open items, in Andrew's approved order
1. DONE: Mission Control v73 deployed.
2. FONT RESOLVED: use profile/tagdigits.js (vector digits, no font shipped; see WHERE_THINGS_ARE). Build the default icon: HBNF logo (brand color) with tag number via HBTagDigits.draw, keep user upload. Old note: Font file location: font is at Mac ~/local-roots/work/fonts/Eckmannpsych-Small.ttf (see WHERE_THINGS_ARE Fonts). Player share-card default icon: brand-colored HBNF logo with current tag number in bag-tag font; user upload still allowed (about 30 min; check allowed deploy route first, never the live hbnf worker).
3. Finish PR 183 (hblive guard failures: iPhone-390 Chromium crashes on hblive/live, cart, ace-ledger; missing hbnf-guest-qr.png) and apply hbnf_cart_bridge_report_v1 revoke after verifying the cart bridge (about 45 min). Andrew: serious threats only; this is low severity.
4. Handoff audit and cold-start test, then new chat (HANDOFF_PROTOCOL.md).
5. Matrix audio: replay harness over captured data, per-kernel scoring (onset alignment, dropouts, stillness, equal-loudness consistency), rework all 28 kernels with intentional sound-to-motion mappings (rework, never remove), tempo plus response as one system, Auto-mode genre via a 30 min calibration Spotify playlist, course-volume loud capture, under-glow watchdog logger (dropouts seen 3-4 times in 5-8 min at the course, no pattern).
6. Remaining: unexplained cart reboot, matrix brightness read 24, dye gaps, Codex delegation via GitHub issues (Andrew confirmed Codex has the same access).

## Decisions pending from Andrew
- DONE: sprint conductor disabled by Andrew's instruction.
- Share-card font route: (a) Andrew confirms license tier and approves pre-made digit images he makes himself, (b) approve buying the Web license, or (c) no custom font. Recommended (a) or (c) first.
- Font file for share card (above).

## Gotchas
- Never use `cat > file` without a heredoc in Bash (hangs).
- Worktree laneb-g74 at hbnf-g74b was behind remote; always fetch and check HEAD..origin/<branch> before merging.
- Claude Code Stop hook now also runs handoff-check.sh; at hard length it blocks stop until the audit is done.
- Andrew's rules: no em dashes, results-first short replies, copy text in code blocks.

## Cold-start test (2026-11-24)
Passed 10 of 10 questions, each sourced to a file. One conflict to resolve before the security revoke: LEDGER section 0 lists hbnf_cart_bridge_report_v1 among 24 anon-executable functions called intentional, while SECDEF_AUDIT treats it as a finding. Revoking blindly could break the cart bridge: first read how the bridge authenticates (Cloudflare worker or cart code), then decide; do not revoke without verifying.
