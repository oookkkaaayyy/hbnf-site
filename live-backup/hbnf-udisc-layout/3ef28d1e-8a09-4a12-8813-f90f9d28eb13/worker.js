
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Content-Type":"application/json"};
function decode(text){const a=JSON.parse(text.split("\n")[0]);const memo={};function d(i){if(i<0)return null;if(i in memo)return memo[i];const v=a[i];if(v===null||typeof v!=="object")return(memo[i]=v);if(Array.isArray(v)){const o=(memo[i]=[]);for(const x of v)o.push(typeof x==="number"?d(x):x);return o}const o=(memo[i]={});for(const k in v){const key=a[+k.slice(1)];const val=v[k];o[key]=typeof val==="number"?d(val):val}return o}return d(0)}
function find(o,key,test,dep=0){if(dep>10||!o||typeof o!=="object")return null;if(o[key]&&test(o[key]))return o[key];for(const k in o){const q=find(o[k],key,test,dep+1);if(q)return q}return null}
const r6=x=>Math.round(x*1e6)/1e6;
function compact(root){const holes=find(root,"holes",x=>Array.isArray(x)&&x.length>0&&x[0]&&x[0].teePosition);if(!holes)return null;
const lay=find(root,"layout",x=>x&&typeof x==="object"&&(x.name||x.layoutId));const ev=find(root,"event",x=>x&&typeof x==="object"&&x.name);const course=find(root,"course",x=>x&&typeof x==="object"&&x.name);
return{layout:lay?(lay.name||null):null,event:ev?ev.name:null,course:course?course.name:null,holes:holes.map((h,i)=>({n:i+1,name:h.name,par:h.par,m:Math.round((h.distance||0)*10)/10,ft:Math.round((h.distance||0)*3.28084),tee:[r6(h.teePosition.latitude),r6(h.teePosition.longitude)],basket:[r6(h.targetPosition.latitude),r6(h.targetPosition.longitude)],dog:(h.doglegs||[]).filter(d=>d&&d.latitude!=null).map(d=>[r6(d.latitude),r6(d.longitude)]),hid:h.holeId,tid:h.teePosition.teePositionId,gid:h.targetPosition.targetPositionId,pc:h.pathConfigurationId}))}}
function board(root){const rr=find(root,"roundEntryResults",x=>Array.isArray(x)&&x.length>0&&x[0]&&x[0].eventRegistrantId);if(!rr)return null;
const mx=Math.max(...rr.map(r=>r.roundIndex||0)),a=rr.filter(r=>(r.roundIndex||0)===mx);
const rd=find(root,"rounds",x=>Array.isArray(x)&&x.length>0&&x[0]&&x[0].status);const ev=find(root,"event",x=>x&&typeof x==="object"&&x.name);
const rows=a.map(r=>({rk:r.ranking||0,tie:!!r.rankingIsTie,name:String(r.name||"").trim(),sc:r.relativeEventScore==null?null:r.relativeEventScore,thru:r.thruHoleCount||0,done:!!r.isComplete})).sort((p,q)=>(p.rk||99)-(q.rk||99));
const done=rd?rd.every(x=>x.status==="finished"):rows.every(r=>r.done);
return{event:ev?ev.name:null,done:done,min:rows.length?Math.min(...rows.map(r=>r.thru)):0,rows:rows}}


/* League names come from one resolver: the database function hbnf_league_names. This worker only turns UDisc usernames into HBNF names first (hbusers.js). */
const SB="https://phcpbvuqibyarpfrftgx.supabase.co",SBK="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC";
let USR=null,UT=0;
async function users(){if(USR&&Date.now()-UT<3600000)return USR;try{const t=await(await fetch("https://hbnightflyers.com/profile/hbusers.js")).text(),m=/HBUSERS=(\{[^}]*\})/.exec(t);if(m){const o=JSON.parse(m[1]),u={};for(const n in o){const k=o[n].toLowerCase();if(!u[k]||n.indexOf(" ")<0)u[k]=n.replace(/(^|\s)\w/g,x=>x.toUpperCase()).replace(/^Jb$/,"JB")}USR=u;UT=Date.now()}}catch(e){}return USR||{}}
async function league(out){if(!out||!out.rows||!out.rows.length)return out;try{const u=await users(),names=out.rows.map(r=>String(r.name).split(/\s*(?:&|\/|\+)\s*/).map(x=>u[x.trim().replace(/^@/,"").toLowerCase()]||x).join(" & "));
const r=await fetch(SB+"/rest/v1/rpc/hbnf_league_names",{method:"POST",headers:{apikey:SBK,Authorization:"Bearer "+SBK,"Content-Type":"application/json"},body:JSON.stringify({p_names:names})});if(!r.ok)throw 0;const v=await r.json();out.rows.forEach((row,i)=>{if(v[i])row.name=v[i]})}catch(e){}return out}
const UA={"user-agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15",accept:"*/*"};
async function cached(ck,ttl,ctx,make){const hit=await caches.default.match(ck);if(hit)return new Response(hit.body,{headers:CORS});const body=await make();if(body===null)return null;ctx.waitUntil(caches.default.put(ck,new Response(body,{headers:{"Cache-Control":"max-age="+ttl}})));return new Response(body,{headers:CORS})}
export default{async fetch(req,env,ctx){if(req.method==="OPTIONS")return new Response(null,{headers:CORS});
const q=new URL(req.url).searchParams,ev=q.get("event")||"";if(!/^[A-Za-z0-9_-]{4,90}$/.test(ev))return new Response(JSON.stringify({error:"bad_event"}),{status:400,headers:CORS});
const bd=q.get("board")==="1";let last=0;
const res=await cached(new Request("https://hbnf-udisc-layout.cache/"+(bd?"board3/":"")+ev),bd?15:21600,ctx,async()=>{
const paths=bd?["/events/"+ev+"/leaderboard.data"]:ev.startsWith("scorecard_")?["/scorecards/"+ev+".data"]:["/events/"+ev+"/leaderboard.data","/scorecards/"+ev+".data"];
for(const p of paths){try{const r=await fetch("https://udisc.com"+p,{headers:UA});last=r.status;if(!r.ok)continue;const root=decode(await r.text()),out=bd?await league(board(root)):compact(root);if(out)return JSON.stringify(out)}catch(e){last=-1}}return null});
return res||new Response(JSON.stringify({error:bd?"no_board":"no_layout",status:last}),{status:502,headers:CORS})}};
