"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {execute,parse,auditMainPush,parsePushRange}=require("./aks_merge_gate.cjs");
const repo="oookkkaaayyy/hbnf-site",head="a".repeat(40),base="b".repeat(40),other="c".repeat(40);
const input={pr:701,head,base,require:[],merge:false,reviewedScope:false};
const step=name=>({name,status:"completed",conclusion:"success"});
const jobs=[{name:"check",status:"completed",conclusion:"success",steps:[step("Memory check regression tests"),step("Records updated, new files indexed, history append-only, LEDGER under cap")]}];
const pr={number:701,state:"open",draft:false,merged:false,mergeable:true,head:{sha:head,repo:{full_name:repo}},base:{sha:base,ref:"main",repo:{full_name:repo}}};
const run={display_title:"AKS pr=701 base="+base+" head="+head,created_at:"2026-12-06T20:00:00Z",updated_at:"2026-12-06T20:01:00Z",id:10,workflow_id:5,path:".github/workflows/memory-check.yml",run_number:8,run_attempt:1,event:"pull_request",head_sha:head,pull_requests:[{number:701,head:{sha:head},base:{sha:base,ref:"main"}}],status:"completed",conclusion:"success"};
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
 ["wrong event identity receipt",{runs:[{...run,display_title:"AKS wrong base"}]}],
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

const commit="d".repeat(40),mergedAt="2026-12-06T20:02:00Z";
const mergedPR={...pr,state:"closed",merged:true,merge_commit_sha:commit,merged_at:mergedAt};
const entry={commit,parent:base};
function auditFixture({prs=[mergedPR],runs=[{...run,pull_requests:[]}],badJobs=false}={}){
 const f=fixture({runs,jobs:badJobs?[]:jobs});
 return p=>p.includes("/commits/"+commit+"/pulls?")?copy(prs):f.api(p);
}
test("post-push exact PR and prior green receipt passes even when run association was cleared",()=>{
 const r=auditMainPush(auditFixture(),[entry]);assert.equal(r[0].passed,true);assert.equal(r[0].pr,701);
});
for(const [name,opts] of [
 ["direct push even with valid record contents",{prs:[]}],
 ["wrong merge commit",{prs:[{...mergedPR,merge_commit_sha:other}]}],
 ["stale merge base",{prs:[{...mergedPR,base:{...pr.base,sha:other}}]}],
 ["ambiguous merge association",{prs:[mergedPR,{...mergedPR,number:702}]}],
 ["red before merge",{runs:[{...run,pull_requests:[],conclusion:"failure"}]}],
 ["late success cannot excuse pre-merge red",{runs:[{...run,pull_requests:[],conclusion:"failure"},{...run,id:12,run_number:9,created_at:"2026-12-06T20:03:00Z",updated_at:"2026-12-06T20:04:00Z"}]}],
 ["rerun completed after merge cannot prove prior green",{runs:[{...run,pull_requests:[],run_attempt:2,updated_at:"2026-12-06T20:03:00Z"}]}],
 ["same-second completion cannot establish order",{runs:[{...run,pull_requests:[],updated_at:mergedAt}]}],
 ["old CI title without event refs",{runs:[{...run,pull_requests:[],display_title:"old PR title"}]}],
 ["no checker job evidence",{badJobs:true}],
])test("post-push detection: "+name,()=>assert.equal(auditMainPush(auditFixture(opts),[entry])[0].passed,false));
test("first-parent chain is exact; rejects discontinuous or wrong final commit",()=>{
 assert.deepEqual(parsePushRange(base,commit,commit+" "+base+"\n"),[entry]);
 assert.throws(()=>parsePushRange(base,commit,commit+" "+other+"\n"));
 assert.throws(()=>parsePushRange(base,other,commit+" "+base+"\n"));
});
test("existing workflow provides durable event ref title and post-push audit",()=>{
 const w=require("node:fs").readFileSync(require("node:path").join(__dirname,"../.github/workflows/memory-check.yml"),"utf8");
 assert.ok(w.includes("run-name: 'AKS pr="));assert.ok(w.includes("github.event.pull_request.base.sha || github.event.before"));
 assert.ok(w.includes("github.event.pull_request.head.sha || github.sha"));
 assert.match(w,/actions: read/);assert.match(w,/pull-requests: read/);
 assert.ok(w.includes('node scripts/aks_merge_gate.cjs --audit-main-push "$PUSH_BASE" "$PUSH_HEAD"'));
});
