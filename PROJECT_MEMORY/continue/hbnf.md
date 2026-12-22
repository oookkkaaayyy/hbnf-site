# HBNF continuation

## State
Latest owner correction: the standalone full-page HBNF sign-in screen is rejected. Profile/account UI must open in place with no separate page navigation, fit each site's established colors/fonts/components, and show a consistent visible account/identity control on relevant pages. Current preview/source remains unaccepted; both PRs are drafts. No source revision for this correction yet.
Owner clarified: current device/name choice frequently disappears, player status is not consistently visible across site pages, and there is no user-managed profile. Do not build on the current bespoke picker as the accepted foundation. Follow a proven standard shared identity/profile pattern and minimize custom code/maintenance. Current `me.js` uses local `hbnfd` and URL fragment handoff only on clicks between family sites; not durable or universal enough. Supabase passkeys are not a direct answer: official docs require confirmed non-anonymous users, exclude SSO users from registration, and constrain passkey origins by domain. Supabase OAuth server is cross-site and listed on Free but beta; it still requires client registration and an authorization UI. No auth or production changes.
Shared player profiles remain draft in HBNF #1044 and Local Roots #512. HBNF signed-out screen rendered in connected Chrome: desktop 1308×698, mobile 390×844, no horizontal overflow. HBNF exact source commit 09138b7 rendered after copy removal at desktop 1710×650 and mobile 390×844, no overflow. Local Roots source 17e7fb8 styles its sign-in/player-link buttons; exact Pages preview 34265e43 rendered desktop 1710×650 and mobile 390×844, no overflow. Correct title and styled sign-in button confirmed. CI #1417 passed on prior head c7bd598; no Actions run returned for 17e7fb8.

## Recommended route
Use existing HBNF Supabase Auth as the single player identity authority, with its standard Google provider and persistent Supabase sessions. Each site's profile page uses HBNF Auth directly and the same Auth UUID; keep Local Roots' existing Supabase project for Local Roots/D&U data and admin auth. Do not use the current device-cookie picker as account authority or the OAuth-server beta. The HBNF Google provider/client credentials and approved redirect URLs are not configured, and no auth settings were changed. On each domain, Google sign-in may be needed once; player UUID link should remain one-time and reviewer-approved. Supabase's current free plan includes social OAuth and 50,000 MAU; no lifetime vendor pricing guarantee.

## Artifacts
HBNF branch preview: https://raw.githack.com/oookkkaaayyy/hbnf-site/shared-accounts-foundation-20261221/player-account.html
Local Roots preview: https://34265e43.local-roots.pages.dev/account
PROJECT_MEMORY check #1043 passed on HBNF branch head 7c16c28.

## Open
Production HBNF account-claim table and three RPCs are absent. Read-only Auth dashboard: Email enabled; Google/GitHub disabled; no custom OAuth, SMTP or email hook configured. Built-in email only reaches team addresses, two per hour. No public sign-in route is currently usable. Authenticated identity and live tag-edit flows are unverified. Do not migrate or configure production.

## Constraints
No added cost, production deployment/auth/schema/player-data changes, or email. UDisc remains scoring. One official tag authority, UUID claims with trusted review, per-round Glow tag confirmation.

## Next step
Verify the updated HBNF preview and keep both PRs draft until a lasting $0 sign-in route and safe nonproduction database test are available.