#!/usr/bin/env node
// Task-scoped startup context for every AI client. Deterministic, no AI; only show/check touch the network (one git fetch).
// The packs are derived views of the authoritative PROJECT_MEMORY files; the sources stay the authority.
//   node scripts/ctx.mjs show <lane> [--offline] print the pack (shell clients read this at boot). Checks freshness against
//                                               origin/main first and builds from origin/main when this checkout is behind.
//   node scripts/ctx.mjs check                  freshness only: exit 0 current, 1 behind origin/main, 3 not verifiable
//   node scripts/ctx.mjs build [--out DIR]      write every pack to DIR (default PROJECT_MEMORY/context/packs)
//   node scripts/ctx.mjs find "<terms>" [--max N]  compact search across all of PROJECT_MEMORY, archives included
//   node scripts/ctx.mjs next                   every project's open work on one page (also published as NEXT.md)
//   node scripts/ctx.mjs verify                 every lane pack contains its critical requirements; continue/ records are within limits
//   node scripts/ctx.mjs measure [--json]       startup characters: previous tiered boot vs this pack
// Lanes and section choices live in PROJECT_MEMORY/context/lanes.json.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const ROOT=fileURLToPath(new URL('..',import.meta.url));
const PM=join(ROOT,'PROJECT_MEMORY');
let REF=null; // null: working tree; otherwise a git ref to read PROJECT_MEMORY from (freshness fallback)
const CONTINUE_CAP=3000;
const git=(args,o={})=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','pipe'],...o});
const read=p=>(REF?git(['show',REF+':PROJECT_MEMORY/'+p]):readFileSync(join(PM,p),'utf8')).replace(/\r\n/g,'\n');
const has=p=>{if(!REF)return existsSync(join(PM,p));try{git(['cat-file','-e',REF+':PROJECT_MEMORY/'+p]);return true}catch{return false}};
let CFG=JSON.parse(read('context/lanes.json'));
// Authority commit: the newest commit that touched PROJECT_MEMORY. Connector clients compare it with GitHub (START_HERE BOOT step 1).
const authority=(ref='HEAD')=>{try{return git(['log','-1','--format=%H',ref,'--','PROJECT_MEMORY']).trim()}catch{return ''}};
const dirty=()=>{if(REF)return false;try{return git(['status','--porcelain','--','PROJECT_MEMORY']).trim()!==''}catch{return false}};

// Split markdown into sections at headings of the given level ("## ").
function sections(text,level=2){
  const mark='#'.repeat(level)+' ';const out=[];let cur=null;
  for(const line of text.split('\n')){
    if(line.startsWith(mark)){cur={head:line.slice(mark.length).trim(),lines:[line]};out.push(cur)}
    else if(cur)cur.lines.push(line);
  }
  return out.map(s=>({head:s.head,text:s.lines.join('\n').trim()}));
}
function pick(text,prefixes){
  const all=sections(text);const got=[];
  for(const p of prefixes){
    const spec=typeof p==='string'?{s:p}:p;
    const sec=all.find(x=>x.head.startsWith(spec.s));if(!sec)throw Error('Section not found: '+spec.s);
    const drop=spec.drop||[];
    got.push(drop.length?sec.text.split('\n').filter(l=>!(l.startsWith('- ')&&drop.some(d=>l.includes(d)))).join('\n'):sec.text);
  }
  return got.join('\n\n');
}
// Long bullets are cut at max characters with a line reference into the source file, so the full text stays one lookup away.
function clip(text,file,max){
  const src=read(file).split('\n');
  return text.split('\n').map(l=>{
    if(!l.startsWith('- ')||l.length<=max)return l;
    const i=src.indexOf(l);return l.slice(0,max).trimEnd()+' [... '+file+' L'+(i+1)+']';
  }).join('\n');
}
const bootBlock=()=>{const t=read('START_HERE.md');const i=t.indexOf('<!-- END BOOT');if(i<0)throw Error('START_HERE.md has no END BOOT marker');return t.slice(t.indexOf('## BOOT'),i).trim()};
const kwRe=kws=>new RegExp(kws.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).map(k=>/^[A-Z&]{2,4}$/.test(k)?'\\b'+k+'\\b':k).join('|'),'i');

