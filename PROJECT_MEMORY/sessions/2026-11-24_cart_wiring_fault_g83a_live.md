# 2026-11-24 PM: cart matrix wiring fault and g83a live

## Incident
- Matrix showed dim red on the bottom half and black on the top half. It persisted through power cycles and All off, and through a reflash to g79c (sha prefix 94fc5b7457e6). A raw DDP solid-color test showed no change.
- Controller hardware config (/json/cfg hw) was identical to work/elite_cfg_pre_g75a.json. Underglow and UV were normal.
- Fix: owner reseated matrix wires; display returned to normal. Cause is a loose connection, not firmware or config.

## OPEN (owner deferred): permanent matrix wiring harness
- Ferrules failed: wires pull out of the ferrules instead of the terminals.
- Plan: crimped ring terminals under panel screws (M3 or M4, lock washer or Nylock), 12-14 AWG main feed with inline fuse, per-panel feeds from a bus bar or distribution block, WAGO 221 for splices, locking connector or soldered heat-shrink on data, short twisted data plus ground, 330 to 470 ohm resistor on data near the first panel, 74AHCT125 level shifter at the controller, 1000 uF capacitor at the first panel power input, P-clips or cable clamps within 2 to 3 inches of every terminal, tug and wiggle test at full white.

## Firmware state
- g83a (matrix_elite_g83a_candidate.bin, work/elite_618wl_prep/src_g27) reflashed and LIVE at about 38 fps, Auto.
- Music check (150 s): beat tracker 90 to 130 BPM, 3 look changes, novelty trigger did not fire (steady song). Owner judged display "good enough".
- Rollback: g79c.

## To fold into LEDGER, DECISIONS, SESSION_LOG, INVENTORY
- A direct commit to main was denied by the permission classifier; this note is delivered by PR instead.
