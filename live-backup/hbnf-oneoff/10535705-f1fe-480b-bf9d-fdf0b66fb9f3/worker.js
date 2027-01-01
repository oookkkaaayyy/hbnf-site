// HBNF one-off round poller. Writes only to hbnf_oneoff_* via secret-protected RPCs.
const clean=v=>String(v??'').trim();
const colIndex=ref=>{const l=String(ref||'').match(/^[A-Z]+/i)?.[0];if(!l)throw Error('bad cell ref');let n=0;for(const c of l.toUpperCase())n=n*26+c.charCodeAt(0)-64;return n-1;};
function zipReader(buffer){
  const bytes=new Uint8Array(buffer),view=new DataView(buffer);let eocd=-1;
  for(let p=Math.max(0,bytes.length-65557);p<=bytes.length-22;p++)if(view.getUint32(p,true)===0x06054b50)eocd=p;
  if(eocd<0)throw Error('not an XLSX archive');
  const count=view.getUint16(eocd+10,true),dir=view.getUint32(eocd+16,true);
  if(count>256)throw Error('archive unsupported');
  let off=dir,total=0;const entries=new Map();
  for(let i=0;i<count;i++){
    if(view.getUint32(off,true)!==0x02014b50)throw Error('bad directory');
    const comp=view.getUint32(off+20,true),unc=view.getUint32(off+24,true),nl=view.getUint16(off+28,true),el=view.getUint16(off+30,true),cl=view.getUint16(off+32,true),method=view.getUint16(off+10,true);
    if(unc>12*1048576)throw Error('oversized entry');total+=unc;if(total>24*1048576)throw Error('too large');
    const name=new TextDecoder().decode(bytes.subarray(off+46,off+46+nl));
    entries.set(name,{method,comp,unc,lo:view.getUint32(off+42,true)});off+=46+nl+el+cl;
  }
  return async name=>{
    const e=entries.get(name);if(!e)throw Error('missing '+name);
    const s=e.lo,ds=s+30+view.getUint16(s+26,true)+view.getUint16(s+28,true);
    const data=bytes.slice(ds,ds+e.comp);
    if(e.method===0)return data;
    return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  };
}
const dec=s=>String(s).replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_,e)=>{
  if(e==='amp')return'&';if(e==='lt')return'<';if(e==='gt')return'>';if(e==='quot')return'"';if(e==='apos')return"'";
  const p=e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):Number(e.slice(1));return String.fromCodePoint(p);});