// LEDGER: section 0 plus the lane's own sections. Other lanes' lines stay out (use find).
function ledgerFor(lane){
  const all=sections(read('LEDGER.md'));
  return [...CFG.common.ledger,...lane.ledger].map(p=>{const s=all.find(x=>x.head.startsWith(p));if(!s)throw Error('LEDGER section not found: '+p);return s.text}).join('\n\n');
}

// DECISIONS: entries start with a date (optionally after "#", "##", "###" or "- "). Newest are appended last.
function decisionEntries(){
  const lines=read('DECISIONS.md').split('\n');const out=[];let cur=null;
  const start=/^(#{1,3} |- )?\d{4}-\d{2}-\d{2}/;
  lines.forEach((l,i)=>{if(start.test(l)){cur={line:i+1,text:l};out.push(cur)}else if(cur&&l.trim())cur.text+='\n'+l});
  return out;
}
function decisionsFor(lane,max){
  const re=kwRe(lane.keywords),n=CFG.common.decisions_per_lane;
  const hits=decisionEntries().filter(e=>re.test(e.text)).slice(-n);
  return hits.map(e=>{const flat=e.text.replace(/^#{1,3} |^- /,'').replace(/\n+/g,' ').replace(/\s+/g,' ').trim();
    return '- L'+e.line+': '+(flat.length>max?flat.slice(0,max).trimEnd()+' [...]':flat)}).join('\n');
}

// A pack over budget clips itself: long LEDGER and DECISIONS lines get shorter first, each keeping its line reference.
// Owner rules, permissions, BOOT and continue/ are never clipped here, so no session spends turns trimming by hand (2026-12-21).
const FIT=[[1,1],[.85,.85],[.7,.7],[.55,.55],[.45,.45]];
export function pack(name){
  let out='';
  for(const [l,d] of FIT){out=packAt(name,Math.round(CFG.common.ledger_chars*l),Math.round(CFG.common.decision_chars*d));if(out.length<=CFG.common.max_pack_chars)break}
  return out;
}
function packAt(name,ledgerChars,decisionChars){
  const lane=CFG.lanes[name];if(!lane)throw Error('Unknown lane '+name+'. Lanes: '+Object.keys(CFG.lanes).join(', '));
  const owner=read('OWNER_RULES.md'),perm=read('PERMISSIONS.md');
  const cont=has('continue/'+name+'.md')?read('continue/'+name+'.md').trim():'(no continuation record yet)';
  const body=[
    '# Context pack: '+name+' ('+lane.title+')',
    'Built by `node scripts/ctx.mjs` from authority commit '+((authority(REF||'HEAD').slice(0,12))||'unknown')+(dirty()?' plus uncommitted local edits':'')+'; the source files win.',
        bootBlock(),
    '## Owner rules (OWNER_RULES.md, sections for this lane)\n'+clip(pick(owner,[...CFG.common.owner_rules,...lane.owner_rules]),'OWNER_RULES.md',CFG.common.owner_rule_chars).replace(/^## /gm,'### '),
    '## Permissions (PERMISSIONS.md)\n'+pick(perm,CFG.common.permissions).replace(/^## /gm,'### '),
    '## Current state (LEDGER.md)\n'+clip(ledgerFor(lane),'LEDGER.md',ledgerChars).replace(/^## /gm,'### ').replace(/^### (?!\d\.)/gm,'#### '),
    '## Continuation (continue/'+name+'.md)\n'+cont.replace(/^# .*\n?/,'').replace(/^## /gm,'### '),
    '## Newest decisions for this lane (DECISIONS.md line refs; read a clipped entry in full before relying on it)\n'+(decisionsFor(lane,decisionChars)||'(none matched)')
  ];
  return body.join('\n\n')+'\n';
}

// NEXT.md: one page with every project's open work, generated from continue/*.md so it can never drift from the records.
function next(){
  const rows=readdirSync(join(PM,'continue')).filter(f=>f.endsWith('.md')).map(f=>{
    const t=read('continue/'+f),part=h=>{const m=t.match(new RegExp('^## '+h+'[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))','m'));return m?m[1].replace(/\s+/g,' ').trim():''};
    const cut=(x,n)=>x.length>n?x.slice(0,n).trimEnd()+' [...]':x;
    return {f,date:(t.match(/Updated:?\s*(\d{4}-\d{2}-\d{2})/)||[])[1]||'undated',next:cut(part('Next step'),420),open:cut(part('Open'),260)}}).filter(r=>r.next||r.open);
  rows.sort((a,b)=>(b.date==='undated'?'':b.date).localeCompare(a.date==='undated'?'':a.date));
  return '# Open work, every project (generated on each merge from PROJECT_MEMORY/continue/; do not edit)\n\nNewest record first. Read the named record before starting an item.\n\n'+rows.map(r=>'## '+r.f.replace('.md','')+' ('+r.date+')\n'+(r.next?'Next: '+r.next+'\n':'')+(r.open?'Open: '+r.open+'\n':'')).join('\n');
}

function verify(){
  const errs=[];
  for(const name of Object.keys(CFG.lanes)){
    const raw=pack(name),p=raw.toLowerCase();
    if(raw.length>CFG.common.max_pack_chars)errs.push(name+': pack is '+raw.length+' chars (budget '+CFG.common.max_pack_chars+') even after automatic clipping; move old LEDGER lines for this lane to an archive');
    for(const req of [...CFG.common.required,...CFG.lanes[name].required])if(!p.includes(req.toLowerCase()))errs.push(name+': missing required text "'+req+'"');
    const c=join(PM,'continue',name+'.md');
    if(!existsSync(c))errs.push(name+': continue/'+name+'.md missing');
    else{const t=read('continue/'+name+'.md');if(t.length>CONTINUE_CAP)errs.push('continue/'+name+'.md is '+t.length+' chars (cap '+CONTINUE_CAP+')');
      for(const h of ['## State','## Artifacts','## Open','## Constraints','## Next step'])if(!t.includes(h))errs.push('continue/'+name+'.md lacks "'+h+'"')}
  }
  return errs;
}

// Previous protocol (2026-12-05 tiered boot): START_HERE, OWNER_RULES, PERMISSIONS, handoffs/NEXT_SESSION, LEDGER section 0 + lane, DECISIONS newest 40.
function before(name,ref){
  const g=p=>{try{return execFileSync('git',['show',ref+':PROJECT_MEMORY/'+p],{cwd:ROOT,encoding:'utf8',maxBuffer:1<<26})}catch{return ''}};
  const lane=CFG.lanes[name];const led=sections(g('LEDGER.md'));
  const ledger=[...CFG.common.ledger,...lane.ledger].map(p=>(led.find(s=>s.head.startsWith(p))||{text:''}).text).join('\n');
  const dl=g('DECISIONS.md').split('\n');const starts=[];dl.forEach((l,i)=>{if(/^(#{1,3} |- )?\d{4}-\d{2}-\d{2}/.test(l))starts.push(i)});
  const dec=dl.slice(starts[Math.max(0,starts.length-40)]).join('\n');
  const files={'START_HERE.md':g('START_HERE.md'),'OWNER_RULES.md':g('OWNER_RULES.md'),'PERMISSIONS.md':g('PERMISSIONS.md'),'handoffs/NEXT_SESSION.md':g('handoffs/NEXT_SESSION.md'),'LEDGER (section 0 + lane)':ledger,'DECISIONS (newest 40)':dec};
  return {files:Object.fromEntries(Object.entries(files).map(([k,v])=>[k,v.length])),total:Object.values(files).reduce((a,v)=>a+v.length,0)};
}

function find(terms,max=40){
  const words=terms.toLowerCase().split(/\s+/).filter(Boolean);const out=[];
  const walk=d=>{for(const e of readdirSync(d)){const f=join(d,e);const st=statSync(f);
    if(st.isDirectory()){if(!['packs','anim_previews','node_modules'].includes(e))walk(f)}
    else if(/\.(md|txt|json|sql|sh|csv)$/.test(e)&&st.size<2e6){
      readFileSync(f,'utf8').split('\n').forEach((l,i)=>{const L=l.toLowerCase();if(words.every(w=>L.includes(w)))out.push({f:relative(PM,f),i:i+1,l,t:st.mtimeMs})})}}};
  walk(PM);
  // current files before archives, then file order
  out.sort((a,b)=>(/ARCHIVE|archive|HISTORY|sessions\//.test(a.f)-/ARCHIVE|archive|HISTORY|sessions\//.test(b.f))||0);
  const shown=out.slice(0,max).map(h=>h.f+':'+h.i+': '+h.l.trim().slice(0,200));
  return shown.join('\n')+(out.length>max?'\n... '+(out.length-max)+' more hits; narrow the terms or pass --max':'')+(out.length?'':'(no hits)');
}

// Freshness for shell clients: one fetch, then build from origin/main when this checkout lacks its newest PROJECT_MEMORY commit.
function freshness(){
  const nv='Freshness: NOT VERIFIED (';const tail='). Before relying on this pack, compare its authority commit with the newest PROJECT_MEMORY commit on main (START_HERE BOOT step 1).';
  if(process.argv.includes('--offline')||process.env.CTX_OFFLINE==='1')return {code:3,line:nv+'offline flag'+tail};
  try{git(['fetch','-q','origin','main'],{timeout:20000})}catch{return {code:3,line:nv+'could not fetch origin/main'+tail}}
  const remote=authority('origin/main');if(!remote)return {code:3,line:nv+'origin/main has no PROJECT_MEMORY history here'+tail};
  try{git(['merge-base','--is-ancestor',remote,'HEAD']);return {code:0,line:'Freshness: current (this checkout includes '+remote.slice(0,12)+', the newest PROJECT_MEMORY commit on origin/main).'}}
  catch{return {code:1,ref:'origin/main',line:'Freshness: this checkout is behind origin/main for PROJECT_MEMORY, so this pack was built from origin/main ('+remote.slice(0,12)+'). Pull or rebase before editing PROJECT_MEMORY.'}}
}
const [cmd,arg,...rest]=process.argv.slice(2);
const flag=(n,d)=>{const i=rest.indexOf(n);return i>=0?rest[i+1]:d};
if(cmd==='show'){const f=freshness();if(f.ref){REF=f.ref;CFG=JSON.parse(read('context/lanes.json'))}
  const out=pack(arg).split('\n');out.splice(2,0,f.line);process.stdout.write(out.join('\n'))}
else if(cmd==='check'){const f=freshness();console.log(f.line);process.exit(f.code)}
else if(cmd==='build'){const out=(arg==='--out'?rest[0]:null)||join(PM,'context','packs');mkdirSync(out,{recursive:true});
  for(const n of Object.keys(CFG.lanes))writeFileSync(join(out,n+'.md'),pack(n));writeFileSync(join(out,'NEXT.md'),next());console.log('Built '+Object.keys(CFG.lanes).length+' packs in '+out)}
else if(cmd==='next')process.stdout.write(next());
else if(cmd==='find'){if(!arg){console.error('Usage: ctx.mjs find "<terms>" [--max N]');process.exit(2)}console.log(find(arg,+flag('--max',40)))}
else if(cmd==='verify'){const e=verify();if(e.length){console.log(e.map(x=>'- '+x).join('\n'));process.exit(1)}console.log('Context packs verified: '+Object.keys(CFG.lanes).length+' lanes, required text present, continuation records within '+CONTINUE_CAP+' chars.')}
else if(cmd==='measure'){const ref=arg&&!arg.startsWith('--')?arg:'origin/main';const rows=Object.keys(CFG.lanes).map(n=>{const b=before(n,ref),a=pack(n).length;return {lane:n,before:b.total,after:a,reduction:+(100*(1-a/b.total)).toFixed(1),before_files:b.files}});
  if(process.argv.includes('--json'))console.log(JSON.stringify(rows,null,1));
  else{console.log('lane  before  after  reduction   (before = 2026-12-05 tiered boot at '+ref+')');for(const r of rows)console.log(r.lane.padEnd(5),String(r.before).padStart(7),String(r.after).padStart(6),(r.reduction+'%').padStart(9))}}
else{console.error('Usage: node scripts/ctx.mjs show|check|build|find|verify|measure ...');process.exit(2)}
