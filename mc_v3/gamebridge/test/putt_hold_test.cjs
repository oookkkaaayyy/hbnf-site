
const assert=require('node:assert/strict');
const fs=require('fs');
const src=fs.readFileSync(__dirname+'/../../site/arcade.js','utf8');
const a=src.indexOf(' function play(sl,gs,c,p,e,dt){'),b=src.indexOf(' function menuA(');
const d0=src.indexOf(' function dirOf(c)'),d1=src.indexOf('\n',d0);
const body=src.slice(d0,d1)+'\n'+src.slice(a,b);
const NAMES=['','snake','pong','breakout','tetris','flappy','snake2','tetris2','breakout2','flappy2','invaders','invaders2','frogger','maze','moto','racer','four','dino','tron','hockey','putt','lander'];
let NOW=0,S={s:3,g:20,n:1,l:1},playId=1,out=[],sts=[{},{}];
const Date={now:()=>NOW};function gname(){return NAMES[S.g]}function sendAs(sl,o,x){out.push(x)}
const play=eval('(function(){'+body+';return play})()');
function frame(t,pressed){const p=frame.prev||{b:Array(17).fill(false),x:0,y:0},c={b:Array(17).fill(false),x:0,y:0};c.b[0]=pressed;NOW=t;out=[];play(0,0,c,p, i=>c.b[i]&&!p.b[i],1/60);frame.prev=c;return out.slice()}
assert.deepEqual(frame(0,false),[]);
assert(frame(0,false).length===0);
assert.deepEqual(frame(100,true),['v=1280']);
assert.deepEqual(frame(340,true),['v=1290']);
assert.deepEqual(frame(580,false),['d=x&v=1300']);
assert.deepEqual(frame(600,false),[]);
assert(src.includes("Hold A to build speed, release to putt"));
assert(src.includes("Hold A to build putt speed, then release"));
console.log('putt hold/release: zero charge, 10/63 at 240ms, release fires once; copy verified');
