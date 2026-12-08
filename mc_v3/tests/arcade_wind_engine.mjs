// Exact browser-engine wind export, seeded direction, and gameplay regression.
// node mc_v3/tests/arcade_wind_engine.mjs [previous-engine.js]
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const file=new URL('../site/phone/engine.js',import.meta.url);
async function engine(path){const window={};vm.runInNewContext(fs.readFileSync(path,'utf8'),{window});const {instance:{exports:x}}=await WebAssembly.instantiate(Buffer.from(window.HBNF_ENGINE.b64,'base64'),{});x.__wasm_call_ctors();return x}
function cmd(x,t,o,q={},cid=123){x.clear();let m=new Uint8Array(x.memory.buffer);q={...q,o};['o','g','d','p','t','s','e','h','v'].forEach((k,i)=>{if(q[k]!=null)m.set(Buffer.from(String(q[k])),x.arg(i))});let p=x.cmd(cid,t);m=new Uint8Array(x.memory.buffer);return JSON.parse(Buffer.from(m.slice(p,m.indexOf(0,p))).toString())}
function frame(x,t){return new Uint8Array(x.memory.buffer,x.frame(t),2048).slice()}
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s>>>0}}
function expected(seed,k){const f=rng(seed);let v=0;for(let i=2;i<=k;i++){const max=i<5?2:i<8?3:4;v=(1+f()%max)*(f()&1?1:-1)}return v}
const seen=new Set();let putts=0;
for(const seed of [1,2,3,7,42,12345,0xabcdef,0xffffffff]){
 const x=await engine(file);assert.equal(x.putt_wind(),127);let t=1000;cmd(x,t,'open',{g:'putt',s:1,e:seed});assert.equal(x.putt_wind(),127);for(let i=0;i<50;i++){t+=100;frame(x,t)}
 for(let i=0;i<10;i++){let j=cmd(x,t,'st');assert.equal(j.s,3);assert.equal(j.x,i);const w=x.putt_wind();assert.equal(w,expected(seed,i),`seed ${seed}, putt ${i+1}`);seen.add(w);putts++;cmd(x,t,'in',{d:'x',v:20*64+25});for(let k=0;k<30;k++){t+=100;frame(x,t)}}
 assert.equal(x.putt_wind(),127);
}
assert.ok(seen.has(-1)&&seen.has(1)&&seen.has(0));console.log(`PASS actual WASM: ${putts} seeded putts, signed wind values ${[...seen].sort((a,b)=>a-b).join(',')}, idle/countdown/game-over sentinel`);
if(process.argv[2]){
 let n=0;
 for(const g of ['snake','pong','breakout','tetris','invaders','frogger','maze','racer','flappy','four','dino','tron','hockey','putt','lander']){
  const a=await engine(process.argv[2]),b=await engine(file);let t=1000;
  function both(o,q={}){assert.deepEqual(cmd(a,t,o,q),cmd(b,t,o,q),`${g} ${o}`)}
  both('open',{g,s:1,e:123456});
  for(let i=0;i<140;i++){t+=100;if(i%6===0)both('in',{d:['u','r','d','l','x'][Math.floor(i/6)%5],v:1300,t:12,h:16});assert.deepEqual(frame(a,t),frame(b,t),`${g} frame ${i}`);n++;if(i%10===0)both('st')}
 }
 console.log(`PASS previous vs candidate: ${n} identical rendered frames across all 15 games, exact status/command parity`);
}
