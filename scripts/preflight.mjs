#!/usr/bin/env node
// Quiet pre-PR gate for every client. One line per check; full output only for a failure. No network except `git fetch` of main.
//   npm run preflight            compare the branch with origin/main
//   npm run preflight -- --base <ref>
import {execFileSync,spawnSync} from 'node:child_process';
const args=process.argv.slice(2);const bi=args.indexOf('--base');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
try{execFileSync('git',['fetch','-q','origin','main'],{stdio:'ignore'})}catch{}
const ref=bi>=0?args[bi+1]:'origin/main';
let base;try{base=git('merge-base',ref,'HEAD')}catch{console.error('preflight: cannot find merge base with '+ref);process.exit(2)}
const changed=git('diff','--name-only',base,'HEAD').split('\n').filter(Boolean);
const dirty=git('status','--porcelain');
const checks=[
  ['records (LEDGER, SESSION_LOG, index, append-only, caps)',['node',['scripts/memory_check.cjs',base,'HEAD']]],
  ['context packs (required owner text, continuation records, size budget)',['node',['scripts/ctx.mjs','verify']]],
  ['whitespace and conflict markers',['git',['diff','--check',base,'HEAD']]],
  ...changed.filter(f=>/\.(m?js|cjs)$/.test(f)&&!/(^|\/)dist\//.test(f)).map(f=>['syntax '+f,['node',['--check',f]]])
];
let bad=0;
if(dirty)console.log('note  uncommitted changes are not part of this check');
for(const [name,[cmd,a]] of checks){
  const r=spawnSync(cmd,a,{encoding:'utf8'});
  if(r.status===0)console.log('ok    '+name);
  else{bad++;console.log('FAIL  '+name);process.stdout.write(((r.stdout||'')+(r.stderr||'')).split('\n').slice(0,25).map(l=>'      '+l).join('\n')+'\n')}
}
console.log(bad?'preflight failed ('+bad+')':'preflight passed ('+changed.length+' files changed since '+base.slice(0,7)+')');
process.exit(bad?1:0);
