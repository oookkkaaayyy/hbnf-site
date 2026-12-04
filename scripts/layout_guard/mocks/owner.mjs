// Local Roots owner dashboard (/admin) with a fake session and mocked functions. Build first: local-roots/app npm run build.
export const scenarioNames = ['full', 'nocf', 'long'];
const day = (b) => new Date(Date.now() - b * 86400000).toISOString().slice(0, 10);
const user = { id: '00000000-0000-0000-0000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'owner@example.test' };
export const init = `localStorage.setItem('sb-wtymjxscneufjlkkywyg-auth-token',JSON.stringify({access_token:'x.y.z',refresh_token:'r',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,user:${JSON.stringify(user)}}))`;
function payload(scn) {
  const big = scn === 'long';
  const n = big ? 987654 : 12;
  const hosts = ['hbnightflyers.com', 'control.hbnightflyers.com', 'arcade.hbnightflyers.com', 'localrootsdg.com'];
  const g = (dimensions, count) => ({ count, sum: { visits: Math.ceil(count / 2) }, dimensions });
  const long = '/events/very-long-event-slug-that-keeps-going-2026-southern-california-championship';
  const cf = scn === 'nocf' ? null : {
    traffic: {
      days: Array.from({ length: 28 }, (_, i) => hosts.map((h, j) => g({ date: day(i), requestHost: h }, ((i * 7 + j * 3) % 40 + 1) * (big ? 900 : 1)))).flat(),
      pages: ['/', long, '/glow.html', '/events', '/weather', '/admin', '/skins'].map((p, i) => g({ requestHost: hosts[i % 4], requestPath: p }, n - i)),
      refs: ['', 'google.com', 'a-very-long-referrer-domain-name.example.org', 'facebook.com'].map((r, i) => g({ requestHost: hosts[0], refererHost: r }, n - i)),
      devices: ['mobile', 'desktop', 'tablet'].map((d, i) => g({ requestHost: hosts[0], deviceType: d }, n - i)),
    },
    workers: { workers: ['hbnf', 'hbnf-edge', 'hbnf-oneoff', 'hbnf-arcade', 'hbnf-cart-remote', 'hbnf-positions', 'hbnf-udisc-layout'].map((s) => ({ sum: { requests: big ? 91000 : 900, errors: s === 'hbnf-oneoff' ? 386 : 0 }, dimensions: { scriptName: s, date: day(0) } })), functions: [] },
    deploys: { pages: { on: new Date().toISOString(), ok: true }, workers: { hbnf: new Date().toISOString(), 'hbnf-arcade': new Date().toISOString(), 'hbnf-cart-remote': new Date().toISOString() } },
    zones: ['hbnightflyers.com', 'localrootsdg.com', 'dyedandunattached.com'].map((name) => ({ name, requests: n * 100, fivexx: 3 })),
  };
  return {
    built_at: new Date().toISOString(),
    local: { db_bytes: big ? 520e6 : 33e6, storage_bytes: 56e6, mau: 2, cron_failed_24h: 0, cron_runs_24h: 591, lr: { event_submissions: big ? 100 : 0, result_submissions: 0, review_open: big ? 12000 : 142, upcoming: 119, sources_failing: 0, sources_enabled: 22 }, du: { jobs_open: 18, jobs_failed: 0, jobs_30d: 1, stencils_month: 0, stencil_failed_7d: 0, stencil_cost_month: 0, gallery_unpublished: 1 }, gw: { profiles: 5, signups_7d: 1, active_7d: 4, paused: 0, email_failed_7d: 0 }, email: { today: big ? 95 : 0, month: 3 } },
    hbnf: { db_bytes: big ? 400e6 : 86e6, storage_bytes: 3.7e6, mau: 1, last_round: '2026-11-24', rounds_90d: 12, state_updated: new Date().toISOString(), next_event: '2026-12-08', oneoff_active: 0, oneoff_error: null, incidents_open: 0, suggestions_open: 0, cron: ['hbnf-matrix-live-cycle', 'hbnf-glow-autoclose', 'hbnf-ace-parity-check', 'hbnf-consistency-check', 'hbnf-glow-stage-next', 'hbnf-league-daily-backup'].map((job, i) => ({ job, runs: 600, failed: i < 2 ? 104 : 0, last_failed: i < 2 ? new Date().toISOString() : null })), arcade: { plays_7d: n, players: 40, devices_7d: 9, challenges_open: 2 } },
    cloudflare: cf, lr_commit: { on: new Date().toISOString(), sha: 'abc1234' },
    checks: ['HB Night Flyers', 'Arcade', 'Cart', 'Round', 'Local Roots', 'D&U domain', 'Good Work'].map((name, i) => ({ name, url: 'https://x', status: big && i === 6 ? 503 : 200, ms: big ? 7999 : 120, up: !(big && i === 6) })),
    recorded: { date: '2026-12-03', grace_ends: '2026-12-09', items: [{ label: 'Log query', used: 144.5, limit: 100, unit: 'GB' }, { label: 'Log ingest', used: 1.1, limit: 1, unit: 'GB' }, { label: 'Egress', used: 1.53, limit: 5, unit: 'GB' }] },
  };
}
export function handler(scn) {
  return async (url, req) => {
    if (req.method() === 'OPTIONS') return null;
    if (url.includes('/auth/v1/user')) return { json: user };
    if (url.includes('/functions/v1/owner-dashboard')) return { json: payload(scn) };
    if (url.includes('/functions/v1/lr-admin')) return { json: { admin: { display_name: 'Owner', role: 'admin' }, submissions: [], result_submissions: [], reviews: [], sources: [], runs: [], events: [] } };
    return null;
  };
}
