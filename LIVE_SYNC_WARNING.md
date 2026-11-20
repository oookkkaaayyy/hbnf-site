# Do not deploy from this repo
Live Cloudflare worker `hbnf` is at version 438 or later (uploaded via API) with a larger asset set than `dist/`.
Deploying this repo (2026-11-20) removed assets (logos, icons) and older worker code, causing /glow to 503. Rolled back via Cloudflare deployments API to version 1fedce2a (v438).
Before any deploy: export the live worker code and assets into this repo and diff.
