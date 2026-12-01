// Pass-through mock for runs against real (public, read-only) sites: GETs go to the network. Supabase RPCs that only READ pass through
// (this app reads via POST /rpc/<fn>); every other write is swallowed with an empty reply.
const WRITE = /submit|save|admin|write|start|end_|_end|apply|register|set_|notify|push|upsert|insert|delete|update|claim|buy|merge|link/i;
export function handler() {
  return async function (url, req) {
    const m = req.method();
    if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return { passthrough: true };
    const u = new URL(url);
    if ((u.hostname.endsWith('supabase.co') || u.pathname.startsWith('/_sb/')) && u.pathname.includes('/rpc/') && !WRITE.test(u.pathname.split('/').pop())) return { passthrough: true };
    return { json: {} };
  };
}
