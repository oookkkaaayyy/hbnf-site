#!/usr/bin/env node
"use strict";
// Read-only, local Git navigator; not a replacement for mandatory project-memory reading.
// No network, new ledger, external service, agent launch or write operations.
function navigate({sources,terms,commit,maxChars=24000,context=1}) {
  if(!/^[a-f0-9]{40}$/.test(commit||"")||!Array.isArray(terms)||!terms.length||terms.length>8||terms.some(t=>typeof t!=="string"||t.trim().length<3)||!Number.isSafeInteger(maxChars)||maxChars<1000||!Number.isSafeInteger(context)||context<0||context>3) throw Error("Require exact commit, 1-8 literal terms of at least 3 characters and bounded output.");
  const paths=["LEDGER.md","DECISIONS.md","INVENTORY.md"];
  const found=terms.map(()=>0), sections=[];
  let baseline=0;
  for(const path of paths) {
    if(typeof sources[path]!=="string"||!sources[path].trim()) throw Error("Source unavailable: "+path);
    const source=sources[path],lines=source.split(/\r?\n/),ranges=[];
    baseline+=source.length;
    for(let i=0;i<lines.length;i++){
      const lower=lines[i].toLowerCase();
      const matches=terms.map((t,j)=>lower.includes(t.trim().toLowerCase())?j:-1).filter(j=>j>=0);
      if(!matches.length)continue;
      for(const j of matches)found[j]++;
      const start=Math.max(0,i-context),end=Math.min(lines.length-1,i+context);
      const prev=ranges[ranges.length-1];
      if(prev&&start<=prev.end+1)prev.end=Math.max(end,prev.end);
      else ranges.push({start,end});
    }
    for(const {start,end} of ranges)sections.push({path:"PROJECT_MEMORY/"+path,start:start+1,end:end+1,text:lines.slice(start,end+1).join("\n")});
  }
  const excerptChars=sections.reduce((n,s)=>n+s.text.length,0);
  const absent=terms.filter((_,i)=>!found[i]);
  const header="Navigation only: not a complete policy read, not a current/live-state claim, and not authority to act. Follow START_HERE and verify live state. Source commit "+commit+".";
  if(absent.length||excerptChars>maxChars) return {status:"FALLBACK_REQUIRED",header,commit,terms,found,absent,baseline,excerptChars,sections:[],reason:absent.length?"One or more literal terms not found; broaden retrieval / inspect original records.":"Output exceeds budget; refine terms or read original records. No silently truncated results."};
  return {status:"NAVIGATION_ONLY",header,commit,terms,found,baseline,excerptChars,sections};
}

if(require.main===module){
  try {
    const {execFileSync}=require("node:child_process");
    const [commit,...terms]=process.argv.slice(2);
    if(!/^[a-f0-9]{40}$/.test(commit||""))throw Error("Usage: node context-navigator.cjs <40-char commit> <literal term> [term...]");
    const resolved=execFileSync("git",["rev-parse","--verify",commit+"^{commit}"],{encoding:"utf8"}).trim();
    if(resolved!==commit)throw Error("Commit identity mismatch");
    const sources={};
    for(const path of ["LEDGER.md","DECISIONS.md","INVENTORY.md"]) sources[path]=execFileSync("git",["show",commit+":PROJECT_MEMORY/"+path],{encoding:"utf8",maxBuffer:8*1024*1024});
    const result=navigate({sources,terms,commit});
    console.log(JSON.stringify(result,null,2));
    if(result.status==="FALLBACK_REQUIRED")process.exitCode=2;
  } catch(e){console.error(e.message);process.exitCode=2;}
}
module.exports={navigate};
