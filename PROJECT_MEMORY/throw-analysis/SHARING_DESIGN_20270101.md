# Throw sharing inside HBNF: design with free-limit audit (2027-01-01, Claude proposal, not approved by Andrew)

Goal (Andrew, 2027-01-01): throw results shared as a text-message card and a polished page, a profile with an all-throws "top tips" dashboard, each tip opening to a slideshow of the clips where it shows, public or private per choice, built into the HBNF site, with no step that can later force a payment.

## Constraints that shape it (HBNF context pack, read 2027-01-01, authority 511fc0fc)
- Profile and shared views open in place as a popup or drawer, no new pages, Player Profile is the entry, one identity across HBNF, LR, D&U, no Supabase sign-in.
- Public surfaces: Cabin font, desert/earth palette, no blue, no explanatory sentences, data and short labels only, one screen without scrolling.
- Never deploy hbnf-site to worker hbnf; hbnf-edge live patch layer is separate; no new recurring cost.
- Throw tool itself stays standalone on the phone (nothing at runtime depends on the Mac or a server). Sharing is optional and extra.

## Free limits checked (2027-01-01) and the design choice each forces
| Service | Free limit | Measured or estimated use | Choice |
|---|---|---|---|
| Cloudflare Workers, whole account | 100,000 requests/day, error 1027 when exceeded, static asset requests free | last 8 days peak 8,196/day across all HBNF workers | Share endpoint self-limits to 30,000/day so HBNF can never be starved; browsers cache clip packs; one throw view costs at most 10 requests |
| Workers KV | 1 GB stored, 100,000 reads/day, 1,000 writes/day | none of this used for throws yet (3 HBNF namespaces exist) | New namespace for throws. Clip pack target 0.6 MB, hard cap 1 MB. Store cap 500 MB (about 800 throws); when reached, oldest public throws flip back to private automatically, never pay |
| Publishes | 1,000 KV writes/day | 3 writes per publish | Cap 100 publishes/day account-wide, 10/day per person; request counter sampled 1 write per 100 requests |
| R2 object storage | needs a payment method on the account (R2 API returns 10042, not enabled) | not enabled | Not used. Never enable R2 |
| Supabase free | 500 MB database, 1 GB storage, 5 GB egress shared by the organization, pause after 1 week idle | HBNF already uses it | Throw data does not touch Supabase at all. No added rows, no added egress |
| Google Drive public links | undisclosed per-file view/download quota, blocks file about 24 hours when many people open it | n/a | Drive is the private backup only. Nothing public is served from Drive |
| Google sign-in app | Testing status: 100 test users and sign-in expires every 7 days; published status needs a public privacy page | current status not verified | Publishing to HBNF does not use Google at all. Google is used only for the optional private Drive backup. Publishing the app to production is an owner click-by-click step for later |
| Workers CPU | 10 ms per request on free | JSON and static reads only | No image processing in the Worker. The phone draws the card image |

## Architecture
1. Phone (standalone tool): analysis, player, card drawn on canvas (1200x630 PNG, Cabin, desert palette), clip packs built on the phone (about 15 fps, 400 px JPEG, window around the tip moments, smoothed landmarks). Private copy saved locally (IndexedDB) and optionally to Drive.
2. Publish (optional, per throw): phone sends summary JSON + card PNG + clip pack to the share Worker with the person's publish key. Each throw starts private.
3. Share Worker (new, free, own worker name, own KV namespace, not hbnf): `POST /publish`, `POST /visibility`, `GET /t/<id>` (HTML with Open Graph tags from the stored summary and the card image, then forwards a person to the HBNF popup), `GET /api/throw/<id>`, `GET /api/profile/<league-name>` (public throws only), `GET /api/tip/<tip-key>?who=<league-name>` (clips where that tip appears). Hostname: a free subdomain on the existing hbnightflyers.com zone.
4. HBNF site: a "Form" section inside the player profile popup (already the entry point). A share link opens the same popup over the site. No new page.
5. Dashboard: top tips across all of a person's public throws (counted from tip keys stored with each throw). Private throws are included only on the owner's own phone, computed locally.
6. Tip detail: default view is a stitched slideshow of the clip packs where the tip appears, each clip linking to its throw popup.

## Abuse and failure modes (each has a safe failure, none leads to payment)
- Publishing needs a per-person publish key issued by Andrew (stored hashed). No open uploads. Size caps, daily caps, JSON schema checks.
- At any cap the Worker answers "paused" and the phone keeps the throw private; nothing is lost.
- Kill switch: one KV flag turns all public views off instantly.
- Visibility off removes the public entry immediately (delete from KV), card image and clip pack included.
- Privacy: public data carries league name, date, measured numbers, tips, clips. Never the original video, never the phone file name, never location.

## Stages with acceptance criteria
S1 steady skeleton and chapter player (v21) live and confirmed on the iPhone.
S2 card + clip pack builders on the phone, tested on desktop against real landmarks, card looks right at text-message preview size, clip pack under 1 MB.
S3 share Worker with mock KV tests: caps, paused state, visibility delete, OG tags, CORS, size limits; deployed to its own worker name with rollback.
S4 HBNF popup section (profile Form tab, share popup, tip slideshow) built in a branch of hbnf-site with layout guard scoped to affected pages; uses the existing release gates.
S5 end-to-end test on the phone by Andrew (publish, open link from a text message, toggle private, confirm the link dies).

