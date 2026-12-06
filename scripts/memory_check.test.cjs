"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {execFileSync,spawnSync}=require("node:child_process"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const script=path.join(__dirname,"memory_check.cjs");
const initial=Array.from({length:7},(_,i)=>`## ${i}. Lane\n- current\n`).join("");
const oversized=initial+"x".repeat(20001)+"\n";
const core=["START_HERE.md","OWNER_RULES.md","PERMISSIONS.md","handoffs/NEXT_SESSION.md"];
const authority=["INVENTORY.md","BACKLOG.md","WHERE_THINGS_ARE.md","HANDOFF_PROTOCOL.md"];
const datedEntries=Array.from({length:45},(_,i)=>"2026-11-"+String(i%30+1).padStart(2,"0")+" | decision "+i+"\ncontinued-"+i+"\n");
const datedSeries="owner\n"+datedEntries.join("");
const scenarios=[
 ["valid change",{},0],
 ["over cap",{ledger:initial+"x".repeat(20001)},1],
 ["missing ledger",{ledger:null},1],
 ["empty ledger",{ledger:""},1],
 ["missing log",{log:null},1],
 ["empty decisions",{decisions:""},1],
 ["unchanged records",{ledger:initial,log:"prior\n"},1],
 ["missing lane",{ledger:initial.replace("## 5. Lane","## 4. Lane")},1],
 ["unindexed new file",{newFile:true},1],
 ["indexed new file",{newFile:true,index:"new.js\n"},0],
 ["append owner decision",{decisions:"owner\nnew owner decision\n"},0],
 ["edited last history line",{decisions:"owner edited\n"},1],
 ["unrelated archive bypass",{decisions:"replacement\n",archive:["LEDGER_ARCHIVE_test.md", "owner\n"]},1],
 ["lossless matching archive",{decisions:"replacement\n",archive:["DECISIONS_ARCHIVE_test.md", "owner\n"]},0],
 ["unrelated archive loses prior",{decisions:"replacement\n",archive:["DECISIONS_ARCHIVE_test.md", "different\n"]},1],
 ["no work metadata-only",{metaOnly:true,ledger:initial,log:"prior\n"},0],
 ["missing mandatory boot file",{bootFile:["START_HERE.md",null]},1],
 ["empty mandatory boot file",{bootFile:["handoffs/NEXT_SESSION.md",""]},1],
 ["missing inventory authority",{bootFile:["INVENTORY.md",null]},1],
 ["empty backlog authority",{bootFile:["BACKLOG.md",""]},1],
 ["missing artifact index",{bootFile:["WHERE_THINGS_ARE.md",null]},1],
 ["empty handoff protocol",{bootFile:["HANDOFF_PROTOCOL.md",""]},1],
 ["last 40 decision entries retain continuations",{decisions:datedSeries,decisionMetric:true},0],
 ["over-cap compaction without archive",{baseLedger:oversized},1],
 ["over-cap compaction wrong archive",{baseLedger:oversized,archive:["LEDGER_ARCHIVE_test.md","partial\n"]},1],
 ["over-cap compaction exact archive",{baseLedger:oversized,archive:["LEDGER_ARCHIVE_test.md","Archived\n"+oversized]},0],
];
for(const [name,o,want] of scenarios)test(name,()=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),"memory-check-"));
 const git=(...args)=>execFileSync("git",args,{cwd,stdio:["ignore","pipe","pipe"],encoding:"utf8"}).trim();
 const write=(f,v)=>{const p=path.join(cwd,f);if(v===null){fs.rmSync(p,{force:true});return;}fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,v);};
 const mem=(f,v)=>write("PROJECT_MEMORY/"+f,v);
 try{
  git("init","-q");git("config","user.email","fixture@example.invalid");git("config","user.name","Fixture");
  mem("LEDGER.md",o.baseLedger??initial);for(const f of [...core,...authority])mem(f,"boot\n");mem("DECISIONS.md","owner\n");mem("SESSION_LOG.md","prior\n");mem("WHERE_THINGS_ARE.md","index\n");write("existing.js","old\n");git("add","-A");git("commit","-qm","base");const base=git("rev-parse","HEAD");
  mem("LEDGER.md","ledger" in o?o.ledger:initial+"- updated\n");mem("SESSION_LOG.md","log" in o?o.log:"prior\nnew\n");mem("DECISIONS.md","decisions" in o?o.decisions:"owner\n");if(!o.metaOnly)write("existing.js","new\n");if(o.newFile)write("new.js","new\n");if(o.index)mem("WHERE_THINGS_ARE.md",o.index);if(o.archive)mem(...o.archive);if(o.bootFile)mem(...o.bootFile);
  git("add","-A");git("commit","--allow-empty","-qm","head");const head=git("rev-parse","HEAD");const summary=path.join(cwd,"summary");
  const r=spawnSync(process.execPath,[script,base,head],{cwd,encoding:"utf8",env:{...process.env,GITHUB_STEP_SUMMARY:summary}});
  assert.equal(r.status,want,r.stdout+"\n"+r.stderr);const output=fs.readFileSync(summary,"utf8");
  assert.match(output,/not retrieved tokens or subscription usage/);
  const reads=output.match(/Git source reads: (\d+) requests; (\d+) unique; (\d+) cache hits/);
  assert.ok(reads);assert.equal(Number(reads[1]),Number(reads[2])+Number(reads[3]));assert.ok(Number(reads[3])>0);
  assert.match(output,/Selective boot source estimates by lane:/);
  if(o.decisionMetric){
    const tail=datedEntries.slice(-40).join("");
    assert.ok(output.includes("Decision tail: 40 dated entries, start line 12, "+tail.length+" source chars"));
  }
  assert.equal(git("rev-parse","HEAD"),head);
 }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});
