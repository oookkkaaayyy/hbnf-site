#!/usr/bin/env node
"use strict";
// Reviewer-side guard for this private repository. No network writes unless --merge
// AND --reviewed-scope are explicit. GitHub Free cannot atomically lock the base.
const {execFileSync}=require("node:child_process");
const REPO="oookkkaaayyy/hbnf-site", ROOT="repos/"+REPO;
const MEMORY="memory-check.yml";
const fail=m=>{throw new Error(m);};
const need=(ok,m)=>{if(!ok)fail(m);};
const sha=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const workflowFile=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9._-]*\.ya?ml$/.test(x);
function validateArgs(o){
 need(positive(o.pr)&&sha(o.head)&&sha(o.base),"Require PR number and full reviewed head/base SHAs.");
 need(Array.isArray(o.require)&&o.require.every(workflowFile),"Invalid additional workflow filename.");
 need(!o.merge||o.reviewedScope===true,"Merge requires explicit --reviewed-scope (all applicable checks and authority reviewed).");
}
function identity(api,o){
 const p=api(ROOT+"/pulls/"+o.pr), b=api(ROOT+"/branches/main");
 need(p.number===o.pr&&p.state==="open"&&p.draft===false&&p.merged===false&&p.mergeable===true,"PR must be open, non-draft, unmerged and explicitly mergeable.");
 need(p.base?.ref==="main"&&p.base?.repo?.full_name===REPO&&p.head?.repo?.full_name===REPO,"Wrong repository or base branch.");
 need(p.head.sha===o.head&&p.base.sha===o.base&&b.commit?.sha===o.base,"Reviewed head or base changed; reconcile and obtain current exact-head CI.");
 return p;
}
function completePage(response,key){
 const a=response?.[key];
 need(Array.isArray(a)&&Number.isSafeInteger(response.total_count)&&response.total_count===a.length,"Incomplete or malformed "+key+" page; stop instead of accepting partial evidence.");
 return a;
}
function checkWorkflow(api,o,file){
 const expectedPath=".github/workflows/"+file;
 const w=api(ROOT+"/actions/workflows/"+encodeURIComponent(file));
 need(positive(w.id)&&w.state==="active"&&w.path===expectedPath,"Required workflow unavailable/inactive: "+file);
 const runs=completePage(api(ROOT+"/actions/workflows/"+w.id+"/runs?event=pull_request&head_sha="+o.head+"&per_page=100"),"workflow_runs");
 need(runs.length>0,"Required workflow missing for exact head: "+file);
 need(runs.every(r=>positive(r.id)&&positive(r.run_number)&&positive(r.run_attempt)),"Malformed workflow run identity: "+file);
 // Never fall back to an older success if the newest run is pending, failed or stale.
 const r=runs.slice().sort((a,b)=>b.run_number-a.run_number||b.run_attempt-a.run_attempt||b.id-a.id)[0];
 need(r.workflow_id===w.id&&r.path===expectedPath&&r.event==="pull_request"&&r.head_sha===o.head,"Workflow identity mismatch: "+file);
 need(Array.isArray(r.pull_requests)&&r.pull_requests.some(p=>p.number===o.pr&&p.head?.sha===o.head&&p.base?.sha===o.base&&p.base?.ref==="main"),"Workflow did not test the reviewed current PR/base: "+file);
 need(r.status==="completed"&&r.conclusion==="success","Latest exact-head workflow not successful: "+file+" ("+r.status+"/"+r.conclusion+")");
 const jobs=completePage(api(ROOT+"/actions/runs/"+r.id+"/attempts/"+r.run_attempt+"/jobs?per_page=100"),"jobs");
 need(jobs.length>0&&jobs.some(j=>j.status==="completed"&&j.conclusion==="success")&&jobs.every(j=>j.status==="completed"&&["success","skipped"].includes(j.conclusion)),"Required workflow jobs not successful: "+file);
 const passedStep=(job,name)=>Array.isArray(job.steps)&&job.steps.some(s=>s.name===name&&s.status==="completed"&&s.conclusion==="success");
 if(file===MEMORY){
  const checked=jobs.filter(j=>j.name==="check"&&j.conclusion==="success");
  need(checked.length===1&&passedStep(checked[0],"Memory check regression tests")&&passedStep(checked[0],"Records updated, new files indexed, history append-only, LEDGER under cap"),"Memory regression/check steps absent, skipped or unsuccessful.");
 }
 if(file==="layout-guard.yml"){
  need(jobs.some(j=>j.name==="guard"&&j.conclusion==="success"&&passedStep(j,"Run layout guard (quick matrix, all sites present in this repo)")),"Requested layout guard did not actually run its browser matrix.");
 }
 return {file,workflow:w.id,run:r.id,attempt:r.run_attempt,head:o.head,base:o.base};
}
function preflight(api,o){
 validateArgs(o);
 identity(api,o);
 const checks=[...new Set([MEMORY,...o.require])].map(file=>checkWorkflow(api,o,file));
 identity(api,o);
 return {repository:REPO,pr:o.pr,head:o.head,base:o.base,checks};
}
function execute(api,o,merge){
 const first=preflight(api,o);
 if(!o.merge)return {action:"read-only preflight",...first,scopeReviewed:o.reviewedScope===true};
 // Revalidate identity and newest run attempts immediately before the sole mutation.
 const second=preflight(api,o);
 need(JSON.stringify(first)===JSON.stringify(second),"Review evidence changed during merge preflight; stop.");
 need(typeof merge==="function","No merge adapter.");
 const result=merge(o);
 need(result?.merged===true,"GitHub did not confirm merge.");
 return {action:"squash merged",...second,mergeCommit:result.sha};
}
function parse(argv){
 const o={pr:Number(argv[0]),head:null,base:null,require:[],merge:false,reviewedScope:false};
 for(let i=1;i<argv.length;i++){
  const a=argv[i];
  if(a==="--head"&&!o.head)o.head=argv[++i];
  else if(a==="--base"&&!o.base)o.base=argv[++i];
  else if(a==="--require")o.require.push(argv[++i]);
  else if(a==="--merge"&&!o.merge)o.merge=true;
  else if(a==="--reviewed-scope"&&!o.reviewedScope)o.reviewedScope=true;
  else fail("Unknown/duplicate option: "+a);
 }
 validateArgs(o);return o;
}
function gh(path,args=[]){
 return JSON.parse(execFileSync("gh",["api","--hostname","github.com",path,...args],{encoding:"utf8",timeout:20000,maxBuffer:8*1024*1024,stdio:["ignore","pipe","pipe"]}));
}
if(require.main===module){
 try{
  const o=parse(process.argv.slice(2));
  const result=execute(p=>gh(p),o,opts=>gh(ROOT+"/pulls/"+opts.pr+"/merge",["--method","PUT","-f","sha="+opts.head,"-f","merge_method=squash"]));
  console.log(JSON.stringify(result,null,2));
  if(!o.merge)console.log("No write performed. Scope evidence and reviewer authority remain required.");
 }catch(e){console.error("STOP: "+e.message);process.exitCode=1;}
}
module.exports={execute,preflight,parse};
