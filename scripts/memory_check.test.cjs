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
 ["workflow change requires both records",{metaOnly:true,frameworkFile:".github/workflows/test.yml",ledger:initial,log:"prior\n",index:".github/workflows/test.yml\n"},1],
 ["hook change requires both records",{metaOnly:true,frameworkFile:".claude/test.sh",ledger:initial,log:"prior\n",index:".claude/test.sh\n"},1],
 ["new framework file requires indexing",{metaOnly:true,frameworkFile:".claude/test.sh"},1],
 ["indexed workflow change with records",{metaOnly:true,frameworkFile:".github/workflows/test.yml",index:".github/workflows/test.yml\n"},0],
 ["missing mandatory boot file",{bootFile:["START_HERE.md",null]},1],
 ["empty mandatory boot file",{bootFile:["handoffs/NEXT_SESSION.md",""]},1],
 ["missing inventory authority",{bootFile:["INVENTORY.md",null]},1],
 ["empty backlog authority",{bootFile:["BACKLOG.md",""]},1],
 ["missing artifact index",{bootFile:["WHERE_THINGS_ARE.md",null]},1],
 ["empty handoff protocol",{bootFile:["HANDOFF_PROTOCOL.md",""]},1],
 ["last 40 decision entries retain continuations",{decisions:datedSeries,decisionMetric:true},0],
 ["dated decision headings count as entries",{decisions:"owner\n"+datedEntries.map((s,i)=>i%3===0?"## "+s:s).join(""),mixedDecisionMetric:true},0],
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
  mem("LEDGER.md","ledger" in o?o.ledger:initial+"- updated\n");mem("SESSION_LOG.md","log" in o?o.log:"prior\nnew\n");mem("DECISIONS.md","decisions" in o?o.decisions:"owner\n");if(!o.metaOnly)write("existing.js","new\n");if(o.newFile)write("new.js","new\n");if(o.frameworkFile)write(o.frameworkFile,"fixture\n");if(o.index)mem("WHERE_THINGS_ARE.md",o.index);if(o.archive)mem(...o.archive);if(o.bootFile)mem(...o.bootFile);
  git("add","-A");git("commit","--allow-empty","-qm","head");const head=git("rev-parse","HEAD");const summary=path.join(cwd,"summary");
  const r=spawnSync(process.execPath,[script,base,head],{cwd,encoding:"utf8",env:{...process.env,GITHUB_STEP_SUMMARY:summary}});
  assert.equal(r.status,want,r.stdout+"\n"+r.stderr);const output=fs.readFileSync(summary,"utf8");
  assert.match(output,/not retrieved tokens or subscription usage/);
  const reads=output.match(/Git source reads: (\d+) requests; (\d+) unique; (\d+) cache hits/);
  assert.ok(reads);assert.equal(Number(reads[1]),Number(reads[2])+Number(reads[3]));assert.ok(Number(reads[3])>0);
  assert.match(output,/Selective boot source estimates by lane:/);
  if(o.decisionMetric||o.mixedDecisionMetric){
    const entries=o.mixedDecisionMetric?datedEntries.map((s,i)=>i%3===0?"## "+s:s):datedEntries;
    const tail=entries.slice(-40).join("");
    assert.ok(output.includes("Decision tail: 40 dated entries, start line 12, "+tail.length+" source chars"));
  }
  assert.equal(git("rev-parse","HEAD"),head);
 }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});

const stopHook=path.join(__dirname,"../.claude/stop-check.sh");
const handoffHook=path.join(__dirname,"../.claude/handoff-check.sh");
const stopCases=[
 ["stop clean baseline",{noSource:true},false],
 ["stop unrelated memory is not a receipt",{ledger:false,log:false,unrelated:true},true],
 ["stop requires ledger as well as log",{ledger:false},true],
 ["stop requires log as well as ledger",{log:false},true],
 ["stop accepts both committed receipts",{},false],
 ["stop rejects uncommitted source despite prior receipts",{dirty:"source"},true],
 ["stop rejects uncommitted required record",{dirty:"ledger"},true],
 ["stop rejects committed source hidden by unstaged reversal",{ledger:false,log:false,dirty:"reverse"},true],
 ["stop does not loop on active stop hook",{ledger:false,log:false,active:true},false],
];
for(const [name,o,blocked] of stopCases)test(name,()=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),"memory-stop-"));
 const git=(...a)=>execFileSync("git",a,{cwd,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
 const write=(p,v)=>{const file=path.join(cwd,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,v);};
 try{
  git("init","-q");git("config","user.email","fixture@example.invalid");git("config","user.name","Fixture");
  write("PROJECT_MEMORY/LEDGER.md",initial);write("PROJECT_MEMORY/SESSION_LOG.md","prior\n");write("source.js","old\n");
  git("add","-A");git("commit","-qm","base");git("update-ref","refs/remotes/origin/main","HEAD");
  if(!o.noSource)write("source.js","new\n");
  if(!o.noSource&&o.ledger!==false)write("PROJECT_MEMORY/LEDGER.md",initial+"- new\n");
  if(!o.noSource&&o.log!==false)write("PROJECT_MEMORY/SESSION_LOG.md","prior\nnew\n");
  if(o.unrelated)write("PROJECT_MEMORY/INVENTORY.md","not a receipt\n");
  git("add","-A");git("commit","--allow-empty","-qm","candidate");
  if(o.dirty==="source")write("source.js","later\n");
  if(o.dirty==="reverse")write("source.js","old\n");
  if(o.dirty==="ledger")write("PROJECT_MEMORY/LEDGER.md",initial+"- uncommitted\n");
  const before=git("status","--porcelain");
  const result=spawnSync("bash",[stopHook],{cwd,encoding:"utf8",input:JSON.stringify({stop_hook_active:!!o.active}),env:{...process.env,CLAUDE_PROJECT_DIR:cwd}});
  assert.equal(result.status,0,result.stderr);assert.equal(result.stderr,"");assert.equal(result.stdout.includes('"decision":"block"'),blocked,result.stdout);assert.equal(git("status","--porcelain"),before);
 }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});
