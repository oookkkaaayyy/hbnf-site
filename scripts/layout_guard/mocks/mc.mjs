// Mission Control mocks: the cart (192.168.77.10) and the HBNF Supabase RPCs, in populated and empty states.
const MAC = '20500d55e0d0';
const now = () => new Date().toISOString();
export function cartState() {
  return { on: true, bri: 255, AudioReactive: { on: true }, HBNF: { schema: 'foundation-v1', allOff: false,
    uv: { rim: { mode: 'off', level: 230, base: 100, gain: 128, out: 0 }, bar: { mode: 'solid', level: 150, base: 0, gain: 128, out: 0 }, smooth: 64, mode: 'off' },
    candidate: 'hbnf-cart2-matrix-scores-static', transport: 'wled-native-ddp-unicast', scene: 0, vibe: 3, activeVibe: 3, motion: 50, audioResponse: 50,
    matrixBrightness: 200, auxBrightness: 180, palette: { mode: 'profile', profile: 2 }, overlayId: null, kernel: 8 } };
}
const NAMES = ['Carlos -4', 'Quiotee -3', 'Jason -3', 'Andrew -2', 'Dylan -1', 'Matt E', 'Fox +1', 'Kyle +2', 'Ben +2', 'Chris +3', 'Alejandro villa +4', 'Brandon +5'];
const LONG = ['Maximiliano Fernandez-Hernandez -12', 'Alejandro villa Maximiliano -9', 'Bartholomew Wolfeschlegelstein +11', 'Jo -7', 'Carlos Celio-Rodriguez III -5', 'Christopher Bartholomew -4', 'Quiotee -3', 'Jason -3', 'Andrew -2', 'Dylan -1', 'Matt E', 'Fox +1', 'Kyle +2', 'Ben +2', 'Chris +3', 'Brandon +5', 'Mason +6', 'Tony +7'];
export const SCENARIOS = {
  live: { feed: { entries: ['HOLE 7', ...NAMES] }, status: true },
  few: { feed: { entries: ['HOLE 7', ...NAMES.slice(0, 4)] }, status: true },
  long: { feed: { entries: ['HOLE 12', ...LONG] }, status: true, err: true },
  none: { feed: { entries: [] }, status: false },
  nointernet: { internet: false },
  nocart: { cart: false },
};
export const scenarioNames = Object.keys(SCENARIOS);
// state shared per page
export function handler(scn) {
  const S = SCENARIOS[scn] || SCENARIOS.live;
  const st = cartState();
  return async function (url, req) {
    const u = new URL(url);
    if (u.hostname === '192.168.77.10' || u.hostname === '192.168.77.11') {
      if (S.cart === false) return { abort: 'connectionrefused', expectFail: true };
      if (u.pathname === '/json/info') return { json: { ver: '16.0.1', mac: MAC, name: 'wled-55e0d0', freeheap: 42000, leds: { fps: 42 }, uptime: 100 } };
      if (u.pathname === '/json/state') {
        if (req.method() === 'POST') { try { const b = JSON.parse(req.postData() || '{}'); Object.assign(st.HBNF, b.HBNF || {}); } catch (e) {} }
        return { json: st };
      }
      if (u.pathname === '/hbnf/g') return { json: { s: 0, g: 0, n: 1, a: 0, b: 0, me: -1, p1: 0, p2: 0, w: 0, cd: 0 } };
      return { status: 404, body: '{}', expectFail: true };
    }
    if (u.hostname.endsWith('supabase.co')) {
      if (S.internet === false) return { abort: 'internetdisconnected', expectFail: true };
      const fn = u.pathname.split('/').pop();
      if (fn === 'hbnf_oneoff_feed') return { json: S.feed };
      if (fn === 'hbnf_oneoff_status') return { json: S.status ? { id: 'r1', active: true, event_id: 'abc123', min_holes: 6, teams: 8, last_fetch_at: now(), tag_round: true, last_error: S.err ? 'UDisc returned 503 for event abc123' : null, complete: false } : { id: null } };
      if (fn === 'hbnf_matrix_feed_v1') return { json: { active: false } };
      if (fn === 'hbnf_glow_event_public') return { json: { event_id: 'xyz789' } };
      if (fn === 'hbnf_oneoff_tag_apply') return { json: { status: 'preview', changes: [{ name: 'Carlos', from: 12, to: 3 }, { name: 'Alejandro villa Maximiliano', from: 40, to: 7 }, { name: 'Quiotee', from: 3, to: 12 }] } };
      if (fn === 'hbnf_matrix_tags_v1') return { json: { entries: ['TAGS', 'Carlos 1', 'Quiotee 2'] } };
      if (/^arcade_/.test(fn)) return arcade(fn, S);
      if (u.pathname.includes('league_state')) return { json: [{ state_json: { glow: { playerAliases: {} } }, updated_at: now() }] };
      if (u.pathname.includes('player_avatars')) return { json: [] };
      return { json: {} };
    }
    return null; // fall through to generic handling
  };
}
function arcade(fn, S) {
  const lb = ['Carlos', 'Quiotee', 'Maximiliano Fernandez-Hernandez', 'Jason', 'Andrew', 'Dylan'].map((n, i) => ({ player_id: 'p' + i, name: n, display_name: n, game: 'tetris', score: 90000 - i * 7000, best: 90000 - i * 7000, rank: i + 1, plays: 10 + i, wins: i, losses: 3 }));
  if (/leader|board|top|stats|list|players|recent|history/.test(fn)) return { json: lb };
  return { json: { ok: true, players: lb, rows: lb } };
}
