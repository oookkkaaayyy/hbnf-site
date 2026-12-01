// HBNF public site mocks: league_state is served from a recorded fixture (public league data) so runs are deterministic;
// CDN scripts and Google Fonts pass through to the real network (real Cabin metrics matter); every write is swallowed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
let FIX = null;
const fixture = () => (FIX ||= JSON.parse(fs.readFileSync(path.join(here, '../fixtures/league_state.json'), 'utf8')));
export function handler(scn) {
  return async function (url, req) {
    const u = new URL(url);
    if (/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname) || u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'cdnjs.cloudflare.com' || u.hostname === 'unpkg.com') return { passthrough: true };
    if (u.pathname === '/json/palx') return { json: { p: {}, m: 0 } }; // cart-only endpoint
    if ((u.hostname.endsWith('supabase.co') || u.pathname.startsWith('/_sb/'))) {
      if (req.method() !== 'GET') return { json: {} };
      if (u.pathname.includes('league_state')) return scn === 'empty' ? { json: [{ id: 1, state_json: { glow: { weeks: {} }, skins: {}, bagTags: [] }, updated_at: new Date().toISOString() }] } : { json: fixture() };
      if (u.pathname.includes('player_avatars')) return { json: [] };
      return { json: [] };
    }
    return null;
  };
}
