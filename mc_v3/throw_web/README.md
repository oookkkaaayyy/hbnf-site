Throw check phone page (standalone, runs on the iPhone, works offline after first load).
Build: bash build_throw.sh <dir with index.html analyzer.mjs sw.js> <out dir>; output dist is never committed.
Deploy: Cloudflare worker hbnf-throw (static assets, free), config wrangler.throw.jsonc, URL https://hbnf-throw.azworker.workers.dev. Not the hbnf worker.
Plan and contract: PROJECT_MEMORY/throw-analysis/PLAN_v6_2.md and CONTRACT.md.
