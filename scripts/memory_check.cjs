#!/usr/bin/env node
"use strict";
// Existing PR check: deterministic, no network or model calls.
const {execFileSync}=require("node:child_process");
const {appendFileSync}=require("node:fs");
const [base,head]=process.argv.slice(2);
if(!base||!head){console.error("Usage: node scripts/memory_check.cjs <base> <head>");process.exit(2);}
const git=(...a)=>execFileSync("git",a,{encoding:"utf8",maxBuffer:64*1024*1024,stdio:["ignore","pipe","pipe"]});
// Read each immutable ref/path at most once, including missing files.
const sourceCache=new Map();let sourceRequests=0;
const show=(ref,p)=>{
  sourceRequests++;
  const key=JSON.stringify([ref,p]);
  if(sourceCache.has(key))return sourceCache.get(key);
  let value=null;try{value=git("show",ref+":"+p).replace(/\r\n/g,"\n");}catch{}
  sourceCache.set(key,value);return value;
};
const root="PROJECT_MEMORY/", cap=20000;
const raw=git("diff","--name-status","--no-renames","-z",base,head).split("\0");raw.pop();
const changes=[];for(let i=0;i<raw.length;i+=2)changes.push({status:raw[i],path:raw[i+1]});
const touched=new Set(changes.map(c=>c.path));
// Workflow and hook edits are real framework changes too.
const work=changes.filter(c=>!c.path.startsWith(root));
const issues=[];
const required=["LEDGER.md","DECISIONS.md","SESSION_LOG.md"];
const records=Object.fromEntries(required.map(f=>[f,show(head,root+f)]));
for(const f of required)if(!records[f]?.trim())issues.push(root+f+" is missing or empty.");
if(work.length){
  for(const f of ["LEDGER.md","SESSION_LOG.md"]){
    const b=show(base,root+f),h=records[f];
    if(!touched.has(root+f)||b?.trimEnd()===h?.trimEnd())issues.push("Update "+root+f+" (other files changed).");
  }
  const index=(show(head,root+"WHERE_THINGS_ARE.md")||"")+"\n"+(show(head,root+"INVENTORY.md")||"");
  for(const c of work.filter(c=>c.status==="A")){
    const dir=c.path.includes("/")?c.path.slice(0,c.path.lastIndexOf("/")+1):null;
    if(!index.includes(c.path)&&!(dir&&index.includes(dir)))issues.push("Index new file "+c.path+" (or its folder) in WHERE_THINGS_ARE.md or INVENTORY.md.");
  }
}
for(const f of ["DECISIONS.md","SESSION_LOG.md"]){
  const p=root+f,b=show(base,p),h=records[f];
  if(b===null||h===null||h.trimEnd()===b.trimEnd()||h.startsWith(b.trimEnd()+"\n"))continue;
  const prefix=root+f.slice(0,-3)+"_ARCHIVE";
  const preserved=changes.some(c=>/^[AM]$/.test(c.status)&&c.path.startsWith(prefix)&&c.path.endsWith(".md")&&(show(head,c.path)||"").includes(b.trimEnd()));
  if(!preserved)issues.push(f+" is append-only; archive the complete prior record in its own ARCHIVE file before trimming.");
}
const ledger=records["LEDGER.md"]||"";
if(ledger.length>cap)issues.push("LEDGER.md is "+ledger.length+" chars (cap "+cap+"). Rewrite current truth and archive history.");
const sections=ledger.split(/(?=^## [0-6]\. )/m).filter(s=>/^## [0-6]\. /.test(s));
const ids=sections.map(s=>s.match(/^## ([0-6])\. /)[1]).join("");
if(ids!=="0123456")issues.push("LEDGER must contain sections 0 through 6 exactly once, in order.");
const core=["START_HERE.md","OWNER_RULES.md","PERMISSIONS.md","handoffs/NEXT_SESSION.md"];
for(const f of core)if(!show(head,root+f)?.trim())issues.push(root+f+" is missing or empty (mandatory boot).");
const authority=["INVENTORY.md","BACKLOG.md","WHERE_THINGS_ARE.md","HANDOFF_PROTOCOL.md"];
for(const f of authority)if(!show(head,root+f)?.trim())issues.push(root+f+" is missing or empty (on-demand authority).");
const priorLedger=show(base,root+"LEDGER.md")||"";
if(priorLedger.length>cap&&ledger.length<=cap){
  const preserved=changes.some(c=>/^[AM]$/.test(c.status)&&c.path.startsWith(root+"LEDGER_ARCHIVE")&&c.path.endsWith(".md")&&(show(head,c.path)||"").includes(priorLedger));
  if(!preserved)issues.push("Over-cap LEDGER compaction must preserve the exact prior ledger in a matching LEDGER_ARCHIVE file.");
}
const size=(ref,f)=>(show(ref,root+f)||"").length;
const full=ref=>[...core,"LEDGER.md","DECISIONS.md"].reduce((n,f)=>n+size(ref,f),0);
const before=size(base,"LEDGER.md"),after=ledger.length;
const decisionLines=(records["DECISIONS.md"]||"").split("\n");
const datedStarts=decisionLines.map((line,i)=>/^(?:#{1,6}\s+)?\d{4}-\d{2}-\d{2}\b/.test(line)?i:-1).filter(i=>i>=0);
// Append order, not chronological sorting; retain continuation lines. With <=40 dated
// entries retain the whole file (including header). These are source estimates only.
const tailStart=datedStarts.length>40?datedStarts[datedStarts.length-40]:0;
const tailChars=decisionLines.slice(tailStart).join("\n").length;
const selectedBase=core.reduce((n,p)=>n+size(head,p),0)+tailChars+(sections[0]?.length||0);
const selectedLanes=sections.map((s,i)=>s[3]+"="+(selectedBase+(i?s.length:0))).join(", ");
const summary=["PROJECT_MEMORY: source character counts (UTF-16, normalized LF); not retrieved tokens or subscription usage.","Ledger: "+before+" -> "+after+" / "+cap+" (delta "+(after-before)+")","Full-file boot source: "+full(base)+" -> "+full(head),"History growth: decisions "+(size(head,"DECISIONS.md")-size(base,"DECISIONS.md"))+", session log "+(size(head,"SESSION_LOG.md")-size(base,"SESSION_LOG.md")),"Lane source chars: "+sections.map(s=>s[3]+"="+s.length).join(", "),"Decision tail: "+Math.min(40,datedStarts.length)+" dated entries, start line "+(tailStart+1)+", "+tailChars+" source chars","Selective boot source estimates by lane: "+selectedLanes+" (excludes on-demand lookups)","Changed paths: "+changes.length+"; non-memory: "+work.length,"Git source reads: "+sourceRequests+" requests; "+sourceCache.size+" unique; "+(sourceRequests-sourceCache.size)+" cache hits","Provider usage, actual retrieval, elapsed task time and rework: not measured by this check.",issues.length?"FAIL: "+issues.join("; "):"PASS"];
console.log(summary.join("\n"));
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary.map(s=>"- "+s).join("\n")+"\n");
if(issues.length)process.exit(1);
