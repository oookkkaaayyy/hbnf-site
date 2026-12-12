// hbnf-positions: active target position sync from public UDisc course page
const COURSE = "https://udisc.com/courses/huntington-beach-central-park-A9Fe";
const TOL = 9;
function ft(a, b) {
  const R = 6371000, p1 = a[0] * Math.PI / 180, p2 = b[0] * Math.PI / 180, dl = (b[1] - a[1]) * Math.PI / 180, dp = p2 - p1;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)) * 3.28084;
}
function decode(html) {
  const arr = [];
  const re = /streamController\.enqueue\((".*?")\);/gs;
  let m;
  while ((m = re.exec(html))) { try { arr.push(...JSON.parse(JSON.parse(m[1]))); } catch (_) { /* skip */ } }
  const memo = new Map();
  const R = (i, d = 0) => {
    if (typeof i !== "number" || i < 0) return null;
    if (memo.has(i)) return memo.get(i);
    const v = arr[i];
    if (d > 40) return null;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const o = {}; memo.set(i, o);
      for (const [k, x] of Object.entries(v)) { const kk = k.startsWith("_") ? arr[parseInt(k.slice(1))] : k; o[String(kk)] = typeof x === "number" ? R(x, d + 1) : x; }
      return o;
    }
    if (Array.isArray(v)) {
      if (v.length === 2 && v[0] === "D") return v[1];
      const o = []; memo.set(i, o);
      for (const x of v) o.push(typeof x === "number" ? R(x, d + 1) : x);
      return o;
    }
    return v;
  };
  return { arr, R };
}
const SEED="https://localrootsdg.com/hbnf-holes/studio/positions.json";
async function run(env){
  let raw=await env.KV.get("positions");let pos=raw?JSON.parse(raw):null;
  if(!pos){pos=await (await fetch(SEED)).json();await env.KV.put("positions",JSON.stringify(pos))}
  const html=await (await fetch(COURSE,{headers:{"user-agent":"Mozilla/5.0 hbnf-positions"}})).text();
  const {arr,R}=decode(html);const lay={};
  for(let j=0;j<arr.length;j++){const w=arr[j];if(w&&typeof w==="object"&&!Array.isArray(w)){const ks=Object.keys(w).map(k=>k.startsWith("_")?arr[parseInt(k.slice(1))]:k);if(ks.includes("layoutId")&&ks.includes("holes")){const o=R(j);if(o&&o.name)lay[o.name]=o}}}
  const main=lay["Main"],short=lay["Short Tees"];
  let log=JSON.parse((await env.KV.get("log"))||"[]");const today=new Date().toISOString().slice(0,10),now=new Date().toISOString();
  if(!main||!main.holes||main.holes.length<18){log.push({at:now,kind:"fetch_failed"});await env.KV.put("log",JSON.stringify(log.slice(-200)));return {error:"layout"}}
  const changes=[],un=[];
  for(const h of pos.holes){const i=h.n-1;const tm=h.tees.find(t=>t.label==="Main"),ts=h.tees.find(t=>t.label==="Short");
    const Um=main.holes[i]&&main.holes[i].holeDistance&&main.holes[i].holeDistance.feet,Us=short&&short.holes[i]&&short.holes[i].holeDistance&&short.holes[i].holeDistance.feet;
    const c=h.targets.map(t=>{const em=tm&&Um?Math.abs(ft([tm.lat,tm.lon],[t.lat,t.lon])-Um):0,es=ts&&Us?Math.abs(ft([ts.lat,ts.lon],[t.lat,t.lon])-Us):0;return{id:t.id,letter:t.letter,e:Math.max(em,es)}}).sort((a,b)=>a.e-b.e);
    const b=c[0];if(!b||b.e>TOL){un.push({hole:h.n,main_ft:Um,short_ft:Us});continue}
    if(c[1]&&c[1].e<=TOL&&c[1].e-b.e<1.5){un.push({hole:h.n,main_ft:Um,ambiguous:true});continue}
    const cur=pos.active[String(h.n)];
    if(cur!==b.id){changes.push({at:now,kind:"active_changed",hole:h.n,from:cur,to:b.id,letter:b.letter});pos.active[String(h.n)]=b.id;h.targets.forEach(t=>{t.active=t.id===b.id});(pos.history[String(h.n)]=pos.history[String(h.n)]||[]).push({from:today,id:b.id,letter:b.letter})}}
  if(changes.length){pos.read_at=today;pos.updated=now;await env.KV.put("positions",JSON.stringify(pos));log=log.concat(changes)}
  const prev=JSON.parse((await env.KV.get("unmatched"))||"[]");
  if(JSON.stringify(prev)!==JSON.stringify(un)){await env.KV.put("unmatched",JSON.stringify(un));if(un.length)log.push({at:now,kind:"unmatched",detail:un})}
  if(changes.length||log.length)await env.KV.put("log",JSON.stringify(log.slice(-200)));
  await env.KV.put("checked",now);return{changes,unmatched:un}}
const CORS={"access-control-allow-origin":"*","content-type":"application/json","cache-control":"public, max-age=60"};
export default{
  async scheduled(e,env,ctx){ctx.waitUntil(run(env))},
  async fetch(req,env){const u=new URL(req.url);
    if(u.pathname==="/run"&&req.method==="POST")return new Response(JSON.stringify(await run(env)),{headers:CORS});
    if(u.pathname==="/log")return new Response((await env.KV.get("log"))||"[]",{headers:CORS});
    let raw=await env.KV.get("positions");if(!raw){await run(env);raw=await env.KV.get("positions")}
    const p=JSON.parse(raw);p.checked=await env.KV.get("checked");p.unmatched=JSON.parse((await env.KV.get("unmatched"))||"[]");
    return new Response(JSON.stringify(p),{headers:CORS})}
};
