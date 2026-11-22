# BACKLOG (ordered by impact on Andrew's experience; derived 2026-11-20 from LEDGER OPEN items; verify each against LEDGER and live first)
1. Underglow restore (after Andrew's ferrule report), then Mission Control underglow via Elite.
2. Cart control delay, guest mode default, autonomous network fallback, relay outage recovery.
3. Hole-by-hole provisional tags, purchaser tag number, hands-off post-round (lock, tags, payouts, Matrix); ace pot identical on every surface; mismatch alert.
4. D&U dye accuracy (layering vs blending, plastic-aware, public-data calibration); stencil quality and spend tally; admin downloads.
5. HBNF live round page and season/historical tables; repo-to-live reconciliation; restore test.
6. Animation nuance and audio response; curated color profiles.
7. LR data quality (991 verification items, 16 events missing venue, disabled sources); PR 191 admission decision.
8. Foundations: stale issue triage, accessibility, CSS consolidation, public-callable DB function audit, real-device checks.
9. Business items awaiting Andrew's go: merch shop, chapters, TechDisc net.


SPRINT: the time-boxed lane plan for Sat 2026-11-21 01:00 to Mon 2026-11-23 18:00 is ROADMAP.md; it supersedes the order above where they differ.
- Weather list: replace hard 18+ hole cutoff in app/src/lib/weatherCore.js with an 18+ filter plus other refine filters. Verify/promote LEAD_ONLY census rows (Kit Carson Park first). Requested by Andrew 2026-11-21.
- 2026-11-21 OWNER APPROVED ALL (no outside contact, no spend): see EXPANSION_PLAN.md for order and Matrix/Companion findings.
- 2026-11-22 LR queue root causes (read-only analysis, nothing changed): (a) 17 open source_field_conflict/missing items = edge function lr-sync-hbnf v9 emits SPARSE Tuesday Glow payloads for league_state weeks with activity (name "HB Night Flyers Glow", event_type other, city/course/format/rounds null) while the owner-confirmed template and manual overrides say "HB Night Flyers Glow Doubles", doubles, Huntington Beach, HB Central Park, 18 holes, Random doubles/Doubles. Fix = in the `tuesdayGlow` branch of the league_state loop use the TUESDAY_GLOW_PAYLOAD values (same as the derived-schedule branch). Not deployed: needs a careful full-file redeploy of the live sync; verify next cron run in lr_source_runs, keep v9 source for rollback. (b) 1,103 event_field_verification items are "unverified, authorized_sources []" evidence-gap records (all upcoming events have timezone set; none are data errors); they close only when an authorized source is attached, not by bulk resolve.
