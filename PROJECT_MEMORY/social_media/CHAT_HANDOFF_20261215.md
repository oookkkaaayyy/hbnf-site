# Social media setup handoff — Claude continuation

Updated: 2026-12-15 UTC / 2026-12-14 PT
Repository: oookkkaaayyy/hbnf-site
Working branch: codex/social-setup-review-queue-20261214-01
Pull request: #988 (social setup review queue)

## Owner intent

Andrew wants the three brands fully set up and launch-ready with minimal ongoing manual work. The system must prepare substantial batches for review, then publish only after Andrew approves exact items. Andrew does not want one post per brand, outlines, repeated settings inspection, or marketing copy.

Never publish, schedule, message, enable automated public responses, or make external communications without explicit owner approval. No additional costs.

## Non-negotiable content rules

- Fewest possible words.
- Facts only.
- No advertising, marketing, pitches, slogans, taglines, hashtags, filler, or stylized copy.
- No invented content, claims, products, events, images, results, features, or dates.
- Use only actual website data, actual event data, approved existing logos, existing gallery images, and existing approved media.
- No stock imagery and no AI-generated artwork.
- Preserve existing content and functionality.
- Use correct brand-color logos. Local Roots is not green; match its live site palette.
- Every public change requires Andrew's explicit approval of exact item, destination, version, and time.

## Accounts and Meta configuration

Existing Meta business portfolio: 1358262479319343. Portfolio is preserved. Meta UI currently displays administrative name Local Roots.

App: Local Roots Publishing, app ID 2548184655591748.

Verified Page/Instagram pairings:
- Local Roots: Facebook Page 1125814650614636; Instagram @localrootsdg, IG ID 17841410328714832.
- Dyed & Unattached: Facebook Page 1054433437756627; Instagram @dyedandunattached, IG ID 17841427253094101.
- HB Night Flyers: Facebook Page 901373199721772; Instagram @hbnightflyers, IG ID 17841447362243240.

Granted scopes:
business_management, pages_manage_posts, pages_read_engagement, pages_show_list, instagram_basic, instagram_content_publish.

Read-only Graph verification succeeded for all three Page/Instagram pairings. An ephemeral/test token was used; no credential was saved in documentation or chat. No durable publishing token is currently documented.

## What was completed

1. Meta developer mode/app setup was completed enough to create Local Roots Publishing and grant the approved scopes.
2. All six assets were connected under the existing portfolio with full management access.
3. Facebook factual intro and website were set for Local Roots and Dyed & Unattached.
4. Existing HBNF profiles and content were preserved.
5. Local Roots Facebook profile image was changed to the existing approved brand asset:
   `oookkkaaayyy/local-roots@main: app/public/brand/local-roots-admin-icon-512.png`
   Palette verified against live site: cream #F4ECDF, brown #3A2618, sage #9FB06A.
6. Existing HBNF lime-on-black identity matches its live site and was preserved.
7. Live Local Roots Events page was inspected. It showed 112 upcoming events. Verified HBNF Glow Doubles entries:
   Dec 15 and Dec 22, 2026; Jan 5, 12, 19, 2027; 5:30 PM; Huntington Beach Central Park Disc Golf Course; $10/person; 18 holes; Doubles.
8. Live Dyed & Unattached gallery was inspected. It contains 17 portfolio examples, each with actual reference/finished-disc imagery. Example 03 is the dog reference followed by finished aqua disc.
9. Existing HBNF media identified:
   - HBNF_GLOW_SMOOTH_REVIEW_silent.mp4
   - HBNF_GLOW_2026_REVIEW_no_audio.mp4
   - Vintage Moonlit Disc Golf Poster.png (dated; do not use unless date is revalidated)
10. Native Meta Business Suite was opened for Local Roots. One unpublished text draft was successfully created and verified under Content > Drafts:
   Dec 22, 5:30 PM / HB Night Flyers Glow Doubles / Huntington Beach Central Park Disc Golf Course / $10/person · 18 holes · Doubles / https://localrootsdg.com/events/
   It has no media, no schedule, and was not published.
11. A private Canva review-board shell was generated, but it is not a finished review board and should not be treated as complete: https://canva.link/yxp0lg2e4x6js97
12. A transient scratch HTML board was created, but workspace pruning may remove it and it is not canonical. Do not rely on it.

## Important failures and lessons

1. Metricool was investigated and found connected only to HBNF (brand ID 8339809; FB Page 901373199721772 and IG hbnightflyers). It is not a viable multi-account solution here. Do not use Metricool for this project.
2. Repeated native Meta composer attempts created only the first draft. Subsequent drafts silently failed to persist, even when created sequentially with waits. Do not repeatedly retry the same UI path.
3. Facebook automatically generated public “updated their profile picture” timeline items when profile images were changed for Local Roots and Dyed & Unattached. Content Library bulk-delete reported success, but a fresh public Local Roots Page view still showed a generated item. “Hide from Page” only filtered the current viewer. Do not change another profile image until automatic timeline-item behavior is prevented or removal is independently verified.
4. Earlier responses incorrectly treated outlines/source screenshots as a visual review board and incorrectly reported readiness. The required deliverable is a complete, visual, reviewable batch, not documentation alone.
5. No authored posts, stories, reels, messages, or automated public replies were published. No external communication or cost occurred.

## Existing canonical queue

File: PROJECT_MEMORY/social_media/CONTENT_REVIEW_QUEUE.md
It contains B-001, B-002, and B-003 item definitions. B-003 is a substantive multi-week set but its visual media is not fully assembled and should not be called complete until every item has an actual preview.

Current B-003 intended batch:
- Local Roots: five factual Glow Doubles event listings, Dec 22 through Jan 19, for FB + IG.
- Dyed & Unattached: four captionless gallery carousels (items 01–04, 05–08, 09–12, 13–17) plus item 03 single image, for FB + IG.
- HBNF: two existing silent reels plus three factual Glow Doubles listings, for FB + IG.

## Required continuation

Do not ask Andrew to perform ordinary setup or content work.

1. Read all canonical PROJECT_MEMORY protocol files before changing records.
2. Inspect current PR/branch state; do not rebuild or repeat completed setup.
3. Choose a reliable review/staging architecture that supports all six assets. The review layer may be a durable repository artifact or approved tool, but it must show actual previews, exact text, target accounts, proposed dates, and status. It must not be a generic outline.
4. Assemble real visual previews from existing assets. For D&U, use the actual 17 gallery images. For HBNF, use the actual existing reels and only current event data. For LR, use actual current event data and approved assets only.
5. Do not use Metricool as a multi-account solution.
6. Establish durable programmatic access if technically possible without storing credentials in project docs. Verify read/write capability without publishing. If Meta App Review or production access is required, document the precise blocker and the smallest owner action.
7. Complete remaining profile setup only with correct approved brand-color assets and verify public results.
8. Update CONTENT_REVIEW_QUEUE.md, LEDGER.md, DECISIONS.md, and SESSION_LOG.md concisely. Commit through the approved repository process and verify the records.
9. Do not publish or schedule anything.

## Acceptance standard

Work is complete only when:
- six accounts and pairings are verified;
- profiles are correct or an exact blocker is documented;
- a complete visual multi-week batch exists for all three brands;
- every item is reviewable with actual media/text/source/target/date;
- no public content was published;
- programmatic access is verified or precisely blocked;
- canonical records are updated;
- Claude can continue without rereading this entire chat.

## Current owner review status

Andrew has not approved any content for publication. He wants the entire staged batch shown visually before approval. Do not request approval until that visual batch actually exists.