## Andrew's additions (2027-01-01 02:34 PT) and resulting rules (Claude proposals)
- Each person: up to 5 public throws (listed on their profile, counted in the dashboard). All others are private but shareable: unlisted link with an unguessable id, never listed, never in the dashboard.
- Storage stays bounded because unlisted shares also have a cap (proposed 20 per person) and expire after 90 days unless re-shared; the store-wide 500 MB cap and oldest-first eviction still apply. Never uploaded throws stay only on the person's phone (and their own Drive backup).
- Admin (Andrew only): sees every uploaded throw and profile, public or unlisted; can unpublish or delete, change a person's caps, revoke a publish key, flip the kill switch, and see usage against each free limit. Lives as a section of the existing owner dashboard and uses its existing owner sign-in (to be confirmed by reading it, no new login scheme).
- People are told inside the tool that anything they upload can be seen by the admin.

## Revision 2027-01-01 02:40 PT (Andrew rejected "private = unlisted link, not in dashboard"; supersedes the 5-public/unlisted rules above)
- Every analyzed throw is saved to the person's own store, so the dashboard and every tip's clip slideshow always include ALL of that person's throws, on the phone first (instant, offline) and synced to the share store.
- Three visibility levels per throw: Private (default; owner and admin only; counts in the owner's dashboard and slideshows), Link (owner creates a revocable link on demand for any throw; not listed), Public (listed on the profile, counted in the public profile dashboard; maximum 5 per person).
- Storage moves from KV to D1 (free 5 GB total, 100,000 writes/day, 5 million row reads/day; KV was 1 GB and 1,000 writes/day). Clip pack target 0.25 to 0.4 MB (320 px, 12 fps, q0.55, tip windows only). Caps: 200 throws per person, store cap 3 GB (60% of free), at the cap new uploads pause and nothing older is deleted; admin sees usage; the phone keeps its local copy regardless.
- Link and Public throws are the only ones other people can read. Private throws are readable only with the person's key (and by admin).
- Changing phones: admin reissues the person's key; their throws reappear from the store.

## Revision 2027-01-01 02:50 PT (Andrew: 0.4 MB clips too low quality; wants high-quality versions available)
- Supersedes the 0.25-0.4 MB clip target. Three quality tiers per throw:
  1. Original: full-quality video stays on the phone and in the person's own Google Drive copy (drive.file). Never downscaled. Owner's throw page plays the local/Drive original.
  2. Shared HD: the throw window only (release +/- tip windows, about 6 to 8 s), re-encoded on the phone to 720p (1080p if size allows), about 3 to 5 MB. This is what Link and Public viewers and the tip slideshow see. Stored in D1 in pieces under the 2 MB row limit.
  3. Slideshow tile: short loop cut from the Shared HD (no separate copy).
- Capacity at 4 MB: 3 GB store cap holds about 750 throws (about 30 people at 25 throws). Caps become 40 throws stored per person at HD, older ones beyond cap keep only the phone/Drive original and a small preview.
- Unverified, must test before build: WebCodecs/MediaRecorder re-encode on iPhone Safari (speed, size), Worker CPU (10 ms free) when serving chunks (use Cache API + chunk reads), Range requests for scrubbing.
- Never use R2 or Cloudflare Stream (payment method / paid).

## Revision 2027-01-01 03:00 PT (Andrew asked: host on Drive, users sign in to transfer to theirs?)
- Evaluated "host everyone's originals in Andrew's Drive". Rejected as primary: needs a write credential to his Drive held server-side (secret, not approved), one person's 1.5 TB shared by all users, Drive blocks public links for ~24 h under heavy viewing, cannot move files between accounts (only copy, needs sharing + user consent), he would hold everyone's videos.
- Adopted: each user's OWN Drive (drive.file, app-created folder per throw) holds full-quality original + with-feedback render (skeleton and tips burned in, made on phone) + data file. App lists and plays them after sign-in on any device. Andrew's Drive holds nothing of users.
- Other viewers see Shared HD from the share store. Owner can send the full-quality original by the iOS share sheet (AirDrop/Messages), no server.
- Requires Google OAuth app published to production (owner step, click-by-click later). Unverified: playing large Drive videos in Safari via blob, Drive sign-in on iPhone (Andrew must sign in).

## Revision 2027-01-01 03:05 PT (Andrew: must also apply to historical throws, tagged later by HBNF name)
- Import path: any existing video from the camera roll (already supported by the picker) becomes a throw with the same three quality tiers, same dashboard/slideshow/visibility rules as a new recording.
- Each throw has a player field (HBNF league name) that may be "Unassigned". Tagging can happen at import or later; the person or admin assigns it. Dashboard, profile and tip slideshows are computed from player tags, so a tag change moves the throw and updates aggregates.
- Date: read the video's recorded date when present (iOS export can strip it); else ask once at import (manual date). Throws keep original date, not import date.
- Files of someone else's historical videos imported by Andrew sit in the importer's Drive as "pending claim" until that player signs in and claims them (copy to their Drive, then the pending copy can be removed). Unverified: Drive copy-on-claim flow must be tested.
- Originals are kept so all historical throws are re-analyzed automatically whenever the analyzer improves (no re-upload).
- Admin bulk view of Unassigned throws with multi-select tagging.

## Finding 2027-01-01 (owner dashboard): lives at localrootsdg.com/admin (repo oookkkaaayyy/local-roots, app/src/components/OwnerDashboard.tsx, supabase/functions/owner-dashboard, verify_jwt true, admin role from lr_admin_users). Admin for the share store: its edge function (already admin-gated) calls the share worker server to server with a shared random secret kept only as two platform secrets, never in a file. No new login.
