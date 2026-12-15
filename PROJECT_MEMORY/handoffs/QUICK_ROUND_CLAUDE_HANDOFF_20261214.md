# Quick Round Claude handoff, 2026-12-14

## Owner stop instruction

Andrew stopped implementation because weekly usage is approximately 2% remaining. Do not continue exploratory work or broad audits in this lane until usage is available. The immediate requirement is to reconcile the current Quick Round regression safely and efficiently.

## What the owner just reported

The latest owner screen recording shows that the current Quick Round tray has duplicate choices and the mobile layout is still broken. The attached recording was 1320 x 2868 pixels and 6.79 seconds. Treat the recording as the authoritative acceptance failure. Do not claim the last release is usable.

## Current source and release truth

- Repository: `oookkkaaayyy/hbnf-site`
- Current source checkout used by this session: `/tmp/hbnf-quick-round`
- Branch: `main`, clean and pushed
- Latest documentation commit: `a8da249`
- Latest source commit: `514568f`
- Latest deployed hbnf-arcade Worker version: `b96418c8-1889-4dde-b089-079b21fd75aa`
- User-facing surface: HBNF main-site Quick Round tray. The hosting Worker is technically named `hbnf-arcade`, but this is not an Arcade feature.
- Primary source file: `mc_v3/site/me.js`, native `qrNative` implementation around lines 335-355 in the current checkout.
- Bundle command: `python3 mc_v3/games/worker.py`
- Deploy command used successfully: `npx wrangler deploy mc_v3/games/dist/worker.js --name hbnf-arcade --no-bundle --config /dev/null --compatibility-date=2026-12-08`
- Do not use the repository root `wrangler.jsonc` for this Worker. It points at the unrelated staging Worker and an absent `dist` directory.

## Relevant release chronology

1. Native Quick Round tray and editor foundation: PR/release sequence #871 onward.
2. Native tray replaced the old iframe/page flow.
3. Reference loading was corrected from a direct Supabase path to the HBNF `/rest/v1` proxy path.
4. Normal tee/basket defaults, score mode, Finish round, touch reorder, dialog semantics, and menu/tray exclusion were added.
5. `9f7b97a` / Worker `fde86df3-0896-4ec2-96ce-c5cf1f00e36a`: added the tray map and changed labels from synthesized `Tee 1` to factual labels and `Basket N`.
6. `de94774` / Worker `6b0e4435-0b0a-4fce-a82e-5d219cef312d`: loaded all tee references while keeping baskets active-only.
7. `513a629` / Worker `b505c1ad-b996-44f0-a80f-56cba37c8704`: changed tee labels to Layout Builder-style `Main 1`, `Short 1`.
8. `18d495c` / Worker `b42e8f69-a8de-4667-ae22-4faa62e1bcbe`: removed the per-hole filter so every row can choose from the complete ordered tee and active-basket lists.
9. `514568f` / Worker `b96418c8-1889-4dde-b089-079b21fd75aa`: attempted to merge Layout Builder custom references and add a mobile no-wrap control layout. This is the release the owner now reports as duplicating choices and still having broken layout.

Every source and memory commit above is on `main`. The latest release must be treated as a failed candidate, not as accepted functionality.

## Governing product behavior

- Quick Round creates a user-defined layout.
- `Hole 1`, `Hole 2`, etc. are sequence slots only. There is no current course hole and no per-row course-hole filter.
- Every sequence row must be able to choose from the complete ordered pad list.
- Every sequence row must be able to choose from the complete ordered basket/reference list required by the product. Active physical baskets must not be replaced with inactive letter positions merely because they exist in historical data.
- Layout Builder is the UX and data-model reference. Match its labels, custom names, ordering, and presentation.
- Custom names and positions are real user-facing data. Examples include `Parking Lot`, `Practice 1`, `Practice 2`, `Practice 3`, and other custom pad/basket names.
- The map and selector must use the same deduplicated reference model.
- On iPhone, the tee select, tee Clear, `to`, basket select, and basket Clear controls must remain coherent and usable. No Clear action may wrap away from its associated select.
- Preserve existing score entry, reorder, defaults, save behavior, dialog semantics, and tray behavior.

## Current likely regression causes to investigate first

