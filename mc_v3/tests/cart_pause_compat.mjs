// Exact candidate source, mocked DOM and clock; no device or network calls.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const s=fs.readFileSync(new URL('../site/arcade.js',import.meta.url),'utf8');
const start=s.indexOf('function cartCanPause()'),end=s.indexOf('\n/* gesture marks',start);
assert.ok(start>=0&&end>start);
const fragment=s.slice(start,end);
const run=new Function(fragment+`
var L=null,S={s:3},SURF={},cartPauseRequested=false,cartPausePendingUntil=0,cartResumePendingUntil=0,commands=[],sheet=null,t=1000;var Date={now:()=>t},document={getElementById:id=>id==='pz'?sheet:null};function send(o,x){commands.push([o,x])}function toast(x){commands.push(['toast',x])}
function reset(z){S={s:3};if(z!==undefined)S.z=z;sheet=null;commands=[];cartPauseRequested=false;cartPausePendingUntil=0;cartResumePendingUntil=0;}
function mockSheet(){sheet={parentNode:{removeChild:()=>{sheet=null}}}}
var results=[];function ok(name,c){if(!c)throw Error(name);results.push(name)}
reset();ok('g164 no pause protocol',!cartCanPause());mockSheet();syncCartPause();ok('old firmware quit sheet survives poll',!!sheet&&commands.length===0);pauseClose({type:'click'});ok('old firmware close sends no pause',!sheet&&commands.length===0);
reset(0);ok('g165 supports pause even when unpaused',cartCanPause());mockSheet();cartPauseRequested=true;cartPausePendingUntil=t+3000;syncCartPause();ok('pending pause sheet retained',!!sheet&&commands.length===0);S.z=1;syncCartPause();ok('pause ack clears pending',!!sheet&&cartPausePendingUntil===0);
pauseClose({type:'click'});ok('Resume sends explicit p=0 even from event handler',commands.length===1&&commands[0][1]==='p=0'&&!sheet);syncCartPause();ok('stale paused poll does not reopen',!sheet);S.z=0;syncCartPause();ok('resume ack clears hold',cartResumePendingUntil===0);
reset(0);mockSheet();cartPauseRequested=true;cartPausePendingUntil=t-1;syncCartPause();ok('timeout closes sheet without claiming paused',!sheet&&commands[0][0]==='toast');
reset(1);mockSheet();cartPauseRequested=true;pauseClose(true);ok('cart-origin close does not send resume',commands.length===0);
return results;`);
const results=run();assert.equal(results.length,11);for(const r of results) console.log('PASS',r);
