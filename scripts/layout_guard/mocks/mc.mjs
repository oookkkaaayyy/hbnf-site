// Mission Control mocks: the cart (192.168.77.10) and the HBNF Supabase RPCs, in populated and empty states.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const MAC = '20500d55e0d0';
const UDISC = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../fixtures/udisc_layout.json'), 'utf8');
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
  rounddone: { feed: { entries: [] }, status: false, done: true },
};
SCENARIOS.named = { ...SCENARIOS.live, me: true }; // a recognized device: name line in the header
export const scenarioNames = Object.keys(SCENARIOS);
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
    if (u.hostname === '192.168.77.30') { // GameBridge box (mc_v3/gamebridge): two controllers connected unless the cart is off
      if (S.cart === false) return { abort: 'connectionrefused', expectFail: true };
      if (u.pathname === '/s' || u.pathname === '/swap') return { json: { v: 'gb1', c: [1, 1], bat: [200, 180], ids: [770301, 770302], cart: 1, rssi: -52, sent: 0, fail: 0, drop: 0 } };
      return { status: 404, body: '', expectFail: true };
    }
    if (u.hostname === 'hbnf-udisc-layout.azworker.workers.dev') {
      if (u.searchParams.get('board')) return { json: { rows: [{ name: 'Andrew', rk: 1, sc: -1, thru: 18 }, { name: 'Maximiliano Fernandez-Hernandez', rk: 2, tie: true, sc: 0, thru: 18 }], done: !!S.done, min: S.done ? 18 : 9, event: 'Test round' } };
      return { type: 'application/json', body: UDISC };
    }
    if ((u.hostname.endsWith('supabase.co') || u.pathname.startsWith('/_sb/'))) {
      if (S.internet === false) return { abort: 'internetdisconnected', expectFail: true };
      const fn = u.pathname.split('/').pop();
      if (fn === 'hbnf_oneoff_feed') return { json: S.feed || SCENARIOS.live.feed };
      if (fn === 'hbnf_oneoff_status') return { json: S.status ? { id: 'r1', active: true, event_id: 'abc123', min_holes: 6, teams: 8, last_fetch_at: now(), tag_round: true, last_error: S.err ? 'UDisc returned 503 for event abc123' : null, complete: false } : { id: null } };
      if (fn === 'hbnf_matrix_feed_v1') return { json: { active: false } };
      if (fn === 'hbnf_glow_event_public') return { json: { event_id: 'xyz789' } };
      if (fn === 'hbnf_oneoff_tag_apply') return { json: { status: 'preview', changes: [{ name: 'Carlos', from: 12, to: 3 }, { name: 'Alejandro villa Maximiliano', from: 40, to: 7 }, { name: 'Quiotee', from: 3, to: 12 }] } };
      if (fn === 'hbnf_matrix_tags_v1') return { json: { entries: ['TAGS', 'Carlos 1', 'Quiotee 2'] } };
      if (fn === 'arcade_card') return { json: { name: 'Maximiliano Fern', rank: 12, tag: 144, best: -14 } };
      if (fn === 'arcade_profile' && S.me) return { json: { player: { id: 'p1', name: 'Maximiliano Fern', hbnf_name: 'Maximiliano Fern' }, guest: false, at: 0 } };
      if (fn === 'arcade_me' && S.me) return { json: { player: { name: 'Maximiliano Fern', hbnf_name: 'Maximiliano Fern' } } };
      if (/^arcade_/.test(fn)) return arcade(fn, req);
      if (u.pathname.includes('league_state')) return { json: [{ state_json: { glow: { playerAliases: {} } }, updated_at: now() }] };
      if (u.pathname.includes('player_avatars')) return { json: [] };
      return { json: {} };
    }
    return null;
  };
}
function arcade(fn, req) {
  if (fn === 'arcade_me') return { json: { player: null } };
  if (fn === 'arcade_profile') return { json: { player: null, guest: false, at: 0 } };
  if (fn === 'arcade_register') { let n = 'Player'; try { n = JSON.parse(req.postData() || '{}').p_name || n; } catch (e) {} return { json: { player: { id: 'p1', name: n, hbnf_name: n } } }; }
  if (fn === 'arcade_agg') return { json: {} };
  if (fn === 'arcade_admin_list') return { json: { names: ['Andrew', 'Carlos', 'Maximiliano', 'Quiotee', 'Jason'], players: [
    { id: 'a1', name: 'Andy', hbnf_name: 'Andrew', status: 'pending', plays: 14, devices: 2, last: '2026-11-21T20:00:00Z' },
    { id: 'a2', name: 'Maximiliano Fern', hbnf_name: null, status: 'pending', plays: 3, devices: 1, last: '2026-11-22T20:00:00Z' },
    { id: 'a3', name: 'Quiotee', hbnf_name: 'Quiotee', status: 'matched', plays: 41, devices: 1, last: '2026-11-22T20:00:00Z' },
    { id: 'a4', name: 'Sam', hbnf_name: 'Sam', status: 'new', plays: 1, devices: 1, last: null }] } };
  return { json: { ok: true } };
}
