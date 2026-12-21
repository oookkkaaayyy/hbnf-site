#!/usr/bin/env node
"use strict";
// PROJECT_MEMORY discipline check for every PR from any client. Free, deterministic, no network.
// Usage: node scripts/memory_check.cjs <base-ref> <head-ref>
const {execFileSync}=require("node:child_process");
const [base,head]=process.argv.slice(2);
if(!base||!head){console.error("Usage: node scripts/memory_check.cjs <base> <head>");process.exit(2);}
const git=(...a)=>execFileSync("git",a,{encoding:"utf8",maxBuffer:64*1024*1024});
const show=(ref,p)=>{try{return git("show",ref+":"+p).replace(/\r\n/g,"\n");}catch{return null;}};
const LEDGER_CAP=20000;
const raw=git("diff","--name-status","--no-renames","-z",base,head).split("\0");raw.pop();
const changes=[];for(let i=0;i<raw.length;i+=2)changes.push({status:raw[i],path:raw[i+1]});
const touched=new Set(changes.map(c=>c.path));
const meta=p=>/^(PROJECT_MEMORY|\.github|\.claude)\//.test(p);
const work=changes.filter(c=>!meta(c.path));
const archiving=changes.some(c=>/^PROJECT_MEMORY\/.*ARCHIVE.*\.md$/.test(c.path));
const issues=[];
if(work.length){
  for(const f of ["LEDGER.md","SESSION_LOG.md"])if(!touched.has("PROJECT_MEMORY/"+f))issues.push("Update PROJECT_MEMORY/"+f+" (other files changed).");
  const index=(show(head,"PROJECT_MEMORY/WHERE_THINGS_ARE.md")||"")+"\n"+(show(head,"PROJECT_MEMORY/INVENTORY.md")||"");
  for(const c of work.filter(c=>c.status==="A")){
    const dir=c.path.includes("/")?c.path.slice(0,c.path.lastIndexOf("/")+1):null;
    if(!index.includes(c.path)&&!(dir&&index.includes(dir)))issues.push("Index new file "+c.path+" (or its folder) in WHERE_THINGS_ARE.md or INVENTORY.md.");
  }
}
if(!archiving)for(const f of ["DECISIONS.md","SESSION_LOG.md"]){
  const p="PROJECT_MEMORY/"+f;if(!touched.has(p))continue;
  const b=show(base,p),h=show(head,p);
  if(b!==null&&h!==null&&!h.startsWith(b.trimEnd()))issues.push(f+" is append-only. To trim it, move old entries into a PROJECT_MEMORY/*ARCHIVE*.md file in the same PR.");
}
const ledger=show(head,"PROJECT_MEMORY/LEDGER.md")||"";
if(ledger.length>LEDGER_CAP)issues.push("LEDGER.md is "+ledger.length+" chars (cap "+LEDGER_CAP+"). Rewrite it to current truth and move history to LEDGER_ARCHIVE_<date>.md.");
// Continuation records (2026-12-15): one short record per lane; NEXT_SESSION.md stays an index so handoff prose cannot regrow.
for(const c of changes.filter(c=>/^PROJECT_MEMORY\/continue\/[^/]+\.md$/.test(c.path)&&c.status!=="D")){
  const t=show(head,c.path)||"";if(t.length>3000)issues.push(c.path+" is "+t.length+" chars (cap 3000). Keep current state only; link long evidence in handoffs/.");
}
const ns=show(head,"PROJECT_MEMORY/handoffs/NEXT_SESSION.md");
if(ns!==null&&ns.length>3000)issues.push("handoffs/NEXT_SESSION.md is an index since 2026-12-15 (cap 3000). Put lane continuation in PROJECT_MEMORY/continue/<lane>.md.");
// Premature-exclusion check (2026-12-20, blocking by design): a tool/dataset/resource ruled out
// without a stated check against actual (not hypothetical) use fails the build. This is a regex
// heuristic, not semantic understanding, so it will sometimes be wrong about a genuinely fine
// exclusion — the fix then is to state the real justification in the same line, not to weaken
// this to a warning: Andrew does not monitor PRs, so anything a human has to notice to matter is
// not a real fix. Closes a real incident: AthletePose3D was eliminated over a commercial-use
// license clause on a personal/noncommercial project (continue/throw-analysis.md, 2026-12-20).
const excludeRe=/\b(eliminat\w*|rule(?:d|s)? out|exclud\w*|not available|not installed|off[- ]limits)\b/i;
const justifyRe=/\b(actual use|license verified|checked the (?:license|terms)|permitted use|noncommercial use confirmed|confirmed (?:license|terms)|actually blocks?|wrongly|incorrectly|mistakenly)\b/i;
for(const c of changes.filter(c=>/^PROJECT_MEMORY\/(LEDGER\.md|continue\/[^/]+\.md)$/.test(c.path)&&c.status!=="D")){
  const diff=git("diff","-U0",base,head,"--",c.path);
  const added=diff.split("\n").filter(l=>l.startsWith("+")&&!l.startsWith("+++")).map(l=>l.slice(1)).join(" ");
  if(excludeRe.test(added)&&!justifyRe.test(added))issues.push(c.path+": rules something out without stating a check against actual use. State the real justification (e.g. 'checked the license', 'actual use confirms...') in the same line, or this does not merge.");
}
if(issues.length){console.log(issues.map(i=>"- "+i).join("\n"));process.exit(1);}
console.log("PROJECT_MEMORY check passed ("+changes.length+" files, LEDGER "+ledger.length+" chars).");
