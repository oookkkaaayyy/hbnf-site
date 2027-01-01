
const SB = "https://phcpbvuqibyarpfrftgx.supabase.co";
const POS_URL = "https://raw.githubusercontent.com/oookkkaaayyy/local-roots/main/app/public/hbnf-holes/studio/positions.json";
const UA = { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15", accept: "*/*" };
function decode(text) {
  const a = JSON.parse(text.split("\n")[0]); const memo = {};
  function d(i) { if (i < 0) return null; if (i in memo) return memo[i]; const v = a[i];
    if (v === null || typeof v !== "object") return (memo[i] = v);
    if (Array.isArray(v)) { const o = (memo[i] = []); for (const x of v) o.push(typeof x === "number" ? d(x) : x); return o; }
    const o = (memo[i] = {}); for (const k in v) { const key = a[+k.slice(1)]; const val = v[k]; o[key] = typeof val === "number" ? d(val) : val; } return o; }
  return d(0);
}
function find(o, key, test, dep = 0) { if (dep > 10 || !o || typeof o !== "object") return null;
  if (o[key] && test(o[key])) return o[key]; for (const k in o) { const q = find(o[k], key, test, dep + 1); if (q) return q; } return null; }
function dist(a, b) { const dx = (a[0]-b[0]) * 111320 * Math.cos(a[0]*Math.PI/180), dy = (a[1]-b[1]) * 110540; return Math.sqrt(dx*dx + dy*dy); }
async function seedNames(sbh) {
  const r = await fetch(POS_URL); if (!r.ok) throw new Error("positions " + r.status);
  const p = await r.json(); const rows = [];
  for (const h of p.holes || []) {
    for (const t of h.tees || []) rows.push({ position_id: t.id, kind: "tee", hole_number: h.n, label: t.label || "Tee", lat: t.lat ?? null, lon: t.lon ?? null, source: "positions_json" });
    for (const t of h.targets || []) rows.push({ position_id: t.id, kind: "basket", hole_number: h.n, label: t.letter ? "Basket " + t.letter : "Basket", lat: t.lat ?? null, lon: t.lon ?? null, source: "positions_json" });
  }
  if (rows.length) await fetch(SB + "/rest/v1/hbnf_hole_names?on_conflict=position_id", { method: "POST", headers: { ...sbh, Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify(rows) });
  const all = await (await fetch(SB + "/rest/v1/hbnf_hole_names?select=*", { headers: sbh })).json();
  return all;
}
function nameFor(all, id, lat, lon) {
  const hit = all.find(x => x.position_id === id);
  if (hit) return { ...hit, match: "id" };
  if (lat == null || lon == null) return null;
  let best = null, bd = 15;
  for (const x of all) if (x.lat != null && x.kind && (best == null || true)) { const d = dist([lat, lon], [x.lat, x.lon]); if (d < bd) { bd = d; best = x; } }
  return best ? { ...best, match: "nearby_" + Math.round(bd) + "m" } : null;
}
function holesFrom(root, all) {
  const holes = find(root, "holes", x => Array.isArray(x) && x.length > 0 && x[0] && x[0].teePosition);
  if (!holes) return null;
  const lay = find(root, "layout", x => x && typeof x === "object" && (x.name || x.layoutId));
  const ev = find(root, "event", x => x && typeof x === "object" && x.name);
  let unnamed = []; 
  const out = holes.map((h, i) => {
    const teeId = h.teePosition?.teePositionId ?? null, tgtId = h.targetPosition?.targetPositionId ?? null;
    const tee = nameFor(all, teeId, h.teePosition?.latitude, h.teePosition?.longitude);
    const bsk = nameFor(all, tgtId, h.targetPosition?.latitude, h.targetPosition?.longitude);
    const mapped = !!(tee && bsk);
    if (!mapped) unnamed.push(i + 1);
    return { n: i + 1, par: h.par, distance_m: Math.round((h.distance || 0) * 10) / 10, distance_ft: Math.round((h.distance || 0) * 3.28084),
      hole_id: h.holeId, tee_id: teeId, target_id: tgtId, path_config_id: h.pathConfigurationId ?? null,
      tee_label: tee ? tee.label + " (hole " + tee.hole_number + ")" : null, basket_label: bsk ? bsk.label : null,
      tee: [h.teePosition?.latitude ?? null, h.teePosition?.longitude ?? null], basket: [h.targetPosition?.latitude ?? null, h.targetPosition?.longitude ?? null],
      mapped, name_match: [tee?.match ?? null, bsk?.match ?? null] };
  });
  return { layout: lay && lay.name ? lay.name : (ev ? ev.name : null), holes: out, unnamed };
}
async function fetchEventData(eventId) {
  let r = await fetch("https://udisc.com/events/" + eventId + "/leaderboard.data", { headers: UA });
  if (!r.ok) return { status: r.status, text: null };
  let text = await r.text();
  if (text.indexOf('"redirect"') > -1 && text.length < 400) {
    const m = /"(\/events\/[^"]+\/leaderboard)"/.exec(text);
    if (m) { r = await fetch("https://udisc.com" + m[1] + ".data", { headers: UA }); if (!r.ok) return { status: r.status, text: null }; text = await r.text(); }
  }
  return { status: 200, text };
}
async function sync(env) {
  const key = env.SUPABASE_SECRET_KEY;
  const sbh = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
  const st = await fetch(SB + "/rest/v1/league_state?id=eq.1&select=state_json", { headers: sbh });
  const weeks = (await st.json())?.[0]?.state_json?.glow?.weeks || {};
  const all = await seedNames(sbh);
  const results = {}; const captured = new Date().toISOString();
  for (const [date, wk] of Object.entries(weeks)) {
    const eventId = wk && wk.eventId;
    const played = Array.isArray(wk && wk.players) && wk.players.length > 0;
    if (!eventId || !played) {
      await fetch(SB + "/rest/v1/hbnf_week_layouts?week_date=eq." + date, { method: "DELETE", headers: { ...sbh, Prefer: "return=minimal" } });
      results[date] = "not_played_excluded"; continue;
    }
    try {
      const got = await fetchEventData(eventId);
      if (!got.text) { results[date] = "udisc_http_" + got.status; continue; }
      const out = holesFrom(decode(got.text), all);
      if (!out || out.holes.length !== 18) { results[date] = "no_18_holes"; continue; }
      const par_total = out.holes.reduce((s, h) => s + (h.par || 0), 0);
      const row = { week_date: date, event_id: eventId, layout_name: out.layout, holes: out.holes, hole_count: 18, par_total, captured_at: captured, source: "udisc_event_leaderboard_data", unnamed_holes: out.unnamed };
      const up = await fetch(SB + "/rest/v1/hbnf_week_layouts?on_conflict=week_date", { method: "POST", headers: { ...sbh, Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(row) });
      results[date] = (up.ok ? "saved_par_" + par_total : "save_failed_" + up.status) + (out.unnamed.length ? "_unnamed_holes_" + out.unnamed.join("-") : "");
    } catch (e) { results[date] = "error: " + String(e); }
  }
  return results;
}
export default {
  async fetch(request, env) { return new Response(JSON.stringify(await sync(env), null, 2), { headers: { "Content-Type": "application/json" } }); },
  async scheduled(event, env, ctx) { ctx.waitUntil(sync(env)); },
};