function parseXml(src){
  if(/<!DOCTYPE|<!ENTITY/i.test(src))throw Error('unsupported xml');
  const root={name:'#',attrs:{},children:[],text:''},st=[root];
  for(const t of src.match(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<[^>]*>|[^<]+/g)||[]){
    if(t.startsWith('<!--')||t.startsWith('<?'))continue;
    if(t.startsWith('<![CDATA[')){st.at(-1).text+=t.slice(9,-3);continue;}
    if(t.startsWith('</')){st.pop();continue;}
    if(t.startsWith('<')){
      const m=t.match(/^<([^\s/>]+)([\s\S]*?)\s*(\/?)>$/);if(!m)throw Error('bad xml');
      const attrs={};for(const a of m[2].matchAll(/([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g))attrs[a[1]]=dec(a[3]??a[4]??'');
      const n={name:m[1].split(':').at(-1),attrs,children:[],text:''};st.at(-1).children.push(n);if(!m[3])st.push(n);continue;
    }
    st.at(-1).text+=dec(t);
  }
  return root.children[0];
}
const kids=(n,name)=>n?.children?.filter(c=>c.name===name)||[];
const txt=n=>n?String(n.text||'')+(n.children||[]).map(txt).join(''):'';
export async function xlsxRows(buffer){
  const read=zipReader(buffer),x=async p=>parseXml(new TextDecoder().decode(await read(p)));
  const wb=await x('xl/workbook.xml'),rels=await x('xl/_rels/workbook.xml.rels');
  const sheet=kids(kids(wb,'sheets')[0],'sheet')[0],rid=sheet?.attrs['r:id'];
  const target=kids(rels,'Relationship').find(r=>r.attrs.Id===rid)?.attrs.Target;
  if(!target)throw Error('no result sheet');
  const doc=await x(target.startsWith('/')?target.slice(1):'xl/'+target.replace(/^\.\//,''));
  let shared=[];try{shared=kids(await x('xl/sharedStrings.xml'),'si').map(si=>txt(si));}catch{}
  return kids(kids(doc,'sheetData')[0],'row').map(r=>{const row=[];
    for(const c of kids(r,'c')){const i=colIndex(c.attrs.r);while(row.length<=i)row.push('');
      const t=c.attrs.t,v=txt(kids(c,'v')[0])||txt(kids(c,'is')[0])||'';
      if(t==='s')row[i]=shared[Number(v)]??'';else if(t==='inlineStr'||t==='str')row[i]=clean(v);
      else{const n=Number(v);row[i]=v===''?'':Number.isFinite(n)?n:clean(v);}}
    return row;});
}
const norm=h=>clean(h).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
export function rowsToTeams(aoa){
  if(!aoa.length)return[];
  const h=aoa[0].map(norm),col=(...k)=>h.findIndex(v=>k.includes(v));
  const nameC=col('name','team','team_name','players'),rankC=col('position','position_raw','rank','place'),
    relC=(()=>{const a=col('event_relative_score');return a>=0?a:col('round_relative_score');})(),
    holeC=Array.from({length:18},(_,i)=>col('hole_'+(i+1)));
  if(nameC<0||holeC.some(i=>i<0))throw Error('unexpected export columns');
  const out=[];
  for(const r of aoa.slice(1)){
    if(!r.some(v=>clean(v)!==''))continue;
    const name=clean(r[nameC]);if(!name)continue;
    const scores=holeC.map(c=>{const v=r[c];if(v===''||v==null)return null;const n=Number(v);return Number.isFinite(n)?n:null;});
    const completed=scores.filter(n=>n!==null).length;
    const rel=relC>=0&&r[relC]!==''&&r[relC]!=null&&Number.isFinite(Number(r[relC]))?Number(r[relC]):null;
    out.push({members:name.split(/\s*&\s*/).map(clean).filter(Boolean),rank:clean(r[rankC]),rel,scores,completed});
  }
  return out;
}
const tb=(h,t)=>[...h.matchAll(new RegExp('<'+t+'\\b[^>]*>([\\s\\S]*?)</'+t+'>','gi'))].map(m=>m[1]);
const hd=s=>String(s||'').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#x27;|&#39;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&#(\d+);/g,(_,c)=>String.fromCodePoint(+c));
const ct=h=>hd(String(h).replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
export function parseScorecard(html){
  for(const t of tb(html,'table')){
    const head=tb(t,'thead')[0],body=tb(t,'tbody')[0];if(!head||!body)continue;
    const holes=tb(head,'th').map(h=>/^(\d{1,2})\s+(\d{1,4})\s+([2-9])$/.exec(ct(h))).filter(Boolean).map(m=>({n:+m[1],par:+m[3]})).slice(0,36);
    if(!holes.length)continue;
    const out=[];
    for(const r of tb(body,'tr').slice(0,100)){
      const c=tb(r,'td');if(c.length<holes.length+3)continue;
      const ident=ct(c[1]),um=/@\s*([a-z0-9._-]+)/i.exec(ident),name=(um?ident.slice(0,um.index):ident).trim();if(!name)continue;
      const scores=c.slice(2,2+holes.length).map(x=>{const s=ct(x);return /^\d{1,2}$/.test(s)?+s:null;});
      let rel=0,done=0;scores.forEach((s,i)=>{if(s!==null){rel+=s-holes[i].par;done++;}});
      out.push({members:[name],handles:[um?um[1]:''],rank:ct(c[0]),rel:done?rel:null,scores,completed:done});
    }
    if(out.length)return out;
  }
  throw Error('UDisc did not expose an importable public scorecard');
}
async function sha(s){return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');}
async function rpc(env,fn,body){
  const r=await fetch(`${env.SB_URL}/rest/v1/rpc/${fn}`,{method:'POST',headers:{apikey:env.SB_KEY,authorization:`Bearer ${env.SB_KEY}`,'content-type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Error(`${fn} ${r.status}`);return r.json();
}
// UDisc scorecard page state (React Router turbo-stream): finished and deleted flags of this card.
export function scorecardState(html,id){
  const out={found:false,finished:false,deleted:false};
  for(const m of html.matchAll(/streamController\.enqueue\(("(?:[^"\\]|\\.)*")\);?<\/script>/g)){
    let s;try{s=JSON.parse(m[1]);}catch{continue;}
    for(const line of String(s).split('\n')){
      let arr;try{arr=JSON.parse(line);}catch{continue;}
      if(!Array.isArray(arr))continue;
      const val=v=>typeof v==='number'&&v>=0&&v<arr.length?arr[v]:undefined;
      for(const o of arr){
        if(!o||typeof o!=='object'||Array.isArray(o))continue;
        const k={};for(const [kk,v] of Object.entries(o)){const n=+kk.slice(1);if(kk[0]==='_'&&Number.isInteger(n)&&n<arr.length&&typeof arr[n]==='string')k[arr[n]]=v;}
        if(!('isFinished' in k)||val(k._id)!==id)continue;
        out.found=true;
        if(val(k.isFinished)===true)out.finished=true;
        if('isDeleted' in k&&val(k.isDeleted)===true)out.deleted=true;
      }
    }
  }
  return out;
}
// Ends the round in the database (finished, deleted or missing in UDisc).
async function finish(env,a,why){await rpc(env,'hbnf_oneoff_finish',{p_secret:env.RPC_SECRET,p_id:a.id,p_reason:why});return{active:false,ended:why};}
export async function tick(env){
  const a=await rpc(env,'hbnf_oneoff_active',{p_secret:env.RPC_SECRET});
  if(!a.active)return{active:false};
  try{
    let teams,st={};
    if(/^scorecard_[a-z0-9]{16,80}$/i.test(String(a.event_id))){const r=await fetch('https://udisc.com/scorecards/'+a.event_id,{headers:{accept:'text/html'}});if(!r.ok){const b=r.status>=500?await r.text().catch(()=>''):'';if(r.status===404||r.status===410||/<title>Page not found/i.test(b))return await finish(env,a,'udisc_missing');throw Error('UDisc HTTP '+r.status);}const h=await r.text();if(h.length>1500000)throw Error('UDisc page too large');st=scorecardState(h,a.event_id);if(st.deleted)return await finish(env,a,'udisc_deleted');teams=parseScorecard(h);}
    else{const r=await fetch(`https://udisc.com/events/${encodeURIComponent(a.event_id)}/leaderboard/export`,{headers:{accept:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,*/*'}});
    if(r.status===404||r.status===410)return await finish(env,a,'udisc_missing');
    if(!r.ok)throw Error('UDisc HTTP '+r.status);
    const buf=await r.arrayBuffer();
    if(buf.byteLength>12*1048576||new Uint8Array(buf,0,2).join()!=='80,75')throw Error('UDisc did not return an XLSX file');
    teams=rowsToTeams(await xlsxRows(buf));}
    const sig=await sha(JSON.stringify(teams));
    if(sig===a.signature)await rpc(env,'hbnf_oneoff_ingest',{p_secret:env.RPC_SECRET,p_id:a.id,p_rows:a.rows,p_signature:sig,p_error:null});
    else await rpc(env,'hbnf_oneoff_ingest',{p_secret:env.RPC_SECRET,p_id:a.id,p_rows:teams,p_signature:sig,p_error:null});
    if(st.finished)return await finish(env,a,'udisc_finished');
    return{ok:true,same:sig===a.signature};
  }catch(e){
    await rpc(env,'hbnf_oneoff_ingest',{p_secret:env.RPC_SECRET,p_id:a.id,p_rows:[],p_signature:null,p_error:String(e.message||e)});
    return{error:String(e.message||e)};
  }
}
// Checks only while a one-off round is active. A database trigger calls /wake when one starts.
async function run(env){
  const flag=await env.STATE.get('active');
  if(!flag && new Date().getUTCMinutes()%30!==0)return; // half-hourly backup if a wake was missed
  const first=await tick(env);
  if(first.active===false){if(flag)await env.STATE.delete('active');return;}
  if(!flag)await env.STATE.put('active','1');
  await new Promise(r=>setTimeout(r,30000));await tick(env);
}
let lastWake=0;
export default{
  async scheduled(_e,env,ctx){ctx.waitUntil(run(env));},
  async fetch(req,env){
    if(req.method==='POST'&&new URL(req.url).pathname==='/wake'){
      if(Date.now()-lastWake<5000)return new Response('ok');
      lastWake=Date.now();
      const r=await tick(env);
      if(r.active!==false)await env.STATE.put('active','1');
      return new Response(r.active===false?'idle':'active');
    }
    if(req.headers.get('x-key')===env.RPC_SECRET){try{return new Response(JSON.stringify(await tick(env)),{status:200});}catch(e){return new Response('ERR '+(e&&e.message),{status:500});}}
    return new Response('hbnf-oneoff',{status:200});
  }
};
