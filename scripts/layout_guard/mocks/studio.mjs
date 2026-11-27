// Isolated Layout Builder data: nothing reaches Supabase or any third party. Writes stay in memory.
export function handler() {
  let state = [], pins = [];
  return async function (url, req) {
    const u = new URL(url), m = req.method();
    if (!u.hostname.endsWith('supabase.co')) return null;
    if (m === 'OPTIONS') return { status: 204, body: '' };
    const isState = u.pathname.includes('hbnf_studio_state');
    if (m === 'GET') return { json: isState ? state : pins };
    if (m === 'POST' && isState) { const b = req.postDataJSON(); state = [b]; }
    return { json: [] };
  };
}
