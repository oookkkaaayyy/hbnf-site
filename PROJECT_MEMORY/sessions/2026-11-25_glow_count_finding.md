# 2026-11-25 glow count finding and deploy checks

## DATA MISMATCH (open, fix proposed, write blocked pending Andrew)
- Live /glow dashboard for 2026-11-24 shows Player Entries 14, Glow Payouts $98, Reserve $197. Home page and hbnf_ace_pots_v1 show 15 players, winner pool $105, reserve $200. 15 is correct (7 pairs plus Daniel).
- Cause: league_state glow.weeks.2026-11-24.cards[0].players[2] has partner1 'JB Douglas' and an empty partner2. week.players has 'JB Douglas / Cam', so leaderboards show the pair, but the dashboard count (playerCountForWeek over week.players rebuilt from cards) counts one fewer.
- Fix (one field): set glow.weeks.2026-11-24.cards[0].players[2].partner2 to 'Cam' (jsonb_set guarded on updated_at 2026-11-25 05:47:35.454174+00 and the current empty value). Attempted via Supabase SQL; the auto-mode permission classifier denied the write to production league data. Not worked around. Needs Andrew to approve or apply.
- Note: card entry players[0] is an empty placeholder ('/'); harmless.

## Glow unsent-draft queue: already live (obsolete item)
- The live page uses saveCoordinator from glow-save-sync.mjs (durable key hbnf-glow-unsent-draft-v1, CAS flush with readback). The repo-root glow.html draft-queue patch (PR 183) targets an older pushRoot that the live page no longer has, so it must NOT be deployed. Item closed.

## Live-page layout defenses (hblive_defenses.css): not deployed
- Live pages have no horizontal overflow at 390, 768, 1024, 1440 px with or without the CSS (scrollWidth equals clientWidth on /, /glow, /skins).
- With the CSS applied the /glow header tagline wraps to two lines and pills and cards grow taller on phones (before and after screenshots compared). No overflow defect to fix, so deploy is held; revisit only if a real defect is reported.
