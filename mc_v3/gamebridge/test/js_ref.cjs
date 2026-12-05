// Runs the real PAD.play() from mc_v3/site/arcade.js over a scenario file.
const fs=require('fs');
const src=fs.readFileSync(__dirname+'/../../site/arcade.js','utf8');
const a=src.indexOf(' function play(sl,gs,c,p,e,dt){'),b=src.indexOf(' function menuA(');
if(a<0||b<0)throw new Error('play() not found in arcade.js');
const d0=src.indexOf(' function dirOf(c)'),d1=src.indexOf('\n',d0);
if(d0<0)throw new Error('dirOf() not found');
const body=src.slice(d0,d1)+'\n'+src.slice(a,b);
const NAMES=['','snake','pong','breakout','tetris','flappy','snake2','tetris2','breakout2','flappy2','invaders','invaders2','frogger','maze','moto','racer','four','dino','tron','hockey','putt','lander'];
let NOW=0,S={},playId=0,LT=true,out=[];const sts=[{},{}];
const Date={now:()=>NOW};
function gname(){return NAMES[S.g]||''}
function sendAs(sl,o,x){out.push(x)}
const play=eval('(function(){'+body+';return play})()');
const lines=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
const res=[];let prev=[null,null];let lastG=-1;
for(const ln of lines){const v=ln.split(' ');const t=+v[0],dt=+v[1],sl=+v[2],gs=+v[3];
 S={s:+v[4],g:+v[5],n:+v[6],l:+v[7]};playId=+v[8];
 const c={b:v.slice(11,28).map(x=>x==='1'),x:+v[9],y:+v[10]};
 if(S.g!==lastG){prev=[null,null];sts[0]={};sts[1]={};lastG=S.g}
 const p=prev[sl]||c;prev[sl]=c;NOW=t;out=[];
 const e=i=>c.b[i]&&!p.b[i];
 play(sl,gs,c,p,e,dt);res.push(out.join(','))}
process.stdout.write(res.join('\n')+'\n');
