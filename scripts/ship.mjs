#!/usr/bin/env node
// One command from committed branch to merged main, for any repository. The waiting happens in this process, not in an AI turn.
//   node <path>/scripts/ship.mjs --title "..." [--body "..."] [--test "<command>"] [--no-merge]
// Run it from inside the repository being shipped. Order: local gate, push, PR (reused if open), wait for checks, squash merge.
// Local gate: `npm run preflight` when the repo has it, plus --test. Repos without CI need one of the two, or nothing ships.
// Any failure stops with the reason and leaves the branch and PR as they are. No retries of a merge.
import {execFileSync,spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
const a=process.argv.slice(2);const opt=n=>{const i=a.indexOf('--'+n);return i>=0?a[i+1]:''};
const die=m=>{console.error('NOT SHIPPED: '+m);process.exit(1)};
const git=(...x)=>execFileSync('git',x,{encoding:'utf8'}).trim();
const api=(...x)=>{const r=spawnSync('gh',['api',...x],{encoding:'utf8',maxBuffer:1<<26});if(r.status!==0)throw Error((r.stderr||r.stdout).trim().slice(0,300));return r.stdout.trim()?JSON.parse(r.stdout):{}};
const sleep=s=>new Promise(r=>setTimeout(r,s*1000));
const title=opt('title');if(!title)die('--title is required');
process.chdir(git('rev-parse','--show-toplevel'));
const branch=git('rev-parse','--abbrev-ref','HEAD');
if(['main','master','HEAD'].includes(branch))die('commit on a branch, not on '+branch);
if(git('status','--porcelain'))die('uncommitted changes; commit or stash them first');
const m=git('remote','get-url','origin').match(/github\.com[:/]([^/]+)\/([^/]+?)(\.git)?$/)||git('remote','get-url','origin').match(/([^/:]+)\/([^/]+?)(\.git)?$/);
const repo=m[1]+'/'+m[2],owner=m[1];
const pkg=existsSync('package.json')?JSON.parse(readFileSync('package.json','utf8')):{};
const gates=[];if(pkg.scripts?.preflight)gates.push('npm run -s preflight');if(opt('test'))gates.push(opt('test'));
for(const g of gates){const r=spawnSync('bash',['-c',g],{encoding:'utf8',maxBuffer:1<<26});if(r.status!==0)die(g+' failed\n'+(r.stdout+r.stderr).trim().split('\n').slice(-25).join('\n'))}
const ci=existsSync('.github/workflows')&&spawnSync('grep',['-rlE','^  pull_request:','.github/workflows'],{encoding:'utf8'}).stdout.trim()!=='';
if(!ci&&!gates.length)die('this repo has no pull-request checks; pass --test "<command>"');
const sha=git('rev-parse','HEAD');
try{execFileSync('git',['-c','push.negotiate=true','push','-q','-u','origin',branch],{stdio:['ignore','ignore','pipe']})}catch(e){die('push failed: '+String(e.stderr).trim().slice(-300))}
try{
  let pr=api(`repos/${repo}/pulls?state=open&head=${owner}:${encodeURIComponent(branch)}`)[0];
  if(!pr)pr=api(`repos/${repo}/pulls`,'-X','POST','-f','title='+title,'-f','head='+branch,'-f','base=main','-f','body='+(opt('body')||title));
  if(ci){
    const t0=Date.now();
    for(;;){
      const runs=api(`repos/${repo}/commits/${sha}/check-runs?per_page=100`).check_runs.filter(r=>r.name!=='automerge');
      const bad=runs.filter(r=>r.status==='completed'&&!['success','neutral','skipped'].includes(r.conclusion));
      if(bad.length)die(`PR #${pr.number}: ${bad.map(r=>r.name+' '+r.conclusion+' '+r.html_url).join('; ')}`);
      if(runs.length&&runs.every(r=>r.status==='completed'))break;
      const s=(Date.now()-t0)/1000;if(!runs.length&&s>180)die(`PR #${pr.number}: no checks started within 3 minutes`);if(s>1500)die(`PR #${pr.number}: checks still running after 25 minutes`);
      await sleep(8);
    }
  }
  if(a.includes('--no-merge')){console.log(`READY: ${repo} PR #${pr.number}, checks green, not merged`);process.exit(0)}
  const r=api(`repos/${repo}/pulls/${pr.number}/merge`,'-X','PUT','-f','merge_method=squash','-f','sha='+sha);
  console.log(`SHIPPED: ${repo} PR #${pr.number} merged as ${r.sha.slice(0,7)}`);
  spawnSync('gh',['api','-X','DELETE',`repos/${repo}/git/refs/heads/${branch}`]);
}catch(e){die(e.message)}
