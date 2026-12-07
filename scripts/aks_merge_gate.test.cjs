"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {execute,parse}=require("./aks_merge_gate.cjs");
const repo="oookkkaaayyy/hbnf-site",head="a".repeat(40),base="b".repeat(40),other="c".repeat(40);
const input={pr:701,head,base,require:[],merge:false,reviewedScope:false};
const step=name=>({name,status:"completed",conclusion:"success"});
const jobs=[{name:"check",status:"completed",conclusion:"success",steps:[step("Memory check regression tests"),step("Records updated, new files indexed, history append-only, LEDGER under cap")]}];
const pr={number:701,state:"open",draft:false,merged:false,mergeable:true,head:{sha:head,repo:{full_name:repo}},base:{sha:base,ref:"main",repo:{full_name:repo}}};
const run={id:10,workflow_id:5,path:".github/workflows/memory-check.yml",run_number:8,run_attempt:1,event:"pull_request",head_sha:head,pull_requests:[{number:701,head:{sha:head},base:{sha:base,ref:"main"}}],status:"completed",conclusion:"success"};
const copy=x=>JSON.parse(JSON.stringify(x));
function fixture(mut={}){
 let reads=0,mergeCalls=0;
 const obj=copy({pr,branch:{commit:{sha:base}},workflow:{id:5,path:run.path,state:"active"},runs:[run],jobs});
 Object.assign(obj,mut);
 const page=(key,arr,count)=>({total_count:count??arr.length,[key]:arr});
 const api=p=>{
  reads++;
  if(p.endsWith("/pulls/701"))return copy(obj.pr);
  if(p.endsWith("/branches/main"))return {commit:{sha:obj.moveBaseAt&&reads>=obj.moveBaseAt?other:obj.branch.commit.sha}};
  if(p.endsWith("/workflows/memory-check.yml"))return copy(obj.workflow);
  if(p.includes("/workflows/5/runs?"))return page("workflow_runs",copy(obj.runs),obj.runCount);
  if(p.includes("/runs/10/attempts/1/jobs?"))return page("jobs",copy(obj.jobs),obj.jobCount);
  if(p.endsWith("/workflows/layout-guard.yml"))return {id:6,path:".github/workflows/layout-guard.yml",state:"active"};
  if(p.includes("/workflows/6/runs?"))return page("workflow_runs",[{...copy(run),id:11,workflow_id:6,path:".github/workflows/layout-guard.yml"}]);
  if(p.includes("/runs/11/attempts/1/jobs?"))return page("jobs",[{name:"guard",status:"completed",conclusion:"success",steps:[{...step("Run layout guard (quick matrix, all sites present in this repo)"),conclusion:obj.layoutSkipped?"skipped":"success"}]}]);
  throw Error("unexpected API "+p);
 };
 const merge=o=>{mergeCalls++;assert.equal(o.head,head);assert.equal(o.base,base);return {merged:true,sha:other}};
 return {api,merge,reads:()=>reads,merges:()=>mergeCalls};
}
test("read-only exact head/base success does not merge",()=>{const f=fixture();const r=execute(f.api,input,f.merge);assert.equal(r.action,"read-only preflight");assert.equal(r.checks[0].run,10);assert.equal(f.merges(),0);});
for(const [name,mut] of [
 ["historical red check",{runs:[{...run,conclusion:"failure"}]}],
 ["pending check",{runs:[{...run,status:"in_progress",conclusion:null}]}],
 ["cancelled check",{runs:[{...run,conclusion:"cancelled"}]}],
 ["missing check",{runs:[]}],
 ["old success cannot hide newer failure",{runs:[run,{...run,id:12,run_number:9,conclusion:"failure"}]}],
 ["old success cannot hide newer rerun",{runs:[run,{...run,run_attempt:2,status:"queued",conclusion:null}]}],
 ["stale tested base",{runs:[{...run,pull_requests:[{...run.pull_requests[0],base:{ref:"main",sha:other}}]}]}],
 ["unassociated run",{runs:[{...run,pull_requests:[]}]}],
 ["wrong PR",{runs:[{...run,pull_requests:[{...run.pull_requests[0],number:702}]}]}],
 ["wrong tested head",{runs:[{...run,head_sha:other}]}],
 ["wrong workflow identity",{runs:[{...run,workflow_id:6}]}],
 ["wrong event",{runs:[{...run,event:"push"}]}],
 ["inactive workflow",{workflow:{id:5,path:run.path,state:"disabled_manually"}}],
 ["truncated runs",{runCount:101}],
 ["no jobs",{jobs:[]}],
 ["truncated jobs",{jobCount:101}],
 ["skipped memory test",{jobs:[{...jobs[0],steps:[{...jobs[0].steps[0],conclusion:"skipped"},jobs[0].steps[1]]}]}],
 ["skipped checker",{jobs:[{...jobs[0],steps:[jobs[0].steps[0],{...jobs[0].steps[1],conclusion:"skipped"}]}]}],
 ["wrong current main",{branch:{commit:{sha:other}}}],
 ["stale reviewed head",{pr:{...pr,head:{...pr.head,sha:other}}}],
 ["unresolved mergeability",{pr:{...pr,mergeable:null}}],
 ["draft",{pr:{...pr,draft:true}}],
 ["closed PR",{pr:{...pr,state:"closed"}}],
 ["fork head",{pr:{...pr,head:{...pr.head,repo:{full_name:"different/repo"}}}}],
 ["base moved during check",{moveBaseAt:7}],
 ["base moved during final merge recheck",{moveBaseAt:9}],
]){
 test("fail closed: "+name,()=>{const f=fixture(mut);assert.throws(()=>execute(f.api,{...input,merge:true,reviewedScope:true},f.merge));assert.equal(f.merges(),0);});
}
test("merge without explicit scope review cannot write",()=>{const f=fixture();assert.throws(()=>execute(f.api,{...input,merge:true},f.merge));assert.equal(f.reads(),0);assert.equal(f.merges(),0);});
test("required layout must actually run browser step",()=>{const f=fixture({layoutSkipped:true});assert.throws(()=>execute(f.api,{...input,require:["layout-guard.yml"],merge:true,reviewedScope:true},f.merge));assert.equal(f.merges(),0);});
test("additional required workflow identity checked and duplicate requirements deduplicated",()=>{const f=fixture();const r=execute(f.api,{...input,require:["layout-guard.yml","memory-check.yml","layout-guard.yml"]},f.merge);assert.equal(r.checks.length,2);assert.equal(f.merges(),0);});
test("approved mocked squash merge uses exact head and current base once",()=>{const f=fixture();const r=execute(f.api,{...input,merge:true,reviewedScope:true},f.merge);assert.equal(r.action,"squash merged");assert.equal(f.merges(),1);});
test("GitHub rejection is never reported merged",()=>{const f=fixture();assert.throws(()=>execute(f.api,{...input,merge:true,reviewedScope:true},()=>({merged:false})));});
test("arguments require full identities and reject unsafe workflow names",()=>{assert.deepEqual(parse(["701","--head",head,"--base",base,"--require","layout-guard.yml"]),{...input,require:["layout-guard.yml"]});assert.throws(()=>parse(["701","--head","a","--base",base]));assert.throws(()=>parse(["701","--head",head,"--base",base,"--require","../bad.yml"]));});
