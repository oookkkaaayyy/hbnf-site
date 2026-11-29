# Lane B 2026-11-29: flash, layout builder toolbar, stats avatars

- hbnf-edge version 0d91b1bd-84b0-4637-95b7-2b0a31499239: patch_home.mjs HOME_JS adds a MutationObserver on #main that re-inserts the removed .hmp map card after the SPA's 60 s refresh. Per-frame check over a refresh at 396x860: 0 frames without the map.
- local-roots PR 393 (merge 7e22c8a): app/public/hbnf-holes/shell.css reflows the Layout Builder #sheet toolbar (display:contents on .tools-bar) so New layout, name input, Players' sheet and the two Lights buttons fill two full rows. Rollback: revert PR 393.
- hbnf-edge version 2ba108e3-5515-4fe2-b45c-9e3ac4848ad6: HOME_JS avs() prepends the HBNF icon with the player's tag number (HBProfile.avatar, same module the cart stats page uses) to each row of the main Stats Players table.
- Cart stats page lives in mc_v3/site/stats/ (Opal). It uses the same hbstats.js, hbprofile.js and tagdigits.js as the public site. Not edited (Opal and cart config are off limits); unification of the two pages needs an Opal change.
- Rollback for the worker: version 5a80b63a-1c65-455b-841d-3bb80e8c9894 (original) or 6660e028-4f68-461a-aec3-061d34b5b327 (previous).
