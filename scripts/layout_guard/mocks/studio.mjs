// Isolated Layout Builder data: nothing reaches Supabase or any third party. Writes stay in memory.
// The shared map files the page loads from round.hbnightflyers.com are served from this checkout.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SHARED = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../mc_v3/site');
const TYPES = { '.js': 'application/javascript', '.css': 'text/css' };
export function handler() {
  let state = [], pins = [];
  return async function (url, req) {
    const u = new URL(url), m = req.method();
    if (u.hostname === 'round.hbnightflyers.com') {
      const f = path.join(SHARED, path.basename(u.pathname)), t = TYPES[path.extname(f)];
      if (t && fs.existsSync(f)) return { type: t, body: fs.readFileSync(f) };
    }
    if (!(u.hostname.endsWith('supabase.co') || u.pathname.startsWith('/_sb/'))) return null;
    if (m === 'OPTIONS') return { status: 204, body: '' };
    const isState = u.pathname.includes('hbnf_studio_state');
    if (m === 'GET') return { json: isState ? state : pins };
    if (m === 'POST' && isState) { const b = req.postDataJSON(); state = [b]; }
    return { json: [] };
  };
}