1. `mergeStudioRefs` in `mc_v3/site/me.js` adds synthetic custom references from `hbnf_studio_state.data.mg.np`. It iterates every `mg.np` pair and deduplicates by raw ID only. The owner reports duplicates, so inspect whether the same logical custom position exists under multiple raw IDs, whether aliases in `mg.m` are being normalized, and whether standard references are being added again under custom aliases.
2. The custom merge currently derives names from raw IDs by replacing hyphens with spaces and capitalizing. It does not resolve the Layout Builder `MG.nm`/alias model exactly. It may therefore create both a canonical reference and one or more alias references for the same physical point.
3. The normal table contains historical inactive basket positions. The custom state contains additional custom points and aliases. Build one canonical reference list first, using Layout Builder’s canonicalization rules, then render selectors and map from that one list. Do not patch duplicate display symptoms independently.
4. `qrModeWire` adds a later four-column rule, but the earlier long CSS string at `mc_v3/site/me.js` line 324 still contains an old `@media(max-width:380px)` rule that changes `.qrn-pair` to two columns and moves the second label to a new line. Confirm cascade order and remove or override the old rule cleanly. The latest owner screenshot still shows the basket Clear control on a separate line.
5. `label()` currently hides one-letter basket labels by design and only appends non-letter custom labels. Reconcile this with the owner’s requirement: preserve custom names and positions, while keeping the user-facing number/name convention and avoiding backend-only letter language. Do not silently discard a custom name.

## Source details that must be preserved

The current native tray code includes:

- `load()` fetches `hbnf_course_reference_points` and then `hbnf_studio_state`.
- `normal(n,k)` selects the active normal reference for defaulting only.
- `opts(k,sel,hn)` currently returns all tee refs and active basket refs, but it does not yet canonicalize aliases or custom references.
- `mergeStudioRefs(d)` is the new duplicate-risk area.
- `qrMapDraw()` currently renders active refs and custom merged refs from the same `refs` array.
- `label(r,k)` currently formats standard tees as `Main N` and standard baskets as `Basket N`, with a conditional custom suffix.
- `.qrn-pair` is initially four-column, but the older narrow-screen rule must be removed or overridden without conflicting cascade.

## Required next implementation, when usage permits

1. Read the current PROJECT_MEMORY files again in mandatory order before editing.
2. Inspect Layout Builder’s canonicalization functions, especially `MG`, `canon`, `tname`, `tlabel`, `customs`, and the `hbnf_studio_state` payload. Do not invent a second custom-reference model.
3. Reproduce the latest owner failure with the attached recording and a phone viewport. Enumerate the exact duplicate labels and their IDs.
4. Build a canonical ordered reference list:
   - standard pads and baskets once;
   - Layout Builder custom pads and baskets once, resolved through aliases;
   - preserve each custom name and coordinate;
   - no duplicate logical position in selectors or map;
   - keep the product’s active/inactive basket rule explicit and tested.
5. Replace the old mobile `.qrn-pair` rule rather than layering more overrides. Verify the five controls remain in a usable row at iPhone width and degrade intentionally at the smallest supported width.
6. Add a focused regression test or deterministic source-level fixture for:
   - no duplicate selector options;
   - `Parking Lot` and `Practice 1` present exactly once;
   - all standard pads ordered as Layout Builder orders them;
   - no basket Clear wrapping at the phone viewport;
   - custom map markers and selector entries refer to the same canonical IDs.
7. Run syntax, bundle generation, focused layout guard, and live route readback. Install Playwright only if already authorized and usage permits; the previous layout guard was unavailable because Playwright was not installed.
8. Deploy only after the focused checks pass. Record the Worker version and rollback ID.
9. Update `LEDGER.md`, `DECISIONS.md`, `SESSION_LOG.md`, and `INVENTORY.md` in the same task, commit to `main`, and leave a concise release receipt.

## Do not do

- Do not perform another broad UX audit.
- Do not spend usage on low-impact spacing polish outside this broken Quick Round workflow.
- Do not add another ad hoc merge layer or another CSS override without first canonicalizing the data and removing the conflicting rule.
- Do not call the feature Arcade in user-facing language.
- Do not claim the current Worker is accepted. The owner has explicitly rejected the current result.
- Do not discard or overwrite saved Quick Round state while debugging.
- Do not mutate course-reference database rows unless separately authorized. This task is a read/normalization/display correction.

## Acceptance test

On an iPhone-sized viewport, open Quick Round from the HBNF main screen and inspect a newly added sequence row. The tee selector must show the complete ordered Layout Builder pad list, including standard and custom names such as `Main 1`, `Short 1`, `Parking Lot`, and any other configured custom pads, each once. The basket selector must show the complete intended ordered basket/reference list, including custom names such as `Practice 1`, each once, subject to the explicit active-position rule. The map must show the same canonical positions without duplicates. Tee Clear and basket Clear must remain adjacent to their own selectors. Changing any choice must update the factual summary without losing the selection. Existing score mode and reorder behavior must remain intact.

## Handoff status

This handoff is the authoritative continuation point after owner rejection of Worker `b96418c8-1889-4dde-b089-079b21fd75aa`. The last known good conceptual baseline is before `514568f`, but do not blindly roll back because earlier versions also lacked custom references and had the same row-layout weakness. Reconcile from current source with a canonical data model and one focused release.
