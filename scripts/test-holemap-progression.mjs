// Exercise the exact shared map helpers: score-slot progression, and the basket
// pull-safety logic that replaces the fail-closed stub from #1005. Tee pads are
// semi-permanent markers now, never placed or collected, so pulls() only ever
// evaluates a basket (x.bk); x.pk is accepted but ignored.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../mc_v3/site/holemap.js',import.meta.url),'utf8');
const singleLine=(name)=>{
  const a=src.split('\n').filter(l=>l.startsWith('function '+name+'('));
  assert.equal(a.length,1,name);return a[0];
};
const block=(name,stopAt)=>{
  const lines=src.split('\n');
  const start=lines.findIndex(l=>l.startsWith('function '+name+'('));
  assert.notEqual(start,-1,name);
  const stop=lines.findIndex((l,i)=>i>start&&l.startsWith('function '+stopAt+'('));
  assert.notEqual(stop,-1,name+' end');
  return lines.slice(start,stop).join('\n');
};
const lines=[singleLine('scoreSlots'),singleLine('scoreProgress'),block('physicalClear','pulls'),block('pulls','det')];
const c=vm.createContext({M:{},document:{createDocumentFragment(){return{kids:[],appendChild(k){this.kids.push(k)}}}},cell:(lab,val,unit,sub,col)=>({lab:lab,val:val,unit:unit,sub:sub,col:col})});
vm.runInContext(lines.join('\n'),c,{timeout:1000});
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

// pulls()/physicalClear(): fail closed on every form of missing or unusable evidence --
// no feed at all, round not live/glow, round already done, a card whose own slot array
// cannot be read, and a feed whose n does not match the layout actually on screen.
function setM(extra){Object.assign(c.M,{glow:true,done:false,cards:null,L:{holes:[0,1,2,3,4]}},extra)}
setM({cards:null});assert.equal(c.pulls({i:0,n:1,pk:3,bk:0}),null);checks++;
setM({glow:false,cards:{n:5,teams:[{nm:'A',scores:['3','3','3','3','3']}]}});assert.equal(c.pulls({i:0,n:1,pk:3,bk:0}),null);checks++;
setM({done:true,cards:{n:5,teams:[{nm:'A',scores:['3','3','3','3','3']}]}});assert.equal(c.pulls({i:0,n:1,pk:3,bk:0}),null);checks++;
setM({cards:{n:5,teams:[{nm:'A',scores:['3','3','',3,3]}]}});assert.equal(c.pulls({i:2,n:3,pk:0,bk:0}),null,'unscored own hole blocks it');checks++;
setM({cards:{n:5,teams:[{nm:'A',scores:['bad','3','3','3','3']}]}});assert.equal(c.pulls({i:0,n:1,pk:0,bk:0}),null,'malformed card fails closed');checks++;
setM({cards:{n:7,teams:[{nm:'A',scores:['3','3','3','3','3','3','3']}]}});assert.equal(c.pulls({i:0,n:1,pk:0,bk:0}),null,'feed n must match the live layout');checks++;

// tee pads are semi-permanent now: pulls() never looks at x.pk at all, so an
// otherwise-identical hole with a pad still owed elsewhere gives the same answer
// as one with no pad sharing.
setM({cards:{n:5,teams:[{nm:'A',scores:['3','3','3','','']},{nm:'B',scores:['3','3','3','3','']}]}});
assert.equal(c.pulls({i:2,n:3,pk:5,bk:0}).kids.length,1,'B has not scored the hole pk points to, but pk is never consulted');checks++;

// real-shaped, correct basket data: a basket shared with another layout hole (x.bk,
// 1-indexed, from rows()) is only ever reported clear once every team has an accepted
// score at both this hole and the other hole sharing it; a basket with no sharing
// partner (bk === 0) needs only this hole cleared by every team.
setM({cards:{n:5,teams:[{nm:'A',scores:['3','3','3','','']},{nm:'B',scores:['3','3','3','3','']}]}});
assert.equal(c.pulls({i:2,n:3,pk:0,bk:5}),null,'basket still shared with B\'s unscored hole 5');checks++;
setM({cards:{n:5,teams:[{nm:'A',scores:['3','3','3','3','']},{nm:'B',scores:['3','3','3','3','']}]}});
assert.equal(c.pulls({i:2,n:3,pk:0,bk:4}).kids.length,1,'both teams clear of hole 3 and the shared hole 4 basket');checks++;
setM({cards:{n:5,teams:[{nm:'A',scores:['3','3','3','3','3']},{nm:'B',scores:['3','3','3','3','3']}]}});
assert.equal(c.pulls({i:2,n:3,pk:0,bk:0}).kids.length,1,'an unshared basket is clear once every team has played it');checks++;

assert.match(src,/M\.scoreProgress=scoreProgress/);
assert.doesNotMatch(src,/function pulls\(x\)\{return null\}/,'the fail-closed-forever stub must be replaced, not left in place');
checks+=2;
console.log('Explicit score-slot progression and event-bound pad/basket pull safety: '+checks+' assertions passed.');
