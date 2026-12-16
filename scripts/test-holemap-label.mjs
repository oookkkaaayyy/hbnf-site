// Scope: exact parity with the 2026-12-15 live edge nm() guard.
// Synthetic distances, not recovered live coordinates. Does not establish full map or identity correctness.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../mc_v3/site/holemap.js',import.meta.url),'utf8');
const functions=['mdist','nm','nm2'].map(name=>{
  const rows=source.split('\n').filter(line=>line.startsWith('function '+name+'('));
  assert.equal(rows.length,1,'expected exactly one '+name);
  return rows[0];
}).join('\n');
const pairs=[
  ['Main 11','Basket 11','Basket 12'],
  ['Short 9','Basket 9','Practice 1'],
  ['Short 15','Basket 1','Basket 8'],
  ['Short 17','Basket 17','Basket 6']
];
const point=m=>[m/111320,0];
function fixture(pad,wrong,right,distance){
  const HBD={K:['tee|variant','other|variant'],h:{old:[0,0],target:[1,1]},n:[point(distance),point(0)],S:{old:[pad+' to '+wrong],target:['Other pad to '+right]}};
  const ctx=vm.createContext({window:{HBD},index:()=>({'tee|variant':[{id:'old',b:HBD.n[0]}]})});
  vm.runInContext(functions,ctx,{timeout:1000});
  const h={hid:'tee',tid:'variant',basket:point(0)};
  return {catalog:ctx.nm(h),fallback:ctx.nm2(h)};
}
for(const [pad,wrong,right] of pairs){
  const x=fixture(pad,wrong,right,20);
  assert.equal(x.catalog,'',pad+' distant historical match rejected');
  assert.ok(x.fallback.endsWith(' to '+right),pad+' fallback basket');
  for(const d of [0,7.9])assert.equal(fixture(pad,wrong,right,d).catalog,pad+' to '+wrong);
  for(const d of [8.1,44,46])assert.equal(fixture(pad,wrong,right,d).catalog,'');
}
console.log('Hole-label guard: 28 synthetic assertions passed (four December 15 label pairs; close/distant matches and fallback).');
