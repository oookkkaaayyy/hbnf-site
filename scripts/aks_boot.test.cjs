"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {buildBoot,decisionTail,readPinned}=require("./aks_boot.cjs");
const ledger=Array.from({length:7},(_,i)=>"## "+i+". Lane\nonly-lane-"+i+"\n\n").join("");
const decisions="header\n"+Array.from({length:45},(_,i)=>(i%3===0?"## ":"")+"2026-12-01 | entry-"+i+"\ncontinuation-"+i+"\n").join("");
const records=Object.fromEntries(["START_HERE.md","OWNER_RULES.md","PERMISSIONS.md","handoffs/NEXT_SESSION.md"].map(f=>["PROJECT_MEMORY/"+f,f+"\n"]));
Object.assign(records,{"PROJECT_MEMORY/LEDGER.md":ledger,"PROJECT_MEMORY/DECISIONS.md":decisions});
const get=f=>records[f];
test("selective AKS boot retains snapshot and exact lane only",()=>{const b=buildBoot(get,5),s=b.parts.map(p=>p.text).join("");assert.match(s,/only-lane-0/);assert.match(s,/only-lane-5/);for(const i of [1,2,3,4,6])assert.doesNotMatch(s,new RegExp("only-lane-"+i));assert.equal(b.sourceChars,b.parts.reduce((n,p)=>n+p.text.length,0));assert.equal(b.decisionCount,40);});
test("dated headings and continuation lines retained, old decisions excluded",()=>{const d=decisionTail(decisions);assert.equal(d.count,40);assert.equal(d.start,11);assert.ok(d.text.includes("entry-5\ncontinuation-5"));assert.ok(!d.text.includes("entry-4\n"));});
test("snapshot-only boot has no duplicate lane 0",()=>assert.equal(buildBoot(get,0).parts.filter(p=>p.file.includes("LEDGER")).length,1));
test("missing mandatory record fails instead of silently narrowing authority",()=>assert.throws(()=>buildBoot(f=>f.endsWith("OWNER_RULES.md")?null:get(f),5)));
test("invalid ledger lane order fails",()=>assert.throws(()=>buildBoot(f=>f.endsWith("LEDGER.md")?ledger.replace("## 5.","## 4."):get(f),5)));
test("short decision history preserves its header",()=>assert.equal(decisionTail("header\n2026-12-01 | one\nnote\n").text,"header\n2026-12-01 | one\nnote\n"));
test("invalid lane fails",()=>assert.throws(()=>buildBoot(get,7)));
test("actual Git pin reads original committed source even when checkout advances",()=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),"aks-boot-"));const old=process.cwd();
 try{
  process.chdir(cwd);
  const git=(...args)=>execFileSync("git",args,{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
  git("init","-q");git("config","user.email","fixture@example.invalid");git("config","user.name","Fixture");
  for(const [f,c] of Object.entries(records)){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,c);}
  git("add","-A");git("commit","-qm","baseline");const ref=git("rev-parse","HEAD");
  fs.writeFileSync("PROJECT_MEMORY/DECISIONS.md",decisions+"2026-12-02 | new entry\n");git("add","-A");git("commit","-qm","new");
  const a=readPinned(ref,5),b=readPinned("HEAD",5);
  assert.equal(a.commit,ref);assert.notEqual(a.commit,b.commit);
  assert.ok(!a.parts.at(-1).text.includes("new entry"));assert.ok(b.parts.at(-1).text.includes("new entry"));
  assert.equal(git("status","--porcelain"),"");
 }finally{process.chdir(old);fs.rmSync(cwd,{recursive:true,force:true});}
});
