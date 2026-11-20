Deploy edge only: `cd edge && npx wrangler deploy` (token needs Workers Scripts edit).
Routing: custom domain hbnightflyers.com and route `hbnightflyers.com` (root path) both point to hbnf-edge.
Rollback: repoint both to `hbnf` (Cloudflare API: PUT /accounts/{id}/workers/domains with override_existing_origin=true; PUT /zones/{zone}/workers/routes/3ea4705c7d614f0bbf46e6c1f0d0358b {pattern:"hbnightflyers.com",script:"hbnf"}).
