// Admin caller for hbnf_buy_tag_v1 (service role only; anon/authenticated cannot execute).
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/buy-tag.mjs "Player Name" [--apply]
// Default is a dry run that prints the planned next tag number without writing.
const [name, flag] = process.argv.slice(2);
const url = process.env.SUPABASE_URL || 'https://phcpbvuqibyarpfrftgx.supabase.co';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!name || !key) { console.error('need player name and SUPABASE_SERVICE_ROLE_KEY'); process.exit(2); }
const h = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
const call = async (fn, body) => { const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(body) }); const t = await r.text(); if (!r.ok) throw new Error(fn + ' ' + r.status + ' ' + t); return t ? JSON.parse(t) : null; };
if (flag !== '--apply') { console.log('dry run; next tag would be', await call('hbnf_next_tag_number_v1', {}), 'for', name); process.exit(0); }
console.log(JSON.stringify(await call('hbnf_buy_tag_v1', { p_player_name: name })));