const handoffCases=[
 ["handoff short no-compaction transcript silent",{size:100},null],
 ["handoff soft byte threshold without compaction",{size:1500000},"soft"],
 ["handoff hard byte threshold without compaction",{size:3000000,mode:"stop"},"hard"],
 ["handoff one compaction triggers soft",{comp:1},"soft"],
 ["handoff two compactions trigger hard",{comp:2,mode:"stop"},"hard"],
 ["handoff soft threshold does not block stop",{comp:1,mode:"stop"},null],
 ["handoff recent valid marker suppresses repetition",{size:3100000,marker:"3000000"},null],
 ["handoff malformed marker cannot suppress hard",{size:3000000,marker:"invalid",mode:"stop"},"hard"],
 ["handoff truncated transcript invalidates old marker",{size:3000000,marker:"5000000",mode:"stop"},"hard"],
 ["handoff active stop hook does not loop",{size:3000000,active:true,mode:"stop"},null],
];
for(const [name,o,level] of handoffCases)test(name,()=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),"memory-handoff-"));
 try{
  const transcript=path.join(cwd,"transcript.jsonl");
  const prefix="continued from a previous conversation\n".repeat(o.comp||0);
  fs.writeFileSync(transcript,prefix+"x".repeat(Math.max(0,(o.size||100)-prefix.length)));
  if(o.marker){const dir=path.join(cwd,".claude/handoff_ready");fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,"fixture"),o.marker);}
  const result=spawnSync("bash",[handoffHook,o.mode||"prompt"],{cwd,encoding:"utf8",input:JSON.stringify({session_id:"fixture",transcript_path:transcript,stop_hook_active:!!o.active}),env:{...process.env,HOME:cwd}});
  assert.equal(result.status,0,result.stderr);assert.equal(result.stderr,"");
  if(level)assert.match(result.stdout,new RegExp("HANDOFF REQUIRED \\("+level+"\\)"));else assert.equal(result.stdout,"");
  if(level&&o.mode==="stop")assert.equal(JSON.parse(result.stdout).decision,"block");
 }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});

// Verify the actual workflow path predicate with grep, not a duplicate JS regex.
test("layout scope excludes only known non-UI hook files; other Claude and site paths still trigger",()=>{
 const workflow=fs.readFileSync(path.join(__dirname,"../.github/workflows/layout-guard.yml"),"utf8");
 const predicate=workflow.match(/grep -qvE '([^']+)'/);
 assert.ok(predicate);
 const triggers=files=>{const result=spawnSync("grep",["-qvE",predicate[1]],{input:files.join("\n")+"\n",encoding:"utf8"});assert.ok([0,1].includes(result.status),result.stderr);return result.status===0;};
 const hooks=[".claude/stop-check.sh",".claude/handoff-check.sh",".claude/settings.json"];
 assert.equal(triggers([...hooks,"scripts/memory_check.test.cjs","scripts/aks_merge_gate.cjs","scripts/aks_merge_gate.test.cjs","scripts/aks_boot.cjs","scripts/aks_boot.test.cjs","PROJECT_MEMORY/LEDGER.md"]),false);
 for(const file of [".claude/other.sh",".claude/stop-check.sh.bak","scripts/aks_boot.cjs.bak","scripts/aks_other.cjs","mc_v3/site/index.html","mc_v3/site/dash.css","scripts/layout_guard/sites.mjs"])assert.equal(triggers([...hooks,file]),true,file);
});

// Main audit uses the same checker and skips duplicate PR regression fixtures.
test("existing memory workflow audits main pushes with correct event refs",()=>{
 const workflow=fs.readFileSync(path.join(__dirname,"../.github/workflows/memory-check.yml"),"utf8");
 assert.match(workflow,/\n  push:\n    branches: \[main\]/);
 assert.match(workflow,/if: github\.event_name == 'pull_request'/);
 assert.ok(workflow.includes("github.event.pull_request.base.sha || github.event.before"));
 assert.ok(workflow.includes("github.event.pull_request.head.sha || github.sha"));
 assert.match(workflow,/git merge-base --is-ancestor "\$PR_BASE" HEAD/);
 assert.match(workflow,/git merge-base --is-ancestor "\$PR_HEAD" HEAD/);
});
