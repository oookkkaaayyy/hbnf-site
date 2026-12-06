"use strict";
const assert = require("node:assert/strict");
const {test} = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {execFileSync, spawnSync} = require("node:child_process");
const {navigate} = require("./context-navigator.cjs");
const commit = "a".repeat(40);
const sources = {"LEDGER.md":"first\nalpha here\nlast\nbeta\nfinal", "DECISIONS.md":"alpha decision", "INVENTORY.md":"beta location"};
const run = (terms, opts={}) => navigate({sources,terms,commit,...opts});
test("verbatim source lines and deduplication",()=>{
  const r=run(["alpha","beta"]);
  assert.equal(r.status,"NAVIGATION_ONLY");
  assert.equal(r.sections[0].start,1);
  assert.equal(r.sections[0].end,5);
  assert.equal(r.sections[0].text,sources["LEDGER.md"]);
  assert.equal(r.sections.filter(s=>s.path.endsWith("LEDGER.md")).length,1);
});
test("literal case-insensitive matching",()=>assert.deepEqual(run(["ALPHA"]).found,[2]));
test("absent term fails closed",()=>{const r=run(["alpha","missing"]);assert.equal(r.status,"FALLBACK_REQUIRED");assert.deepEqual(r.sections,[]);});
test("over budget fails closed",()=>{const r=run(["alpha"],{sources:{...sources,"LEDGER.md":"alpha"+"x".repeat(2000)},maxChars:1000});assert.equal(r.status,"FALLBACK_REQUIRED");assert.deepEqual(r.sections,[]);});
test("missing source rejected",()=>assert.throws(()=>run(["alpha"],{sources:{}})));
test("nonimmutable ref rejected",()=>assert.throws(()=>run(["alpha"],{commit:"main"})));
test("short query rejected",()=>assert.throws(()=>run(["a"])));
test("warning is explicit",()=>assert.match(run(["alpha"]).header,/not authority to act/));
test("CLI pins committed content, ignores dirty files and rejects missing terms",()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"aks-nav-test-"));
  const git=(...args)=>execFileSync("git",args,{cwd:dir,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
  const cli=(...args)=>spawnSync(process.execPath,[path.join(__dirname,"context-navigator.cjs"),...args],{cwd:dir,encoding:"utf8"});
  try {
    git("init","-q");fs.mkdirSync(path.join(dir,"PROJECT_MEMORY"));
    for(const [name,content] of Object.entries(sources))fs.writeFileSync(path.join(dir,"PROJECT_MEMORY",name),content);
    git("add","PROJECT_MEMORY");git("-c","user.name=Fixture","-c","user.email=fixture@example.invalid","commit","-qm","fixture");
    const head=git("rev-parse","HEAD");fs.writeFileSync(path.join(dir,"PROJECT_MEMORY","LEDGER.md"),"dirty file");
    const before=git("status","--porcelain");
    const result=cli(head,"alpha");assert.equal(result.status,0,result.stderr);assert.equal(JSON.parse(result.stdout).found[0],2);
    assert.equal(cli(head,"missing").status,2);assert.equal(cli("main","alpha").status,2);assert.equal(cli("f".repeat(40),"alpha").status,2);
    assert.equal(git("status","--porcelain"),before);assert.equal(git("rev-parse","HEAD"),head);
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
