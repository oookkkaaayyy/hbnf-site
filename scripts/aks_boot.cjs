#!/usr/bin/env node
"use strict";
// Deterministic selective boot from an already available immutable Git commit.
// Never fetches, writes, changes checkout, runs a model, or claims live state.
const {execFileSync}=require("node:child_process");
const CORE=["START_HERE.md","OWNER_RULES.md","PERMISSIONS.md","handoffs/NEXT_SESSION.md"];
const splitLedger=s=>s.split(/(?=^## [0-6]\. )/m).filter(x=>/^## [0-6]\. /.test(x));
const laneIds=sections=>sections.map(x=>x.match(/^## ([0-6])\. /)[1]).join("");
function decisionTail(s){
 const lines=s.split("\n");
 const dated=lines.map((l,i)=>/^(?:#{1,6}\s+)?\d{4}-\d{2}-\d{2}\b/.test(l)?i:-1).filter(i=>i>=0);
 const start=dated.length>40?dated[dated.length-40]:0;
 return {start,count:Math.min(40,dated.length),text:lines.slice(start).join("\n")};
}
function buildBoot(read,lane){
 if(!Number.isInteger(lane)||lane<0||lane>6)throw Error("Lane must be 0 through 6.");
 const get=f=>{const t=read("PROJECT_MEMORY/"+f);if(typeof t!=="string"||!t.trim())throw Error("Missing/empty "+f);return t.replace(/\r\n/g,"\n");};
 const parts=CORE.map(file=>({file,text:get(file)}));
 const ledger=get("LEDGER.md"),sections=splitLedger(ledger);
 if(laneIds(sections)!=="0123456")throw Error("Invalid ledger section structure.");
 parts.push({file:"LEDGER.md section 0",text:sections[0]});
 if(lane!==0)parts.push({file:"LEDGER.md section "+lane,text:sections[lane]});
 const tail=decisionTail(get("DECISIONS.md"));
 parts.push({file:"DECISIONS.md from line "+(tail.start+1),text:tail.text});
 return {parts,sourceChars:parts.reduce((n,p)=>n+p.text.length,0),decisionCount:tail.count};
}
function readPinned(ref,lane){
 if(!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(ref)||ref.includes(".."))throw Error("Invalid local ref.");
 const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:16*1024*1024,stdio:["ignore","pipe","pipe"]});
 const commit=git("rev-parse","--verify",ref+"^{commit}").trim();
 if(!/^[a-f0-9]{40}$/.test(commit))throw Error("Not a pinned commit.");
 return {commit,...buildBoot(p=>git("show",commit+":"+p),lane)};
}
if(require.main===module){
 try{
  const [ref,lane,...extra]=process.argv.slice(2);
  if(!ref||!/^[0-6]$/.test(lane||"")||extra.length)throw Error("Usage: node scripts/aks_boot.cjs <current-local-ref-or-SHA> <lane 0..6>");
  const result=readPinned(ref,Number(lane));
  console.log("Pinned commit: "+result.commit+"\nSelected source characters: "+result.sourceChars+"\nDecision entries: "+result.decisionCount+"\nHistorical source, not live-system verification.");
  for(const p of result.parts)process.stdout.write("\n=== "+p.file+" ===\n"+p.text+(p.text.endsWith("\n")?"":"\n"));
 }catch(e){console.error("STOP: "+e.message);process.exitCode=1;}
}
module.exports={splitLedger,laneIds,decisionTail,buildBoot,readPinned};
