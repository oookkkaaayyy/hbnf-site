# Social review queue

Updated 2026-12-14 PT. Nothing here is live. Meta Developer app Local Roots Publishing (ID 2548184655591748) is created under portfolio 1358262479319343. No account access has been granted and no API call or publication has occurred.

## Approval rule

Andrew approves each exact item, target account, action, and time in chat. One message can approve a batch. Changes after approval create a new version and need fresh approval. No standing approval, messages, or automated public replies.

State: `PREPARING → READY FOR REVIEW → APPROVED → PUBLISHED / VERIFIED`; also `REJECTED`, `WITHDRAWN`, `BLOCKED`.

To approve: `Approve B-001 items [IDs] for [listed targets], [publish now or exact time].`

## B-001 · ready for review

### B001-PROFILE-LR · Local Roots profiles

Targets: Facebook Page 1125814650614636; Instagram @localrootsdg 17841410328714832. Both owned by portfolio 1358262479319343. Pair verified.

- Page intro and Instagram bio: `Disc golf events in Southern California.`
- Website: `https://localrootsdg.com/`
- Instagram profile image: `oookkkaaayyy/local-roots@main: app/public/brand/local-roots-icon-512.png` (blob `80dc8b07160800acc215d3119e906a7a789fefe7`)
- Keep names and existing content.

### B001-PROFILE-DU · Dyed & Unattached profiles

Targets: Facebook Page 1054433437756627; Instagram @dyedandunattached 17841427253094101. Both owned by portfolio 1358262479319343. Pair verified.

- Page intro and Instagram bio: `Disc golf dye and stencil tools.`
- Website: `https://localrootsdg.com/dyed-and-unattached/`
- Instagram profile image: `oookkkaaayyy/local-roots@main: app/public/brand/dyed-unattached-icon-512.png` (blob `5d5f6be5c15af9f421e8442afc5cab0b8c9e82c2`)
- Keep names and existing content.

### B001-POST-LR-FB · event listing

Target: Local Roots Facebook Page 1125814650614636. Text-only post, no schedule.

```text
Dec 15, 5:30 PM
HB Night Flyers Glow Doubles
Huntington Beach Central Park Disc Golf Course
$10/person · 18 holes · Doubles
https://localrootsdg.com/events/
```

Source: live Local Roots events list, observed 2026-12-14. No added claims or image.

### B001-POST-DU-BOTH · gallery pair

Targets: Dyed & Unattached Facebook Page 1054433437756627 and Instagram @dyedandunattached 17841427253094101.

- Image-only carousel: existing gallery example 03 of 17, dog reference photo followed by finished aqua disc.
- Caption: none.
- Source: https://localrootsdg.com/dyed-and-unattached/
- Use only those two existing gallery images. If the pair changes, hold for a new review.

### HBNF · no new draft

Keep current profiles and posts. Existing Instagram and Facebook content already covers the Dec 15 Glow event; do not duplicate it.

## Before publishing

Verify the exact media files against the listed source and record the approved version, owner approval, destination, and publish time. After publishing, verify each live destination and update status. Store credentials only in secure secret storage, never here.

## Publishing access gate

The new-app Unified Login setup currently requests ad, messaging and comment permissions along with publishing. The still-supported Facebook Login setup lists the smaller Instagram content set: `instagram_basic`, `instagram_content_publishing`, `pages_read_engagement`, `business_management`, `pages_show_list`; Facebook Page posting also requires `pages_manage_posts`. No permissions or account authorization have been granted. The app is not connected to any account. Obtain action-time owner confirmation before adding these scopes or authorizing the app for business assets. No direct API access verified yet. Meta's dashboard says App Review is required for advanced Instagram permissions.
