# hbnf version 441 (5d2dc545-2c46-42c8-ac4b-7808602f9340), uploaded and deployed 2026-12-03
Complete rebuild source of the live worker: index.js (byte-identical to v438), public/ (45 static files), hbnf.jsonc.
Verified on its preview URL against v438: file fingerprints identical for all probed paths, page bodies identical.
Rebuild upload (no traffic change): `wrangler versions upload -c hbnf.jsonc`. Secrets are inherited, never stored here.
42 files are fingerprint-proven originals. index.html and cart.html come from stored copies and could not be fingerprint-proven (code answers their paths). skins.html is a reconstruction that renders identically.
Live since 2026-12-03 19:34 PT (deployed by Andrew). Rollback: 1fedce2a-84f5-43e4-9b13-a648efb1a51c (v438, identical content).
