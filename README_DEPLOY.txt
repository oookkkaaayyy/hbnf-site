HB Night Flyers deployment package 7.18.26_3

Primary correction:
- Restores all 12 completed 2026 Glow Doubles Trophy Race rounds from the newly re-uploaded UDisc exports.
- The UDisc exports are authoritative for January 1 through June 20, 2026.
- Preserves the deleted-week and scorecard horizontal-scroll fixes from 7.18.26_2.

Deploy every file in this folder to the existing Cloudflare Pages project.

HB Night Flyers Website — 7.18.26_2

Correction in this build:
1. Restores the 2026 Glow Doubles Trophy Race as a full-year calculation instead of reading only the summer/monthly active-week collection.
2. Adds a separate Trophy Race history archive. Historical scored rounds no longer need to remain in the Active Week dropdown and cannot be erased by deleting an empty operational week.
3. Seeds verified 2026 winter Glow results and recovers additional historical scored rounds from existing browser/admin backups when available.
4. Syncs the recovered Trophy Race archive to Supabase so it becomes available on other devices.
5. Retains the synchronized deletion fix for July 1, July 8, and July 15.
6. Retains the Scorecards horizontal-scroll preservation fix.

Deployment:
Upload the contents of this folder to the existing Cloudflare Pages project, replacing the current files.

Important first launch:
After deployment, first open Glow Doubles on the same browser/device that previously displayed the complete historical Trophy Race. That allows this build to recover any historical score rounds still stored in that browser's backup history and sync them to Supabase. Then refresh other devices.

Data recovery:
- Public editing is intentional for Skins and Glow.
- `pnpm run backup:live` creates an independent, change-only local snapshot of the live
  Supabase league state.
- Local snapshots exclude the embedded browser backup history to avoid duplicating data.
- Retention keeps all changed snapshots for 48 hours, one per day for 30 days, and one
  per month for one year.
- `pnpm run backup:list` lists recovery points.
- Restore commands inspect by default and require the explicit
  `RESTORE_HBNF_LIVE_STATE` confirmation phrase before changing live data.
