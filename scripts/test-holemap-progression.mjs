// Exercise the exact shared map helper and verify that counts alone cannot emit light-removal advice.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../mc_v3/site/holemap.js',import.meta.url),'utf8');
const lines=['scoreSlots','scoreProgress','pulls'].map(name=>{
  const a=src.split('\n').filter(l=>l.startsWith('function '+name+'('));
  assert.equal(a.length,1,name);return a[0];
});
const c=vm.createContext({});vm.runInContext(lines.join('\n'),c,{timeout:1000});
let checks=0;
const slot=(filled,n=18)=>Array.from({length:n},(_,i)=>filled.includes(i)?'3':'');
function verify(s,n,state,next){const o=c.scoreProgress(s,n);assert.equal(o.state,state);assert.equal(o.next,next);checks+=2}
verify(slot([0,1,2]),18,'next-score-slot',3);
verify(slot([8,9,10]),18,'next-score-slot',11);
verify(slot([16,17,0,1]),18,'next-score-slot',2);
verify(slot([17]),18,'next-score-slot',0);
verify(slot([0,2]),18,'unknown',null);
verify(slot([0,1,5,6]),18,'unknown',null);
verify(slot([]),18,'unknown',null);
verify(slot([...Array(18).keys()]),18,'finished',null);
verify([3,4,null,null],4,'next-score-slot',2);
verify([3,0,'',null],4,'unknown',null);
verify(['3','bad','',''],4,'unknown',null);
verify(['3','',''],4,'unknown',null);
verify(['3','',undefined,''],4,'unknown',null);
verify(['3','','',''],0,'unknown',null);
for(const count of [0,1,9,17,18]){
  assert.equal(c.pulls({i:0,n:1,pk:2,bk:18,cards:[count,count]}),null);checks++;
}
assert.match(src,/M\.scoreProgress=scoreProgress/);
assert.doesNotMatch(src,/function waiting\(n\)/);
checks+=2;
console.log('Explicit score-slot and fail-closed light advice: '+checks+' assertions passed.');
