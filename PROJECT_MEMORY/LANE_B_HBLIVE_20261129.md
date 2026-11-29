# Lane B: hbnightflyers.com live-snapshot layout guard, 2026-11-29 PT

## Result
- Guard `--site hblive --no-large` on all 10 served pages: 0 failures on every page (index, glow, skins, skills, random, admin, standings, live, ace-ledger, cart).
- Warnings before: 1,277 total (index 156, glow 264, skins 442, skills 127, random 59, admin 127, standings 34, live 34, ace-ledger 17, cart 17).
- Warnings after: about 34 to 62 per page. Remaining warnings are `ios12-css` only.

## Changes (uncommitted in working tree; patch saved)
- scripts/layout_guard/hblive_defenses.css: appended line-height 1.4 rule for h1, h2, h3, h4, strong, .round-title, .amt, .big, .brand-title (fixes text-tight).
- live-snapshot/*.html (10 pages): defenses block refreshed with apply_defenses.mjs.
- live-snapshot/admin, glow, random, skills, skins: `inset:0` rewritten as top/right/bottom/left (iOS 12 fallback).
- Patch: PROJECT_MEMORY/patches/hblive_layout_guard_20261129.patch (apply with git apply).

## Not done
- Commit, push, PR and merge: the device has no GitHub credentials and the connector cannot carry the 1.4 MB random.html and skills.html in one call. Owner must commit from the Mac (see commands in chat).
- ios12-css warnings remain for clamp(), :has(), :is() and min()/max() in standings, live, cart, skins, skills, random, glow, admin. Fixing requires rewriting responsive sizing; iOS 12 already drops these declarations and falls back to the earlier value.
- Screenshot review of iPad mini and iPhone 390 not performed.
- Pages outside live-snapshot (repo-root *.html) are not deployed and were not audited.
- Full `npm run guard:layout` run: not executed in this session.

## Next
1. Commit the patch on a branch and open PR.
2. Add `ios12` fallbacks per page.
