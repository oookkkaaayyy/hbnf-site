# Pull tag: Glow rounds only (2026-11-29)

Owner request: the map "Pull pad / Pull basket" tag should show by default only in Tuesday Glow rounds, not one-offs.

Source: round.hbnightflyers.com/holemap.js, patched at runtime by hbnf-edge `patch_home.mjs` `patchHolemap`.
Change (hbnf-edge version 4baf3f5f-51bd-405c-943f-0465fab291b6):
- Map pin class `pull` (pad and cup) now requires `M.glow` (M.glow = sync info `glow`, true for Glow events).
- Detail panel live pull tag (`livePulls`) now requires `M.glow`.
Rollback version: 16d1e6ae-e6c8-4648-85f8-647f91c42ad3.
Verified in served /hm2.js: all three gates present. No Opal changes.
