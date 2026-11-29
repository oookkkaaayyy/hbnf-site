# Lane B redesign deployed 2026-11-29

Owner authorization: 12:32 PT.

- Worker: hbnf-edge. New version 796e7b51-1760-412e-8ef2-a0d0de3a2b2d at 100%.
- Rollback: deploy version 5a80b63a-1c65-455b-841d-3bb80e8c9894.
- Modules uploaded with index.js: patch_profile.mjs, patch_home.mjs (sources on owner Mac at ~/HBNF/lane_b_ui/patch/).
- Routes added in __inner: /glowmap.js (GM2), /hm2.css, /hm2.js (patched holemap from round host, fallback loads unpatched).
- Verified: /hm2.js serves patched holemap (livePulls present).
- Pad/basket guidance: single "Pull" flag, live rounds only, absent flag means leave in place.
- Not verified: layout guard on live site and live screenshots (Mac test browser froze).
- Open: home vs profile par mismatch for 2026-11-24 (56 vs 54).
