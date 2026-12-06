#!/usr/bin/env node
"use strict";
// Existing PR check: read-only git, no network, no AI, no extra job.
const {execFileSync}=require("node:child_process");
const {appendFileSync}=require("node:fs");
const [base,head]=process.argv.slice(2);
if(!base||!head){console.error("Usage: node scripts/memory_check.cjs <base> <head>");process.exit(2);}
const git=(...a)=>execFileSync("git",a,{encoding:"utf8",maxBuffer:64*1024*1024});
const dir="PROJECT_MEMORY/";
const show=(ref,p)=>{try{return git("show",ref+":"+dir+p).replace(/\r\n/g,"\n");}catch{return null;}};
const raw=git("diff","--name-status","--no-renames","-z",base,head).split("\0");raw.pop();
const changes=[];for(let i=0;i<raw.length;i+=2)changes.push({status:raw[i],path:raw[i+1]});
const touched=new Set(changes.map(c=>c.path));
const work=changes.filter(c=>!c.path.startsWith(dir));
const issues=[];
const required=["START_HERE.md","OWNER_RULES.md","PERMISSIONS.md","handoffs/NEXT_SESSION.md","LEDGER.md","DECISIONS.md","SESSION_LOG.md"];
const current=Object.fromEntries(required.map(p=>[p,show(head,p)]));
for(const p of required)if(!current[p]?.trim())issues.push("Required record missing or empty: "+dir+p);
const index=[show(head,"WHERE_THINGS_ARE.md"),show(head,"INVENTORY.md")].filter(x=>x!==null).join("\n");
if(!index.trim())issues.push("Artifact indexes missing or empty.");
const exactMention=(path)=>index.split(/\s+|[|`<>"'()[\],;]+/).some(token=>token===path||token===dir+path||token.endsWith("/"+path));
if(work.length||touched.has(dir+"LEDGER.md")){
  for(const f of ["LEDGER.md","SESSION_LOG.md"])if(!touched.has(dir+f)||show(base,f)===current[f])issues.push("Update "+dir+f+" (work or LEDGER changed).");
}
if(work.length){
  for(const c of work.filter(c=>c.status==="A")){
    const folder=c.path.includes("/")?c.path.slice(0,c.path.lastIndexOf("/")+1):null;
    if(!exactMention(c.path)&&!(folder&&exactMention(folder)))issues.push("Index new file "+c.path+" (or its exact folder) in WHERE_THINGS_ARE.md or INVENTORY.md.");
  }
}
// Append-only means whole lines. A trim is allowed only if the removed prefix is preserved
// in a newly added archive of that same record and the remaining history is unchanged.
function isAppend(before,after){return after===before||after.startsWith(before.endsWith("\n")?before:before+"\n");}
function hasArchivedPrefix(before,after,archives){
  if(!before||!after||!archives.length)return false;
  for(let i=before.indexOf("\n")+1;i>0&&i<=before.length;){
    const removed=before.slice(0,i),retained=before.slice(i);
    if((retained?isAppend(retained,after):true)&&archives.some(a=>a.includes(removed)))return true;
    const next=before.indexOf("\n",i);if(next<0)break;i=next+1;
  }
  return archives.some(a=>a.includes(before));
}
for(const f of ["DECISIONS.md","SESSION_LOG.md"]){
  const before=show(base,f),after=current[f];
  if(before===null||after===null||isAppend(before,after))continue;
  const stem=f.slice(0,-3)+"_ARCHIVE";
  const archives=changes.filter(c=>c.status==="A"&&c.path.startsWith(dir+stem)&&c.path.endsWith(".md")).map(c=>show(head,c.path.slice(dir.length))||"");
  if(!hasArchivedPrefix(before,after,archives))issues.push(f+" is append-only; a trim must preserve the removed history in a new matching archive.");
}
const ledger=current["LEDGER.md"]||"";
const LEDGER_CAP=20000;
if(Array.from(ledger.matchAll(/^## ([0-6])\./gm),m=>m[1]).join("")!=="0123456")issues.push("LEDGER must have snapshot 0 and lanes 1 through 6 once, in order.");
if(ledger.length>LEDGER_CAP)issues.push("LEDGER.md is "+ledger.length+" chars (cap "+LEDGER_CAP+"). Rewrite current truth; archive superseded entries.");
// Diagnostic sizes are source character counts, not tokens, provider telemetry or work quality.
// Recent decision entries use dated headings or dated single-line entries in file order.
function metrics(ref){
  const core=required.slice(0,4).map(p=>show(ref,p));
  const l=show(ref,"LEDGER.md"),d=show(ref,"DECISIONS.md");
  if(core.some(x=>x===null)||l===null||d===null)return null;
  const n=core.reduce((a,x)=>a+x.length,0);
  const parts=l.split(/(?=^## [0-9]+\.)/m);
  const snapshot=parts.find(s=>/^## 0\./.test(s));
  const lanes=parts.filter(s=>/^## [1-6]\./.test(s));
  const lines=d.split("\n");
  const starts=lines.flatMap((line,i)=>/^[-*]?\s*(?:\d{4}-\d{2}-\d{2}|##\s+\d{4}-\d{2}-\d{2})/.test(line)?[i]:[]);
  const recent=starts.length>=40?lines.slice(starts.at(-40)).join("\n").length:d.length;
  const all=lanes.map(s=>n+(snapshot?.length||0)+s.length+recent);
  const indexFiles=[show(ref,"INVENTORY.md"),show(ref,"WHERE_THINGS_ARE.md")];
  return {ledger:l.length,decisions:d.length,fullBoot:n+l.length+d.length,
    legacyFullBoot:indexFiles.every(x=>x!==null)?n+l.length+d.length+indexFiles.reduce((a,x)=>a+x.length,0):null,
    selectiveBootEstimate:snapshot&&lanes.length===6?{min:Math.min(...all),max:Math.max(...all)}:null};
}
const before=metrics(base),after=metrics(head);
const report={base:git("rev-parse",base).trim(),head:git("rev-parse",head).trim(),files:changes.length,workFiles:work.length,memoryFiles:changes.length-work.length,before,after,ledgerDelta:before&&after?after.ledger-before.ledger:null,providerUsage:null,actualRetrievedContext:null};
console.log("AKS metrics (source characters, not usage): "+JSON.stringify(report));
if(process.env.GITHUB_STEP_SUMMARY){
  const range=after?.selectiveBootEstimate;
  appendFileSync(process.env.GITHUB_STEP_SUMMARY,"## AKS context metrics\n\n| Metric | Result |\n|---|---:|\n| LEDGER characters | "+(after?.ledger??"unavailable")+" / 20000 |\n| LEDGER change | "+(report.ledgerDelta??"unavailable")+" |\n| Full boot-file characters | "+(after?.fullBoot??"unavailable")+" |\n| Selective boot estimate | "+(range?range.min+" to "+range.max:"unavailable")+" |\n| Changed files (work / memory) | "+work.length+" / "+report.memoryFiles+" |\n\nActual retrieval and subscription usage are not available to this check. These counts do not measure quality, elapsed agent time or rework.\n");
}
if(issues.length){console.log(issues.map(i=>"- "+i).join("\n"));process.exit(1);}
console.log("PROJECT_MEMORY check passed ("+changes.length+" files, LEDGER "+ledger.length+" chars).");
