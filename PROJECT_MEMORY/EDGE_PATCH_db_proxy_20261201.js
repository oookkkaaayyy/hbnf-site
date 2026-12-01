/* hbnf-edge additions 2026-12-01 (live source is the Cloudflare worker hbnf-edge; this file is the backup of what was inserted).
   1) /_sb/ cached read proxy  2) HTML rewrite of two home reads to /_sb  3) HBSeason inline module + __hbAvg using it  4) /profile/hbseason.js served from the relay.
   Insert points: functions before "export default"; route line before "const resp = await env.HBNF.fetch(request);"; __hbSbRw wraps the two html returns; chain x=__hbSeasonMod(__hbAvg(__hbMore(__hbBoard(x,await __relay("/board.js")))),await __relay("/stats/hbseason.js")). */
const __SBU="https://phcpbvuqibyarpfrftgx.supabase.co";
const __SBC={"rest/v1/league_state":6,"rest/v1/hbnf_udisc_glow_event_bindings":15,"rest/v1/hbnf_suggestions":20,"rest/v1/player_avatars":60,"rest/v1/rpc/hbnf_league_names":30,"rest/v1/rpc/hbnf_glow_tag_projection_v1":10,"rest/v1/rpc/hbnf_glow_event_public":10,"rest/v1/rpc/arcade_agg":15,"rest/v1/rpc/arcade_live_names":15,"rest/v1/rpc/hbnf_oneoff_status":5,"rest/v1/rpc/hbnf_oneoff_active":5};
const __SBH={"access-control-allow-origin":"*","access-control-allow-headers":"apikey,authorization,content-type,prefer,accept,accept-profile,content-profile,x-client-info","access-control-allow-methods":"GET,POST,PATCH,PUT,DELETE,OPTIONS","access-control-max-age":"86400"};
function __sbOut(body,status,ct,tag,extra){const h=new Headers(__SBH);if(ct)h.set("content-type",ct);h.set("cache-control","no-store");if(tag)h.set("x-hb-cache",tag);if(extra)for(const k in extra)h.set(k,extra[k]);return new Response(body,{status:status,headers:h})}
async function __hbSb(request,ctx){
 const u=new URL(request.url);const sub=u.pathname.slice(5);
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:__SBH});
 const ttl=__SBC[sub];
 const auth=(request.headers.get("authorization")||"").replace(/^Bearer /,"");
 const anon=!!auth&&auth===(request.headers.get("apikey")||"");
 const cacheable=!!ttl&&anon&&(request.method==="GET"||request.method==="POST");
 const body=(request.method==="GET"||request.method==="HEAD")?undefined:await request.text();
 const up=__SBU+"/"+sub+u.search;
 const hdr=new Headers();["apikey","authorization","content-type","prefer","accept","accept-profile","content-profile","range"].forEach(k=>{const v=request.headers.get(k);if(v)hdr.set(k,v)});
 if(!cacheable){
  try{const r=await fetch(up,{method:request.method,headers:hdr,body:body});const ex={};const cr=r.headers.get("content-range");if(cr)ex["content-range"]=cr;return __sbOut(r.body,r.status,r.headers.get("content-type"),"bypass",ex)}
  catch(e){return __sbOut('{"message":"db unavailable"}',503,"application/json","error")}
 }
 const hb=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(request.method+up+(body||"")));
 const key=new Request("https://hbnightflyers.com/_sbk/"+Array.from(new Uint8Array(hb)).map(function(c){return c.toString(16).padStart(2,"0")}).join(""));
 const cache=caches.default;const hit=await cache.match(key);const now=Date.now();
 let hitText=null,hitCt=null;
 if(hit){hitCt=hit.headers.get("content-type");hitText=await hit.text();const at=+hit.headers.get("x-hb-at");if(now-at<ttl*1000)return __sbOut(hitText,200,hitCt,"hit")}
 try{
  const ac=new AbortController();const to=setTimeout(function(){ac.abort()},4500);
  const r=await fetch(up,{method:request.method,headers:hdr,body:body,signal:ac.signal});
  const txt=await r.text();clearTimeout(to);
  if(r.ok){const ct=r.headers.get("content-type")||"application/json";ctx.waitUntil(cache.put(key,new Response(txt,{status:200,headers:{"content-type":ct,"x-hb-at":String(now),"cache-control":"public, max-age=86400"}})));return __sbOut(txt,200,ct,"miss")}
  if(hitText!==null)return __sbOut(hitText,200,hitCt,"stale");
  return __sbOut(txt,r.status,r.headers.get("content-type"),"error");
 }catch(e){
  if(hitText!==null)return __sbOut(hitText,200,hitCt,"stale");
  return __sbOut('{"message":"db unavailable"}',503,"application/json","error");
 }
}
function __hbSbRw(s){return s.split("https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/hbnf_league_names").join("/_sb/rest/v1/rpc/hbnf_league_names").split("https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/hbnf_glow_tag_projection_v1").join("/_sb/rest/v1/rpc/hbnf_glow_tag_projection_v1")}
function __hbSeasonMod(x,src){if(!src||src.indexOf("HBSeason")<0||x.indexOf("</head>")<0)return x;return x.replace("</head>",function(){return "<script>"+src+"</script></head>"})}
/* __hbAvg season block now: var season;if(window.HBSeason){season=HBSeason.season(HBSeason.rounds(g,{canon:canon}))}else{...old average computation...} */
/* /profile/hbseason.js: added to the relay whitelist next to /profile/hbmore.js, content check "HBSeason". */
