#!/usr/bin/env node
// Routine PROJECT_MEMORY upkeep without an AI pass. Deterministic, no network.
//   node scripts/pm.mjs log --lane <lane> --what "..." [--evidence "..."] [--rollback "..."] [--next "..."] [--who Claude]
//     appends one line to PROJECT_MEMORY/SESSION_LOG.md:
//     YYYY-MM-DD HH:MM PT | who | lane | what | evidence: ... | rollback: ... | next: ...
//   node scripts/pm.mjs status
//     prints each continue/<lane>.md "Updated:" line and size, and the LEDGER size, so a session sees stale records at a glance.
import {readFileSync,appendFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const PM=join(new URL('..',import.meta.url).pathname,'PROJECT_MEMORY');
const [cmd,...rest]=process.argv.slice(2);
const opt={};for(let i=0;i<rest.length;i++)if(rest[i].startsWith('--'))opt[rest[i].slice(2)]=rest[++i];
const lanes=Object.keys(JSON.parse(readFileSync(join(PM,'context/lanes.json'),'utf8')).lanes);
const clean=s=>String(s||'').replace(/\s*\n\s*/g,' ').replace(/\|/g,'/').trim();
if(cmd==='log'){
  if(!opt.what||!lanes.includes(opt.lane)){console.error('Usage: node scripts/pm.mjs log --lane <'+lanes.join('|')+'> --what "..." [--evidence ...] [--rollback ...] [--next ...] [--who ...]');process.exit(2)}
  const f=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const g=t=>f.find(p=>p.type===t).value;
  const parts=[g('year')+'-'+g('month')+'-'+g('day')+' '+g('hour')+':'+g('minute')+' PT',clean(opt.who||'Claude'),opt.lane,clean(opt.what)];
  for(const k of ['evidence','rollback','next'])if(opt[k])parts.push(k+': '+clean(opt[k]));
  const p=join(PM,'SESSION_LOG.md');const cur=readFileSync(p,'utf8');
  appendFileSync(p,(cur.endsWith('\n')?'':'\n')+parts.join(' | ')+'\n');
  console.log('SESSION_LOG +1 line');
}else if(cmd==='status'){
  for(const l of lanes){const p=join(PM,'continue',l+'.md');
    if(!existsSync(p)){console.log(l.padEnd(5)+' missing');continue}
    const t=readFileSync(p,'utf8');console.log(l.padEnd(5)+' '+String(t.length).padStart(5)+' chars  '+((t.match(/^Updated:.*$/m)||['Updated: ?'])[0]))}
  console.log('LEDGER '+readFileSync(join(PM,'LEDGER.md'),'utf8').length+' chars (cap 20000)');
}else{console.error('Commands: log, status');process.exit(2)}
