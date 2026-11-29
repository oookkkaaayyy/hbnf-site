# Expanded map chip regression fix, 2026-11-29 13:3x PT

- Cause: expanded hole chips used CSS grid with an All button spanning two rows (grid-row span, height:100%). iPad Safari (iOS 12 WebKit) rendered the rows at wrong heights and displaced the numbers. Not caught because the test browser was desktop WebKit/Blink.
- Fix: hbnf-edge 13e10d25-dc68-4d72-bdb9-735b5b5e69c3. holemap.js patched so chips sit in a .hmp-cg wrapper (9-column grid) beside the All button in a flex row. No grid spanning.
- Cache keys bumped: /hm2.js?v=2, /hm2.css?v=3.
- Rule: layout changes for the HBNF site must avoid grid spanning and other iOS 12 risks; desktop-only verification is insufficient. Verified metrics only in desktop emulation (All 88px tall, chips 44px, two rows of 9).
- Prior: 5797a515. Original rollback: 5a80b63a-1c65-455b-841d-3bb80e8c9894.
