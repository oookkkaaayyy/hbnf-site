# Layout Builder v40 (2026-11-28, PR 384 in oookkkaaayyy/local-roots, merge 44fde46)

DECISION (owner, 2026-11-28): historical rounds must not require a new name to generate layout documents or placement guides; the name requirement applies only to newly created layouts.

LEDGER: studio.js v40. typedName() reads the name box; histTitle() returns "Round <date>" when the loaded layout equals the saved round (same hole ids and pars); ptitle() = typedName() or histTitle(). Players' sheet and light guides (1 and 2 people) use ptitle(), so an unedited historical round needs no name. "New layout" uses needName(true), which still requires a typed name. An edited layout (differs from the saved round) still requires a name.

VERIFIED live (Chrome, localrootsdg.com/hbnf-holes/studio/ v=40): round 2026-11-24 with empty name box produced the players' sheet and both light guides titled "Round 2026-11-24"; "New layout" with empty name was blocked (aria-invalid set).

ROLLBACK: revert PR 384 (back to v39).
