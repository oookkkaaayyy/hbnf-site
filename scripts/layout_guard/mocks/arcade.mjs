// Phone arcade mocks: the public Supabase RPCs used by hbnf-arcade.
const NAMES = ['Alejandro villa', 'Andrew', 'Bartholomew W', 'Ben', 'Carlos', 'Dylan', 'Fox', 'Jason', 'Maximiliano Fern', 'Quiotee', 'Zak', 'Matt L.', 'Matt S.', 'Harley', 'Kyle', 'Karl'];
export const scenarioNames = ['guest', 'named', 'long'];
export function handler(scn) {
  let named = scn !== 'guest';
  const name = scn === 'long' ? 'Maximiliano Fern' : 'Andrew';
  return async function (url, req) {
    const u = new URL(url);
    if (!(u.hostname.endsWith('supabase.co') || u.pathname.startsWith('/_sb/'))) return null;
    const fn = u.pathname.split('/').pop();
    if (fn === 'arcade_me') return { json: { player: named ? { id: 'p1', name, hbnf_name: name, status: 'matched' } : null } };
    if (fn === 'arcade_profile') return { json: { player: named ? { id: 'p1', name, hbnf_name: name } : null, guest: false, at: 0 } };
    if (fn === 'arcade_set_profile') { named = true; return { json: { ok: true, player: { id: 'p1', name: 'Andrew', hbnf_name: 'Andrew' } } }; }
    if (fn === 'arcade_known_names') return { json: NAMES };
    if (fn === 'arcade_recent_names') return { json: NAMES.slice(0, 10) };
    if (fn === 'arcade_name_in_use') return { json: true };
    if (fn === 'arcade_register') { named = true; return { json: { ok: true, player: { id: 'p1', name: 'Andrew', hbnf_name: 'Andrew' } } }; }
    if (fn === 'arcade_card') return { json: { name, rank: 12, tag: 144, best: -14, arcade: null } };
    if (fn === 'arcade_live_names') return { json: [] };
    if (fn === 'arcade_agg') return { json: { players: [{ id: 'p1', name }], agg: [{ pid: 'p1', game: 'snake', mode: 'solo', best: 31, wins: 0 }] } };
    const ch = { code: 'K7M2QP', game: 'maze', seed: 12345, by: 'Maximiliano Fern', mine: false, exp: Date.now() + 5 * 864e5, open: true, runs: [{ name: 'Maximiliano Fern', score: 12480, done: true, me: false }, { name: 'Bartholomew W', score: 12480, done: true, me: false }] };
    if (fn === 'arcade_ch_list') return { json: { list: [ch, { ...ch, code: 'ABCD23', game: 'racer', to: 'Andrew', toMe: true }], record: [{ name: 'Maximiliano Fern', w: 3, l: 1, t: 1 }], link: null } };
    if (fn === 'arcade_ch_create' || fn === 'arcade_ch_start' || fn === 'arcade_ch_finish') return { json: { ok: true, ch } };
    if (/^arcade_submit/.test(fn)) return { json: { ok: true, best: true, rank: 1, id: 1 } };
    if (u.pathname.includes('league_state')) return { json: [{ state_json: { glow: { playerAliases: {} } } }] };
    return { json: [] };
  };
}
