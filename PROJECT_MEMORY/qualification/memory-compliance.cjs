#!/usr/bin/env node
"use strict";
// Read-only candidate. Not installed as a hook, not a release gate.
function assess({base,head,changes,before,after}) {
  if(!/^[a-f0-9]{40}$/.test(base||"")||!/^[a-f0-9]{40}$/.test(head||"")||base===head)throw Error("Two distinct immutable Git commits required");
  if(!Array.isArray(changes)||changes.some(c=>!c||!["A","M","D","T","R","C"].includes(c.status)||typeof c.path!=="string"||!c.path||/[\r\n\0]/.test(c.path)))throw Error("Invalid or incomplete diff");
  const files=["LEDGER.md","DECISIONS.md","SESSION_LOG.md","INVENTORY.md","WHERE_THINGS_ARE.md"];
  for(const f of files)if(typeof before?.[f]!=="string"||typeof after?.[f]!=="string"||!before[f].trim()||!after[f].trim())throw Error("Required record unavailable: "+f);
  const normalized=s=>s.replace(/\r\n/g,"\n").trimEnd();
  const changed=f=>normalized(before[f])!==normalized(after[f]);
  const issues=[];
  const work=changes.filter(c=>!files.includes(c.path.replace(/^PROJECT_MEMORY\//,""))||!c.path.startsWith("PROJECT_MEMORY/"));
  if(!changes.length){
    if(files.some(changed))throw Error("Diff contradicts changed record contents");
    return {status:"NO_CHANGE",issues:[],base,head};
  }
  if(work.length||files.some(changed)){
    for(const f of files.slice(0,3))if(!changed(f))issues.push("Update "+f);
    for(const f of ["DECISIONS.md","SESSION_LOG.md"])if(changed(f)&&!normalized(after[f]).startsWith(normalized(before[f])+"\n"))issues.push("Preserve existing history in "+f);
    const added=work.filter(c=>["A","R","C"].includes(c.status)).map(c=>c.path);
    if(added.length){
      for(const f of ["INVENTORY.md","WHERE_THINGS_ARE.md"]){
        if(!changed(f))issues.push("Update "+f+" for new artifacts");
        for(const p of added){
          // A longer filename or an incidental substring is not an exact source pointer.
          const doc=normalized(after[f]);let pos=-1,found=false;
          const isPathChar=c=>!!c&&/[A-Za-z0-9_./-]/.test(c);
          while((pos=doc.indexOf(p,pos+1))>=0){
            if(!isPathChar(doc[pos-1])&&!isPathChar(doc[pos+p.length])){found=true;break;}
          }
          if(!found)issues.push("Reference "+p+" in "+f);
        }
      }
    }
  }
  return {status:issues.length?"REVIEW_REQUIRED":"STRUCTURE_PASS",issues,base,head,notice:"Structural check only. Does not verify factual accuracy, acceptance evidence, ownership, live state or authorization. No release permission."};
}
function runTests() {
 const base="a".repeat(40),head="b".repeat(40),files=["LEDGER.md","DECISIONS.md","SESSION_LOG.md","INVENTORY.md","WHERE_THINGS_ARE.md"];
 const before=Object.fromEntries(files.map(f=>[f,"Original "+f+"\n"]));
 const after={...before,"LEDGER.md":"Updated ledger\n","DECISIONS.md":before["DECISIONS.md"]+"\nDecision\n","SESSION_LOG.md":before["SESSION_LOG.md"]+"\nSession\n"};
 const good={base,head,before,after,changes:[{status:"M",path:"src/example.js"}]};
 const add={status:"A",path:"scripts/example.js"};
 const addedAfter={...after,"INVENTORY.md":before["INVENTORY.md"]+"scripts/example.js\n","WHERE_THINGS_ARE.md":before["WHERE_THINGS_ARE.md"]+"scripts/example.js\n"};
 const cases=[
 ["existing file work",good,"STRUCTURE_PASS"],
 ["no memory update",{...good,after:before},"REVIEW_REQUIRED"],
 ["only ledger changed",{...good,after:{...before,"LEDGER.md":"updated"}},"REVIEW_REQUIRED"],
 ["history rewritten",{...good,after:{...after,"DECISIONS.md":"replacement"}},"REVIEW_REQUIRED"],
 ["session history rewritten",{...good,after:{...after,"SESSION_LOG.md":"replacement"}},"REVIEW_REQUIRED"],
 ["trailing whitespace not meaningful",{...good,after:{...after,"LEDGER.md":before["LEDGER.md"]+"\n "}},"REVIEW_REQUIRED"],
 ["new artifact missing pointers",{...good,changes:[add]},"REVIEW_REQUIRED"],
 ["new artifact exact pointers",{...good,changes:[add],after:addedAfter},"STRUCTURE_PASS"],
 ["renamed artifact needs new pointer",{...good,changes:[{status:"R",path:"scripts/renamed.js"}],after:addedAfter},"REVIEW_REQUIRED"],
 ["record-only incomplete update",{...good,changes:[{status:"M",path:"PROJECT_MEMORY/LEDGER.md"}],after:{...before,"LEDGER.md":"changed"}},"REVIEW_REQUIRED"],
 ["empty diff",{...good,changes:[],after:before},"NO_CHANGE"],
 ["contradictory empty diff",{...good,changes:[]},"THROW"],
 ["longer filename not pointer",{...good,changes:[add],after:{...addedAfter,"INVENTORY.md":before["INVENTORY.md"]+"scripts/example.js.old\n"}},"REVIEW_REQUIRED"],
 ["path suffix not exact",{...good,changes:[add],after:{...addedAfter,"WHERE_THINGS_ARE.md":before["WHERE_THINGS_ARE.md"]+"old/scripts/example.js\n"}},"REVIEW_REQUIRED"],
 ["unknown source",{...good,before:{}},"THROW"],
 ["mutable ref",{...good,base:"main"},"THROW"],
 ["invalid diff",{...good,changes:[{status:"?",path:"x"}]},"THROW"],
 ["unchanged refs",{...good,head:base},"THROW"]
 ];
 const failures=[];for(const [label,i,want] of cases){let got;try{got=assess(i).status}catch{got="THROW"}if(got!==want)failures.push({label,want,got});}
 return {total:cases.length,pass:cases.length-failures.length,failures};
}

if(require.main===module){
  try{
    const {execFileSync}=require("node:child_process");
    const args=process.argv.slice(2);
    if(args.length===1&&args[0]==="--self-test"){
      const r=runTests();console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;
    }else{
      const [base,head]=args;
      if(args.length!==2||![base,head].every(x=>/^[a-f0-9]{40}$/.test(x)))throw Error("Usage: node memory-compliance.cjs <base-commit> <head-commit> or --self-test");
      const git=(...a)=>execFileSync("git",a,{encoding:"utf8",maxBuffer:16*1024*1024});
      for(const id of [base,head])if(git("rev-parse","--verify",id+"^{commit}").trim()!==id)throw Error("Commit mismatch");
      const records=["LEDGER.md","DECISIONS.md","SESSION_LOG.md","INVENTORY.md","WHERE_THINGS_ARE.md"];
      const load=id=>Object.fromEntries(records.map(f=>[f,git("show",id+":PROJECT_MEMORY/"+f)]));
      // --no-renames makes renamed destinations visible as additions.
      const raw=git("diff","--name-status","--no-renames","-z",base,head).split("\0");raw.pop();
      if(raw.length%2)throw Error("Malformed diff");
      const changes=[];for(let i=0;i<raw.length;i+=2)changes.push({status:raw[i],path:raw[i+1]});
      const r=assess({base,head,changes,before:load(base),after:load(head)});console.log(JSON.stringify(r,null,2));if(r.status==="REVIEW_REQUIRED")process.exitCode=2;
    }
  }catch(e){console.error(e.message);process.exitCode=2;}
}
module.exports={assess,runTests};
