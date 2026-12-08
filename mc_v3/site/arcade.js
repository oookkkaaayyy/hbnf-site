/* Arcade client: game picker, shared player profile, swipe controls, exit, results, leaderboards.
   Talks to the cart's /hbnf/g endpoint and (when online) to Supabase for names, scores and boards. */
(function(){
/* L: on-device engine (phone/local.js). Same client, same rules; only the transport and a few screens differ. */
var L=window.__arcadeLocal||null;
var PW=7,GPLAPS=3; /* Pong first to 7; Grand Prix 3 laps, no qualifying. Phone engine and cart firmware g164 match (2026-12-05) */
/* one profile for every site: me.js owns names, this file only reads it */
var ME=window.HBMe||{profile:function(){return{name:null,guest:true}},on:function(){},ready:function(f){f({})},device:function(f){f(DEV)},pick:function(){},refresh:function(){}};
var EL=(location.protocol==='https:'||location.hostname==='arcade.hbnightflyers.com'?location.origin+'/hbnf-cart':'http://192.168.77.10');
var SBU='https://hbnightflyers.com/_sb',SBK='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC';
var ICON={
snake:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 25h8a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h14"/><circle cx="26" cy="9" r="1.5" fill="currentColor"/></svg>',
pong:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 8v10M26 14v10"/><circle cx="16" cy="16" r="2" fill="currentColor" stroke="none"/></svg>',
breakout:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 7h6M14 7h6M23 7h4M5 12h4M12 12h8M23 12h4"/><circle cx="16" cy="19" r="1.8" fill="currentColor" stroke="none"/><path d="M11 26h10"/></svg>',
tetris:'<svg viewBox="0 0 32 32" fill="currentColor"><rect x="11" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/><rect x="18" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="21" width="7" height="7" rx="1.5" opacity=".5"/></svg>',
invaders:'<svg viewBox="0 0 32 32" fill="currentColor"><rect x="6" y="6" width="6" height="4" rx="1"/><rect x="14" y="6" width="6" height="4" rx="1"/><rect x="22" y="6" width="4" height="4" rx="1"/><rect x="12" y="22" width="8" height="4" rx="1"/><rect x="15" y="18" width="2" height="3"/></svg>',
frogger:'<svg viewBox="0 0 32 32" fill="currentColor"><circle cx="16" cy="18" r="6"/><circle cx="12" cy="11" r="2.6"/><circle cx="20" cy="11" r="2.6"/><rect x="4" y="24" width="8" height="3" rx="1.5" opacity=".5"/><rect x="20" y="24" width="8" height="3" rx="1.5" opacity=".5"/></svg>',
maze:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h24v22H4zM11 12v8M11 12h10M21 20h-4"/></svg>',
racer:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4L4 28M19 4l9 24M16 8v3M16 16v4M16 25v3"/></svg>',
four:'<svg viewBox="0 0 32 32" fill="currentColor"><circle cx="8" cy="24" r="3.5"/><circle cx="16" cy="24" r="3.5"/><circle cx="16" cy="16" r="3.5"/><circle cx="24" cy="24" r="3.5"/></svg>',
hockey:'<svg viewBox="0 0 32 32" fill="currentColor"><circle cx="9" cy="22" r="6"/><circle cx="23" cy="9" r="3"/></svg>',
putt:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3"><path d="M7 8h18M10 8l4 12M22 8l-4 12M9 20h14M16 20v8"/></svg>',
lander:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3"><path d="M16 4l6 11H10zM11 15l-4 9M21 15l4 9M4 28h24"/></svg>',
dino:'<svg viewBox="0 0 32 32" fill="currentColor"><path d="M17 5h9v7h-6v4h-3v10h-3v-5h-3v5H8V16h9z"/></svg>',
tron:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 9h12v8M28 23H17v-3"/></svg>',
flappy:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="13" cy="16" r="4"/><path d="M24 4v7M24 21v7"/></svg>'};
var GAMES=[
{k:'snake',n:'Snake',d:'Eat the dots. Don’t hit your own tail.',a:['Solo',0],b:['2 players','snake2'],how:'Swipe to steer',g1:'Eat the dots. Your own tail ends the game. Edges wrap.',g2:'Eat the dots. Hit either snake and you lose.'},
{k:'pong',n:'Pong',d:'Bounce the ball past your opponent.',a:['Vs CPU',0,1],b:['2 players',0],how:'Slide up and down',g1:'First to '+PW+' wins.',g2:'First to '+PW+' wins.'},
{k:'breakout',n:'Breakout',d:'Clear the bricks with the ball.',a:['Solo',0],b:['2 players','breakout2'],how:'Slide left and right',g1:'Clear two walls. You get 3 balls.',g2:'Most points wins. 3 balls.'},
{k:'tetris',n:'Tetris',d:'Stack the pieces to clear rows.',a:['Solo',0],b:['2 players','tetris2'],how:'Swipe to move or lower, tap to rotate',g1:'Clear rows. The game ends when the stack tops out.',g2:'First to top out loses.'},
{k:'invaders',n:'Invaders',d:'Shoot the invaders before they land.',a:['Solo',0],b:['2 players','invaders2'],how:'Slide left and right. Your cannon fires by itself',g1:'Clear every wave. 3 lives.',g2:'Most points wins. 3 lives shared.'},
{k:'frogger',n:'Frogger',d:'Cross the road and the river to reach home.',a:['Solo',0],b:['Solo','frogger'],solo:1,how:'Swipe to hop',g1:'Fill all five homes. 3 lives, 30 seconds each.',g2:''},
{k:'maze',n:'Night Maze',d:'',a:['Solo',0],b:['Solo','maze'],solo:1,how:'Swipe to steer',g1:'',g2:''},
{k:'racer',n:'Grand Prix',d:'',a:['Solo',0],b:['Solo','racer'],solo:1,how:'',g1:'',g2:''},
{k:'flappy',n:'Flappy',d:'Tap to fly through the gaps.',a:['Solo',0],b:['2 players','flappy2'],how:'Tap anywhere',g1:'Each pipe is one point.',g2:'First bird to crash loses.'},
{k:'four',n:'Connect Four',d:'',a:['Vs CPU',0,1],b:['2 players',0],how:'Slide to a column, lift to drop',g1:'Four in a row wins.',g2:'Four in a row wins.'},
{k:'dino',n:'Dino Run',d:'',a:['Solo',0],b:['Solo','dino'],solo:1,how:'Tap to jump, swipe down to duck',g1:'',g2:''},
{k:'tron',n:'Tron',d:'',a:['Vs CPU',0,1],b:['2 players',0],how:'Swipe to turn',g1:'First to 3 rounds wins.',g2:'First to 3 rounds wins.'},
{k:'hockey',n:'Air Hockey',d:'',a:['Vs CPU',0,1],b:['2 players',0],how:'Drag anywhere to move your mallet',g1:'First to 7 wins.',g2:'First to 7 wins.'},
{k:'putt',n:'Putting',d:'',a:['Solo',0,1],b:['2 players',0],how:'Swipe up and release to putt',g1:'10 putts. Watch the wind.',g2:'10 putts each. Watch the wind.'},
{k:'lander',n:'Lunar Lander',d:'',a:['Solo',0],b:['Solo','lander'],solo:1,how:'Hold to thrust, slide to steer',g1:'',g2:''}];
var DUEL={pong:1,four:1,tron:1,hockey:1}; /* one player here means playing the computer */
var NAMES=['','snake','pong','breakout','tetris','flappy','snake2','tetris2','breakout2','flappy2','invaders','invaders2','frogger','maze','moto','racer','four','dino','tron','hockey','putt','lander'];
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function newDev(){return'd'+Math.random().toString(36).slice(2,12)+Date.now().toString(36)}
var ID=+ls('hbnfg')||0;if(!ID){ID=1+Math.floor(Math.random()*2147483000);ls('hbnfg',ID)}
var ID2=ID>1073741823?ID-7919:ID+7919,LT=false,ltJoin=0; /* LT: both players on this device, one controller each */
/* GameBridge: the two controllers paired to the box in the cart (192.168.77.30, mc_v3/gamebridge). A controllers game is opened
   under the box's two fixed client ids, so the box plays both seats; this page only starts it and shows it. Cart Wi-Fi only. */
var GB={on:false,c:[0,0],ids:[770301,770302]},GBU=/^(192\.168\.77\.1|control\.hbnightflyers\.com|cart\.hbnightflyers\.com|arcade\.hbnightflyers\.com)$/.test(location.hostname)?'/gb':(location.protocol==='http:'?'http://192.168.77.30':''),CB=false,ID0=ID,ID20=ID2;
function gbAny(){return GB.on&&!!(GB.c[0]||GB.c[1])}
function cbOn(){CB=true;ID=GB.ids[0];ID2=GB.ids[1]}
function cbOff(){if(!CB)return;CB=false;ID=ID0;ID2=ID20}
var GBN={id:1+Math.floor(Math.random()*999999998),boot:null,seq:0,owned:false,busy:false,timer:0,polling:false,misses:0};
function gbMenuVisible(){return !document.hidden&&window.__arcadeActive!==false&&!pend&&S.s===0&&(view==='games'||view==='lb')&&!document.querySelector('#gdS.open')}
function gbMenuRead(j){
 if(!j.nav||!gbMenuVisible()||!Array.isArray(j.events)||typeof j.boot!=='number'||typeof j.seq!=='number'){GBN.owned=false;return}
 var latest=j.seq>>>0;
 if(!GBN.owned||GBN.boot!==j.boot){GBN.owned=true;GBN.boot=j.boot;GBN.seq=latest;return}
 var old=GBN.seq;
 j.events.forEach(function(e){if(!Array.isArray(e)||typeof e[0]!=='number'||typeof e[2]!=='number')return;
  var delta=((e[0]>>>0)-old)>>>0;
  if(delta>0&&delta<0x80000000&&e[2]>=0&&e[2]<=1000&&gbMenuVisible())PAD.bridgeNav(e[1])});
 GBN.seq=latest;
}
function gbPoll(){
 if(L||!GBU||GBN.polling)return;
 clearTimeout(GBN.timer);
 function again(ms){GBN.polling=false;GBN.timer=setTimeout(gbPoll,ms)}
 if(document.hidden||window.__arcadeActive===false){GBN.owned=false;again(1000);return}
 var menu=gbMenuVisible(),c=new AbortController(),t=setTimeout(function(){c.abort()},4500),k=GB.on+':'+GB.c;
 GBN.polling=true;
 fetch(GBU+'/s'+(menu?'?nav='+GBN.id:''),{signal:c.signal,cache:'no-store'}).then(function(r){if(!r.ok)throw Error('bridge HTTP '+r.status);return r.json()}).then(function(j){
  clearTimeout(t);GBN.misses=0;if(!Array.isArray(j.c)||j.c.length!==2)throw Error('bridge status invalid');
  GB.on=true;GB.c=[j.c[0]|0,j.c[1]|0];if(j.ids&&j.ids.length===2)GB.ids=j.ids;if(k!==GB.on+':'+GB.c)gbChanged();
  if(menu&&j.nav)gbMenuRead(j);else GBN.owned=false;
  again(menu&&j.nav?90:500);
 }).catch(function(){clearTimeout(t);GBN.owned=false;if(++GBN.misses>=2&&GB.on){GB.on=false;if(k!==GB.on+':'+GB.c)gbChanged()}again(menu?120:500)})
}
function gbChanged(){PAD.chips();paintGb()}
var DEV=(L&&L.device)||ls('hbnfd');if(!DEV||DEV.length<8){DEV=newDev();ls('hbnfd',DEV)}
var S={s:0,g:0,n:1,a:0,b:0,me:-1,p1:0,p2:0,w:0,cd:0,l:0,x:0,r:0},V=document.getElementById('v'),ST=document.getElementById('st'),STEPS=document.getElementById('steps'),HINT=document.getElementById('hint'),mode='',fails=0,sig='',cartPauseRequested=false,cartPausePendingUntil=0,cartResumePendingUntil=0;
var CHLAND=0,SEED=0,CH=null,RM=false,CHR=null,CHL=null,MADE=null,CHREC=[],PM='play',lastTwo=false,SAVED=null,TOP=null,topFor='',P=null,playStart=0,playId=0,lastSub=null,res=null,view='games',LB=null,lbGame='snake',lbTab=0;
if(STEPS)STEPS.hidden=true;

/* ---------- cart link ---------- */
function q(o,x,id){return EL+'/hbnf/g?o='+o+'&i='+(id||ID)+(x?'&'+x:'')+'&_='+(Date.now()%100000)}
function sendAs(sl,o,x){if(!sl){send(o,x);return}if(L){L.send(o,ID2,x);setTimeout(poll,0);return}try{fetch(q(o,x,ID2),{mode:'no-cors',cache:'no-store',keepalive:true}).catch(function(){})}catch(e){}}
var SRV={need:0,l:0,p:-1};
function send(o,x){if(o==='in'){FX.tap(gname().replace('2',''),x);SRV.need=0}if(L){L.send(o,ID,x);setTimeout(poll,0);return}try{fetch(q(o,x),{mode:'no-cors',cache:'no-store',keepalive:true}).catch(function(){})}catch(e){}}
function link(on){if(ST){ST.className='pill st '+(on?'good':'bad');ST.textContent=on?'Live':'Offline'}if(!on&&!pend&&S.s===0)hint('Can’t reach the cart. Join the Cart Wi-Fi and keep this page open.');else if(on&&HINT&&HINT.textContent.indexOf('Can’t reach')===0)hint('')}
var cartPollBusy=false;
function poll(){if(L){var j=L.status(ID);if(j){S=j;draw()}return}if(cartPollBusy)return;cartPollBusy=true;var c=new AbortController(),t=setTimeout(function(){c.abort()},4500);fetch(q('st'),{signal:c.signal,cache:'no-store'}).then(function(r){return r.json()}).then(function(j){clearTimeout(t);cartPollBusy=false;fails=0;link(1);S=j;draw()}).catch(function(e){clearTimeout(t);cartPollBusy=false;if(e&&e.name!=='AbortError'&&e.name!=='TypeError'){try{console.error('arcade',e&&e.message)}catch(_){}return}if(++fails>1)link(0)})}
function h(t){V.innerHTML=t}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function goal(){if(L)return'';var i=ginfo();return i?(S.n>1?i.g2:i.g1):''}
function gname(){return(NAMES[S.g]||'').replace('2','')}
function ginfo(k){k=k||gname();for(var i=0;i<GAMES.length;i++)if(GAMES[i].k===k)return GAMES[i];return null}
function title(){var g=ginfo();return g?g.n:''}
function hint(t){if(HINT)HINT.textContent=t}

/* ---------- cloud: names, scores, boards (all optional; offline play still works) ---------- */
function rpc(fn,body,ms){var c=window.AbortController?new AbortController():null,t=c&&setTimeout(function(){c.abort()},ms||4000);
 return fetch(SBU+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify(body||{}),cache:'no-store',signal:c?c.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw Error('x');return r.json()})}
function qget(){try{return JSON.parse(ls('hbnfq')||'[]')}catch(e){return[]}}
function qput(a){ls('hbnfq',JSON.stringify(a.slice(-40)))}
var flushing=false,uidN=0;
function done_(j,it){return j&&(j.ok||{score:1,dur:1,result:1,name:1,guest:1,device:1}[j.error]||(j.error==='bad'&&it.p_mode!=='practice'))}
function same(a,b){return a.uid?a.uid===b.uid:a.p_game===b.p_game&&a.p_score===b.p_score&&a.p_dur===b.p_dur}
/* one request at a time; each score carries the name it belongs to, so a later switch never moves it */
function flush(){if(flushing)return;var a=qget();if(!a.length)return;var it=a[0],body={},k;for(k in it)if(k!=='uid')body[k]=it[k];flushing=true;
 rpc(it.p_name?'arcade_submit_for':(it.p_source?'arcade_submit_src':'arcade_submit'),body,6000).then(function(j){flushing=false;
  var b=qget(),i;for(i=0;i<b.length;i++)if(same(b[i],it)){if(done_(j,it)){b.splice(i,1);qput(b)}break}
  if(j&&j.ok){ME.refresh();if(SAVED&&SAVED.uid===it.uid){SAVED.id=j.id;if(SAVED.fix){var f=SAVED.fix;SAVED.fix=null;move(SAVED,f.n)}else if(!j.practice){lastSub=j;if(mode==='o'){showSaved(j);loadTop(true)}}}}
  if(qget().length&&done_(j,it)||j&&j.error==='rate')setTimeout(flush,4500)}).catch(function(){flushing=false})}
setInterval(flush,20000);
function submit(r,name){ // one finished round; queued so a dropped connection never loses it
 if(!r||!name)return;var uid=Date.now().toString(36)+(++uidN);
 var it={uid:uid,p_device:DEV,p_name:name,p_game:r.game,p_mode:r.pm==='practice'?'practice':r.mode,p_score:r.score,p_opp:r.opp,p_result:r.result,p_extra:r.extra||0,p_dur:r.dur,p_source:L?'phone':'cart'};
 SAVED={uid:uid,name:name,id:null,play:playId};var a=qget();a.push(it);qput(a);flush()}
/* "Not you?": n is the right player, or null to drop the score */
function move(sv,n){var b=qget(),i;
 for(i=0;i<b.length;i++)if(b[i].uid===sv.uid){if(flushing&&i===0){sv.fix={n:n};return}if(n)b[i].p_name=n;else b.splice(i,1);qput(b);flush();return}
 if(sv.id)rpc('arcade_move_score',{p_device:DEV,p_id:sv.id,p_name:n},6000).then(function(){lastSub=null;if(mode==='o')loadTop(true)}).catch(function(){})}
function showSaved(j){var el=document.getElementById('sv');if(!el)return;
 el.innerHTML=j.best?'<b>New personal best</b>'+(j.rank?' · rank '+j.rank:''):(j.rank?'Rank '+j.rank+' on the board':'Saved to your profile');el.hidden=false}

/* ---------- menu ---------- */
var pend=0,pendT=0;
function newSeed(){return 1+Math.floor(Math.random()*4294967000)}
function open(k,solo,pm,seed){RL=-1;BK.x=0;BK.w=1;PM=pm||'play';lastTwo=false;SEED=seed||newSeed();if(!seed){CH=null;RM=false}CHR=null;send('open','g='+k+(solo?'&s=1':'')+'&e='+SEED);var nm=k.replace('2','');for(var i=0;i<GAMES.length;i++)if(GAMES[i].k===nm){nm=GAMES[i].n;break}
 pend=Date.now();hint('');mode='x';sig='';
 h('<div class="center"><p class="lead">Starting '+nm+'</p><div class="spin"></div></div>');
 clearTimeout(pendT);pendT=setTimeout(function(){if(pend&&S.s===0){pend=0;mode='';sig='';draw();hint('Couldn’t start. Try again.')}},4000)}
function chip(){return '<div class="who"><span class="wn">'+(P?esc(P.name):'Guest')+'</span><button class="lk" id="wc"'+(P?'':' data-hbme-nudge style="box-shadow:inset 0 0 0 2px #8e9b6c"')+'>'+(P?'Switch':'Pick your name')+'</button></div>'}
/* ---------- lobby: ten cabinets, each playing real frames of its own game (arcade_art.js) ---------- */
var ART=window.HBArt||{},STILL=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,MINE=null,mineAt=0;
/* iOS 12 Safari caps how many canvases one page may back. Caching a canvas per frame (hundreds of them)
   made every preview come back blank on the iPad mini, so draw straight into the visible canvas instead. */
function drawArt(cv,k,n){var a=ART[k];if(!a)return;var x=cv.getContext('2d');if(!x)return;var r=a.f[n],i,j,p=0;
 x.fillStyle='#000';x.fillRect(0,0,192,96);
 for(i=0;i<r.length;i+=2)for(j=0;j<r[i];j++,p++){if(!r[i+1])continue;x.fillStyle='#'+a.p[r[i+1]];x.beginPath();x.arc((p%32)*6+3,((p/32)|0)*6+3,2.6,0,6.2832);x.fill()}}
function paintArt(){if(document.hidden)return;var t=STILL?0:Math.floor(Date.now()/130);
 [].forEach.call(document.querySelectorAll('canvas[data-art]'),function(cv,i){var k=cv.getAttribute('data-art'),a=ART[k];if(!a)return;
  var n=STILL?8%a.f.length:(t+i*3)%a.f.length,id=k+n;if(cv._f===id)return;cv._f=id;drawArt(cv,k,n)})}
setInterval(paintArt,130);
function screen(k){return '<canvas data-art="'+k+'" width="192" height="96" aria-hidden="true"></canvas>'}
function boardMode(k){return DUEL[k]?'cpu':'solo'}
function myBest(k){if(!P||!MINE)return'';var m=boardMode(k),r=topRows(MINE,k,m).filter(mine)[0];return r?(m==='solo'?'Best '+r.v:r.v+(r.v===1?' win':' wins')):''}
function waiting(k){return(CHL||[]).filter(function(c){return c.game===k&&stateOf(c)==='turn'})}
function paintLobby(){var t=chTally(),b=document.getElementById('chn');if(b){b.textContent=t.turn||'';b.hidden=!t.turn}
 [].forEach.call(V.querySelectorAll('.cab'),function(c){var k=c.getAttribute('data-k'),w=waiting(k).length,e=c.querySelector('.cs');c.classList.toggle('hot',w>0);e.textContent=w?'Your turn':myBest(k)})}
function loadMine(){if(Date.now()-mineAt<30000)return;mineAt=Date.now();rpc('arcade_agg',{},6000).then(function(a){MINE=a;paintLobby()}).catch(function(){mineAt=0})}
function menu(){
 hint('');
 var s='<div class="mh">'+chip()+'</div>';
 if(S.s===1&&S.me<0&&!S.b)s+='<div class="ban"><span><span class="dot d1 f"></span>'+title()+': Player 1 is waiting</span><button class="btn primary" id="jn">Join</button></div>';
 if(S.s===1&&S.me<0&&S.b)s+='<div class="ban"><span>'+title()+': two players are getting ready</span></div>';
 if(S.s>=2&&S.me<0)s+='<div class="ban"><span>'+title()+' in progress</span><span>'+S.p1+(S.n>1?' : '+S.p2:'')+'</span></div>';
 s+='<div class="cabs">'+GAMES.map(function(g){return '<button class="cab" data-k="'+g.k+'"><span class="scr">'+screen(g.k)+'</span><span class="plate"><b class="cn">'+g.n+'</b><span class="cs"></span></span></button>'}).join('')+'</div>';
 s+='<div class="dock"><button class="btn" id="chb">Challenges<i class="chn" id="chn" hidden></i></button><button class="btn" id="lbb">Leaderboards</button></div>';
 h('<div class="pick">'+s+'</div>');
 var j=document.getElementById('jn');if(j)j.onclick=function(){send('join')};
 document.getElementById('lbb').onclick=function(){view='lb';sig='';draw()};
 document.getElementById('chb').onclick=function(){chList()};
 document.getElementById('wc').onclick=function(){ME.pick()};
 [].forEach.call(V.querySelectorAll('.cab'),function(b){b.onclick=function(){launch(b.getAttribute('data-k'))}});
 paintLobby();paintArt();loadMine()}
/* ---------- game guides: each mirrors its original's own instruction format (objective line, controls, point table), sprites in the matrix's colours ---------- */
var GC={w:'#f2ead8',b:'#00a0ff',o:'#ff7d00',g:'#27d45a',r:'#ff4646',y:'#ffd21e',br:'#a8682e',p:'#ff2a8a',cy:'#4fd8ff',gr:'#8a8f9c',dk:'#4a3426'};
function sv(b){return '<svg viewBox="0 0 40 28" aria-hidden="true">'+b+'</svg>'}
function rc(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="'+GC[c]+'"/>'}
function ci(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+GC[c]+'"/>'}
function ln(d,c,x){return '<path d="'+d+'" fill="none" stroke="'+GC[c||'w']+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'+(x||'')+'/>'}
/* gestures: the dot is the finger */
var G_={
 all:ci(20,14,3.5,'w')+ln('M20 7V2m-3 3l3-3 3 3M20 21v5m-3-3l3 3 3-3M13 14H6m3-3l-3 3 3 3M27 14h7m-3-3l3 3-3 3'),
 lr:ci(20,14,4,'w')+ln('M13 14H4m4-4l-4 4 4 4M27 14h9m-4-4l4 4-4 4'),
 ud:ci(20,14,4,'w')+ln('M20 7V2m-4 4l4-4 4 4M20 21v5m-4-4l4 4 4-4'),
 up:ci(20,22,4,'w')+ln('M20 15V3m-5 5l5-5 5 5'),
 down:ci(20,6,4,'w')+ln('M20 13v12m-5-5l5 5 5-5'),
 flick:ci(20,5,4,'w')+ln('M20 11v10m-5-4l5 5 5-5M12 26h16'),
 tap:ci(20,14,4,'w')+ln('M13 14a7 7 0 0 1 14 0M8 14a12 12 0 0 1 24 0'),
 hold:ci(20,14,5,'w')+'<circle cx="20" cy="14" r="11" fill="none" stroke="'+GC.w+'" stroke-width="2.4"/>',
 holdlr:ci(20,14,5,'w')+'<circle cx="20" cy="14" r="9" fill="none" stroke="'+GC.w+'" stroke-width="2"/>'+ln('M8 14H2m3-3l-3 3 3 3M32 14h6m-3-3l3 3-3 3'),
 slant:ci(14,24,4,'w')+ln('M16 19l9-15m-7 2l7-2 1 7'),
 lift:ci(15,20,4,'w')+ln('M15 13V4m-4 4l4-4 4 4')+rc(26,3,6,6,'b')+ln('M29 13v10m-3-3l3 3 3-3','b'),
 auto:ln('M20 18V3','w',' stroke-dasharray="3 4"')+rc(13,20,14,6,'g')};
/* dot-matrix sprites, one dot per LED, colours from the engine */
var DC={w:'#ebebeb',W:'#ffffff',b:'#00a0ff',B:'#2a4bff',o:'#ff7d00',g:'#3cc85a',l:'#50ff3c',r:'#ff3c3c',y:'#f0dc28',Y:'#ffbe00',n:'#9a6a34',p:'#ff46c8',c:'#00dcff',s:'#96dcff',a:'#969696',k:'#3a3a44',t:'#9a8c60',m:'#b432ff',f:'#ff005a',d:'#123a8a',h:'#4f8a4f',G:'#28c850'};
function dm(rows){var w=0,s='';rows.forEach(function(r,y){if(r.length>w)w=r.length;for(var x=0;x<r.length;x++){var c=DC[r[x]];if(c)s+='<circle cx="'+(x*4+2)+'" cy="'+(y*4+2)+'" r="1.7" fill="'+c+'"/>'}});
 return '<svg class="dm" viewBox="0 0 '+(w*4)+' '+(rows.length*4)+'" style="height:'+(rows.length*.5).toFixed(2)+'em" aria-hidden="true">'+s+'</svg>'}
var GUIDE={
 snake:{o:'Eat apples and grow without hitting your tail.',c:[[G_.all,'Swipe to steer','Turn in any direction.']],
  t:[[dm(['gggW.r']),'Apples','1 point each.'],[dm(['W...gg']),'Screen edges','Wrap to the opposite side.'],['','Speed','Increases as you grow.']],
  two:'Avoid both snakes.'},
 pong:{o:'Score by hitting the ball past your opponent. First to '+PW+' points wins.',c:[[G_.ud,'Slide vertically','Move your paddle.']],
  t:[[dm(['b..','b.W','b..']),'Your paddle','Blue, on the left.'],[dm(['b..W','b.W.','bW..']),'Angled shots','Use the paddle edge.'],['','Rallies','The ball speeds up.']],
  two:'Player 2 controls the right paddle.'},
 breakout:{o:'Clear both walls of bricks with three balls.',c:[[G_.lr,'Slide horizontally','Move the paddle; the first move serves.']],
  t:[[dm(['rr.rr']),'Brick points','Red 7, orange 5, green 3, yellow 1.'],[dm(['aaaaaa','.W....','..bbb.']),'Top wall','Reaching it shrinks the paddle.'],['','Speed','Increases as bricks break.']],
  two:'Share three balls. Highest score wins.'},
 tetris:{o:'Fit falling blocks together to clear complete rows. Keep the stack below the top.',c:[[G_.lr,'Slide sideways','Move the piece.'],[G_.tap,'Tap','Rotate the piece.'],[G_.down,'Drag down','Lower the piece.'],[G_.flick,'Flick down','Drop it immediately.']],
  t:[[dm(['cccccc','cccccc','cccccc','cccccc']),'Four rows','1,200 points.'],['','One to three rows','40, 100 or 300 points.'],['','Levels','Advance every 10 rows.']],
  two:'Clear two or more rows to send rows to your opponent.'},
 invaders:{o:'Destroy the invaders before they reach the ground.',c:[[G_.lr,'Slide horizontally','Move the cannon; it fires automatically.']],
  t:[[dm(['pp']),'Invader points','Purple 30, orange 20, others 10.'],[dm(['.r.','...','.l.','lll']),'Three bases','Enemy hits cost a base.'],['','Game over','Invaders reach the ground or all bases are lost.']],
  two:'Share three bases. Highest score wins.'},
 frogger:{o:'Cross the road and river. Get a frog into each of the five home bays.',c:[[G_.all,'Swipe','Hop in that direction.'],[G_.tap,'Tap','Hop forward.']],
  t:[[dm(['rr.yy']),'Road','Avoid cars.'],[dm(['dnnld','hYYYh']),'River','Ride the logs.'],['','Three frogs','30 seconds per frog.']]},
 maze:{o:'Collect every dot while avoiding the pursuers.',c:[[G_.all,'Swipe to steer','Turn at intersections.']],
  t:[[dm(['t.t.t']),'Small dots','10 points each.'],[dm(['W']),'Power dots','50 points; blue pursuers become edible.'],['','Three lives','Earn an extra life at 10,000 points.']]},
 racer:{o:'Finish three laps before time runs out.',c:[[G_.hold,'Hold','Accelerate.'],[G_.lr,'Slide sideways','Steer.'],[G_.down,'Pull down','Brake.']],
  t:[['','Time bonus','200 points per second remaining.'],['','Lap bonus','65 extra seconds.'],[dm(['r.m.G']),'Overtake','50 points per car.'],[dm(['Y','n']),'Obstacles','Crashes cost time.'],[dm(['cc']),'Puddles','Cause skids.']]},
 flappy:{o:'Fly through the gaps without hitting a pipe or the ground.',c:[[G_.tap,'Tap','Flap upward.']],
  t:[[dm(['GG..','GG..','..y.','GG..','GG..']),'Pipes','1 point per gap cleared.']],
  two:'The first bird to crash loses.'},
 four:{o:'Connect four of your discs in a row before your opponent does.',c:[[G_.lr,'Slide sideways','Choose a column.'],[G_.lift,'Lift your finger','Drop the disc.']],
  t:[[dm(['...b','..b.','.b..','b...']),'Winning lines','Horizontal, vertical or diagonal.'],[dm(['b']),'Your discs','Blue; you go first.']],
  two:'Player 2 uses orange discs.'},
 dino:{o:'Run as far as possible. Jump over cacti and duck under birds.',c:[[G_.tap,'Tap','Jump.'],[G_.down,'Swipe down','Duck.']],
  t:[['','Obstacles','1 point per obstacle cleared.'],[dm(['.r.','rrr']),'Birds','Appear at 15 points.'],['','Speed','Increases as you run.']]},
 tron:{o:'Outlast your opponent. Avoid walls and both light trails. Win three rounds to win the match.',c:[[G_.all,'Swipe to steer','Turn your light cycle.']],
  t:[[dm(['bbbs']),'Your cycle','Blue.'],[dm(['Wooo']),'Opponent','Orange.'],[dm(['bbsWoo']),'Head-on collision','Neither player scores.']],
  two:'Player 2 controls the orange cycle.'},
 hockey:{o:'Shoot the puck into your opponent’s goal. First to seven goals wins.',c:[[G_.all,'Drag anywhere','Move your mallet.']],
  t:[[dm(['b']),'Your mallet','Blue, on the left.'],['','Shot strength','Faster swings hit harder.'],['','After conceding','The puck starts on your side.']],
  two:'Player 2 controls the right half.'},
 putt:{o:'Sink as many discs as possible in ten putts.',c:[[G_.up,'Swipe up and release','A longer swipe gives more power.'],[G_.slant,'Angle your swipe','Aim left or right.'],[G_.down,'Slide back down','Cancel before releasing.']],
  t:[[dm(['b','b','b']),'Power bar','Shows your current power.'],[dm(['l','l','l']),'Green marks','Count made putts.'],['','Wind','Starts on your third putt. Aim against the drift.']],
  two:'Alternate turns. Most putts made wins.'},
 lander:{o:'Land gently on the lit pad before you run out of fuel.',c:[[G_.hold,'Hold','Fire the thruster.'],[G_.holdlr,'Slide while holding','Steer sideways.']],
  t:[[dm(['.l.','lll','a.a']),'Green','Safe landing speed.'],[dm(['.r.','rrr','a.a']),'Red','Too fast to land.'],['','Three ships','The landing pad shrinks each level.']]}};
/* wind, drawn as the matrix shows it: arrow on top, the disc drifts with it, so aim the other way */
var WIND='<div class="gwide"><svg viewBox="0 0 160 76" role="img" aria-label="Wind arrow points right, disc drifts right, aim left">'
 +'<rect width="160" height="76" rx="8" fill="#000"/>'+ln('M56 9h46m-8-6l8 6-8 6','cy')
 +ln('M68 28h24M70 28l5 16h10l5-16M80 44v14','gr')+rc(66,25,28,3,'y')
 +ln('M80 68L50 40','w',' stroke-dasharray="2 5"')+ln('M80 68C50 38 58 26 80 30','b')+ci(80,68,4,'b')+ci(80,30,3,'b')
 +'</svg><ul><li><b class="cy">Direction</b> The arrow points where wind pushes the disc.</li><li><b class="cy">Strength</b> Longer arrows mean stronger wind.</li><li><b>Aim</b> Against the wind.</li></ul></div>';
var RULES={snake:['1 life','Hit your own tail','Highest score'],pong:['First to '+PW,'A player reaches '+PW,'First to '+PW+' points'],breakout:['3 balls, 2 walls','Balls lost, or both walls cleared','Highest score'],
 tetris:['1 game','The stack reaches the top','Highest score'],invaders:['3 bases','Bases lost, or invaders land','Highest score'],frogger:['3 frogs, 30&nbsp;s each','All frogs used','Highest score'],
 maze:['3 lives','Out of lives','Highest score'],racer:['3 laps','Time expires or lap 3 is complete','Highest score'],flappy:['1 bird','Touch a pipe or the ground','Most pipes'],
 four:['1 game','Four in a row, or board full','First to connect four discs'],dino:['1 run','Hit an obstacle','Highest score'],tron:['First to 3 rounds','A player reaches 3','First to win 3 rounds'],
 hockey:['First to 7','A player reaches 7','First to 7 goals'],putt:['10 putts','After putt 10','Most putts made'],lander:['3 ships','Ships lost','Highest score']};
function rules(k){var r=RULES[k];return r?'<p class="grules"><b>Goal:</b> '+r[2]+'</p>':''}
function guide(k,ctx){var a=GUIDE[k];if(!a)return'';var gi=ginfo(k),two=(!L||PAD.n()>1)&&gi&&!gi.solo&&a.two,r=RULES[k];
 return '<div class="guide">'+(ctx||'')+'<p class="gob">'+a.o+'</p>'+rules(k)
  +'<p class="guide-label">Touch controls</p><div class="gctl">'+a.c.map(function(c){return '<div class="gc">'+sv(c[0])+'<span><b>'+c[1]+'</b> '+c[2]+'</span></div>'}).join('')+'</div>'
  +((PAD.seen()||gbAny())&&PADC[k]?'<p class="gpad"><b>Controller:</b> '+PADC[k]+'</p>':'')
  +'<details class="gmore"><summary>Scoring and details</summary>'+(r?'<p class="gends"><b>Format:</b> '+r[0]+'<br><b>Ends:</b> '+r[1]+'</p>':'')
  +'<div class="gtab">'+a.t.map(function(t){return '<div class="gr"><i aria-hidden="true"'+(t[0]?'':' hidden')+'>'+t[0]+'</i><span><b>'+t[1]+'</b> '+t[2]+'</span></div>'}).join('')+'</div>'
  +(k==='putt'?WIND:'')+(two?'<p class="g2p"><b>Two players:</b> '+a.two+'</p>':'')+'</details></div>'}
/* starred opponents: kept on this device */
function stars(){try{var a=JSON.parse(ls('hbstar')||'[]');return Array.isArray(a)?a.filter(function(n){return typeof n==='string'}):[]}catch(e){return[]}}
function isStar(n){return stars().indexOf(n)>=0}
function toggleStar(n){var a=stars(),i=a.indexOf(n);if(i>=0)a.splice(i,1);else a.push(n);ls('hbstar',JSON.stringify(a.slice(-12)))}
function starChips(){var me=P?P.name.toLowerCase():'',a=stars().filter(function(n){return n.toLowerCase()!==me});
 return a.length?'<div class="stars">'+a.map(function(n){return '<button class="btn sm" data-to="'+esc(n)+'" aria-label="Challenge '+esc(n)+'">★ '+esc(n)+'</button>'}).join('')+'</div>':''}
/* one look at the controls before an attempt that cannot be repeated */
function ready(k,t,go,note){var o=pop(phead(t)+guide(k,note?'<p class="gnote">'+note+'</p>':'')+'<button class="btn primary big3" id="gogo">Start</button>');o.firstChild.classList.add('cabpop');document.getElementById('gogo').onclick=go}
/* controllers row: shown while the cart box reports a connected controller */
function paintGb(){var o=document.getElementById('gbr');if(!o)return;var k=o.getAttribute('data-k'),g=ginfo(k);
 if(!g||!gbAny()){if(o.innerHTML)o.innerHTML='';return}
 var two=!!(GB.c[0]&&GB.c[1])&&!g.solo,t='<span class="gbh">Controllers</span><div class="'+(two?'duo':'one')+'">'+(two?'<button class="btn" data-cb="2">2 players</button>':'')+'<button class="btn" data-cb="1">'+(DUEL[k]?'Vs CPU':'Solo')+'</button></div>';
 if(o.innerHTML===t)return;o.innerHTML=t;
 [].forEach.call(o.querySelectorAll('[data-cb]'),function(b){b.onclick=function(){closePop();cbPlay(k,b.getAttribute('data-cb')==='2')}})}
function cbPlay(k,two){var g=ginfo(k);LT=false;cbOn();
 if(two){LT=true;open(g.b[1]||g.k,false,'vs');ltJoin=Date.now();setTimeout(function(){sendAs(1,'join')},250)}
 else open(g.a[1]||g.k,!!g.a[2],'play')}
/* stepping up to a cabinet: its screen, who leads it, and every way to play it */
function launch(k){var g=ginfo(k),A=g.a[1]||g.k,sl=!!g.a[2],two=(!L||PAD.n()>1)&&!g.solo,w=waiting(k);
 var o=pop(phead(g.n)+'<div class="mq">'+screen(k)+'</div>'+guide(k)+'<div class="acts">'
  +w.slice(0,1).map(function(c){return '<button class="btn primary big3" data-play="'+c.code+'">Play challenge</button>'}).join('')
  +'<div class="duo"><button class="btn big3'+(w.length?'':' primary')+'" data-pm="play">'+(DUEL[k]?'Play the CPU':'Play')+'</button><button class="btn big3" data-pm="ch">Challenge</button></div>'
  +starChips()
  +'<div class="'+(two?'duo':'one')+'">'+(two?'<button class="btn" data-pm="two">2 players</button>':'')+'<button class="btn" data-pm="practice">Practice</button></div>'
  +'<div class="gbr" id="gbr" data-k="'+k+'"></div></div>'
  +'<div class="popl" id="ltop"></div>');
 o.firstChild.classList.add('cabpop','launch');chWire(o,w,true);paintArt();paintGb();
 [].forEach.call(o.querySelectorAll('[data-to]'),function(b){b.onclick=function(){var to=b.getAttribute('data-to');needName(function(n){if(n.toLowerCase()!==to.toLowerCase())startNew(k,to)})}});
 [].forEach.call(o.querySelectorAll('[data-pm]'),function(b){b.onclick=function(){var pm=b.getAttribute('data-pm');
  if(pm==='ch'){needName(function(){pickOpp(function(to){startNew(k,to)})});return}
  closePop();LT=false;if(pm==='two'){LT=PAD.n()>1;open(g.b[1]||g.k,false,'vs');if(LT){ltJoin=Date.now();setTimeout(function(){sendAs(1,'join')},L?0:250)}}else open(A,sl,pm)}});
 function top(a){var el=document.getElementById('ltop');if(!el||!document.body.contains(o))return;var m=boardMode(k),rows=topRows(a,k,m);
  el.innerHTML=rows.slice(0,3).map(function(r){var place=rows.filter(function(x){return x.v>r.v}).length+1,tie=rows.filter(function(x){return x.v===r.v}).length>1;
   return '<a class="lr'+(mine(r)?' me':'')+'" href="'+plink(r.name)+'"><span class="pl">'+(tie?'T':'')+place+'</span><span class="nm">'+esc(r.name)+'</span><span class="vl">'+r.v+(m==='solo'?'':' wins')+'</span></a>'}).join('')}
 if(MINE)top(MINE);rpc('arcade_agg',{},6000).then(function(a){MINE=a;top(a);paintLobby()}).catch(function(){})}
function lobby(){
 if(LT){readyView();return}
 hint('');
 h('<div class="center"><div><h2 class="h2">'+title()+': waiting for Player 2</h2><p class="lead">Player 2: scan this code, or tap Join on the Guest page.</p><p class="lead">'+goal()+'</p></div><div class="qrf" id="qr"></div><button class="btn wide" id="x">Cancel</button></div>');
 try{var o=qrcode(0,'M');o.addData(location.href.split('?')[0].split('#')[0]);o.make();document.getElementById('qr').innerHTML=o.createSvgTag({cellSize:4,margin:0,scalable:true})}catch(e){}
 document.getElementById('x').onclick=function(){send('stop')}}
function readyView(){ // both players are in: nobody starts until both tap Ready
 if(LT){ltReady();return}
 var me=Math.max(0,S.me),r=S.r|0,mine=(r>>me)&1,other=me===0?'Player 2':'Player 1',col=me===0?'d1':'d2';hint('');
 h('<div class="center"><div><h2 class="h2">'+title()+': get ready</h2><p class="lead">You are <b class="'+col+'">'+(me===0?'Player 1 · blue':'Player 2 · orange')+'</b></p><p class="lead">'+goal()+'</p></div><div class="slots"><span class="slot d1"><span class="dot d1'+((r&1)?' f':'')+'"></span>Player 1 '+((r&1)?'ready':'not ready')+'</span><span class="slot d2"><span class="dot d2'+((r&2)?' f':'')+'"></span>Player 2 '+((r&2)?'ready':'not ready')+'</span></div>'+(mine?'<p class="lead">Waiting for '+other+'…</p>':'<button class="btn primary wide big3" id="rd">I’m ready</button>')+'<button class="lk" id="x">Leave game</button></div>');
 var b=document.getElementById('rd');if(b)b.onclick=function(){send('ready');S.r=(S.r|0)|(1<<me);sig='';draw()};
 document.getElementById('x').onclick=function(){send('exit')}}
function cd(){var me=Math.max(0,S.me);hint('');h('<div class="center"><p class="lead">'+title()+' starts in</p><div class="big">'+Math.max(1,Math.ceil(S.cd/1000))+'</div><p class="small">'+(L?'':goal()+' Eyes on the matrix.')+(S.n>1&&!LT?' You are <b class="'+(me===0?'d1':'d2')+'">Player '+(me+1)+'</b>.':'')+'</p></div>')}

/* ---------- sound and touch feedback: one layer for all games, driven by the engine status (score, lives, countdown, result).
   Short square-wave blips in the spirit of the originals. Haptics: navigator.vibrate where it exists; on iPhone a hidden
   switch input, which Safari only answers inside a touch, so iPhone haptics come with taps and hops, not with collisions. ---------- */
var FX=(function(){
 var ac=null,on=ls('hbsnd')!=='0',pv=null,blipAt=0,hz=null,hzl=null;
 function ctx(){if(ac)return ac;var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{ac=new A()}catch(e){ac=null}return ac}
 function unlock(){var c=ctx();if(c&&c.state==='suspended')c.resume();if(c&&!c._u){c._u=1;var b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}}
 ['touchstart','touchend','mousedown','keydown'].forEach(function(e){window.addEventListener(e,unlock,{passive:true,capture:true})});
 /* seq: [[freq Hz, ms],...] played back to back; v volume 0..1 */
 function tone(seq,v,type){if(!on)return;var c=ctx();if(!c||c.state!=='running')return;var t=c.currentTime+.005,g0=c.createGain();g0.gain.value=(v||.5)*.16;g0.connect(c.destination);
  seq.forEach(function(n){var o=c.createOscillator(),g=c.createGain(),d=n[1]/1000;o.type=type||'square';o.frequency.setValueAtTime(n[0],t);if(n[2])o.frequency.exponentialRampToValueAtTime(n[2],t+d);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.004);g.gain.setValueAtTime(1,t+Math.max(.005,d-.02));g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(g0);o.start(t);o.stop(t+d+.01);t+=d})}
 function buzz(ms){try{if(navigator.vibrate){navigator.vibrate(ms);return}}catch(e){}
  if(!hz){hzl=document.createElement('label');hzl.setAttribute('aria-hidden','true');hzl.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0';
   hz=document.createElement('input');hz.type='checkbox';hz.setAttribute('switch','');hz.tabIndex=-1;hzl.appendChild(hz);document.body.appendChild(hzl)}
  try{hzl.click()}catch(e){}}
 var S_={tick:[[880,60]],go:[[1320,140]],pt:[[988,45],[1319,70]],opp:[[392,90]],lose:[[330,110,165],[147,180]],life:[[220,90],[165,90],[110,160]],
  win:[[523,90],[659,90],[784,90],[1047,240]],end:[[392,120],[330,120],[262,260]],lap:[[784,80],[1047,120]],step:[[660,30]]};
 function play(k,v){tone(S_[k],v,k==='life'||k==='lose'||k==='end'?'triangle':'square')}
 /* tap feedback for discrete moves (sent from the touch handlers, so iPhone allows the haptic) */
 function tap(g,x){if(!x||x.slice(0,2)!=='d='||g==='racer'||(g==='dino'&&x==='d=d'))return;buzz(8)}
 function lives(b){return b==='breakout'||b==='invaders'||b==='frogger'||b==='maze'||b==='lander'}
 function st(s){var p=pv;pv={s:s.s,g:s.g,cd:Math.ceil((s.cd|0)/1000),p1:s.p1|0,p2:s.p2|0,l:s.l|0,me:s.me,w:s.w|0,n:s.n|0};if(!p||p.g!==s.g)return;
  var b=gname().replace('2',''),me=Math.max(0,s.me),mine=me?pv.p2:pv.p1,was=me?p.p2:p.p1,their=me?pv.p1:pv.p2,theirW=me?p.p1:p.p2,duel=s.n>1||DUEL[b];
  if(s.s===2&&p.s===2&&pv.cd<p.cd&&pv.cd>0)play('tick');
  if(s.s===3&&p.s===2)play('go');
  if(s.s===3&&p.s===3){var n=Date.now();
   if(b==='racer'){if(pv.l>p.l){play('lap');buzz(30)}}
   else if(b==='dino'){if(Math.floor(mine/100)>Math.floor(was/100)&&mine>0)play('pt',.6)}
   else{if(mine>was&&n-blipAt>80){blipAt=n;play(b==='maze'||b==='frogger'?'step':'pt',b==='maze'?.35:.6)}
    if(duel&&their>theirW){play('opp');if(DUEL[b]||b==='putt')buzz(40)}
    if(lives(b)&&pv.l<p.l){play('life');buzz(120)}}}
  if(s.s===4&&p.s===3){var won=duel?pv.w===me+1:true;if(b==='four'||DUEL[b]||s.n>1){play(won?'win':'lose');buzz(won?[30,60,30]:200)}else{play('end');buzz(200)}}}
 function set(v){on=!!v;ls('hbsnd',on?'1':'0');if(on){unlock();play('pt',.6)}}
 return{st:st,tap:tap,on:function(){return on},set:set}})();

/* ---------- pause and quit ---------- */
function cartCanPause(){return !L&&S.s===3&&(S.z===0||S.z===1)}
function pauseClose(fromCart){var o=document.getElementById('pz');if(o)o.parentNode.removeChild(o);if(L&&L.pause)L.pause(false);else if(cartPauseRequested){cartPauseRequested=false;cartPausePendingUntil=0;if(fromCart!==true&&cartCanPause()){cartResumePendingUntil=Date.now()+3000;send('pause','p=0')}}}
function syncCartPause(){
 if(L||!SURF)return;
 var sheet=document.getElementById('pz'),now=Date.now(),can=cartCanPause(),q=document.getElementById('qx');
 if(q){var name=can?'Pause':'Quit',label=q.querySelector('span');if(q.getAttribute('aria-label')!==name){q.setAttribute('aria-label',name);if(label)label.textContent=name}}
 if(!can){cartPauseRequested=false;cartPausePendingUntil=0;cartResumePendingUntil=0;return}
 if(cartResumePendingUntil){if(S.z===0)cartResumePendingUntil=0;else if(now<cartResumePendingUntil)return;else cartResumePendingUntil=0}
 if(S.z===1){cartPauseRequested=true;cartPausePendingUntil=0;if(!sheet)pauseOpen(true);else{var title=document.getElementById('pztitle');if(title)title.textContent='Paused'}return}
 if(sheet&&cartPausePendingUntil){if(now<cartPausePendingUntil)return;pauseClose(true);toast('Pause not confirmed');return}
 if(sheet&&cartPauseRequested)pauseClose(true);
}
function pauseOpen(fromCart){if(document.getElementById('pz')||!SURF)return;if(L&&L.pause)L.pause(true);else if(cartCanPause()){cartPauseRequested=true;cartResumePendingUntil=0;cartPausePendingUntil=fromCart===true?0:Date.now()+3000;if(fromCart!==true)send('pause','p=1')}
 var scored=PM!=='practice'&&!DUEL[gname()]&&S.n<2,note=PM==='practice'?'Practice is not scored.':scored?'Your score so far is saved.':'';
 var o=document.createElement('div');o.className='pop';o.id='pz';var can=L||cartCanPause(),title=L||S.z===1?'Paused':can?'Pausing...':'Quit game?';
 o.innerHTML='<div class="popc pz" role="dialog" aria-modal="true" aria-label="'+title+'"><strong class="lbt" id="pztitle">'+title+'</strong>'+(note?'<p class="small">'+note+'</p>':'')+'<button class="btn primary big3" id="pzr">'+(can?'Resume':'Continue')+'</button><button class="btn big3" id="pzq">Quit game</button><button class="btn sm snd" id="pzs" aria-pressed="'+FX.on()+'">'+(FX.on()?'Sound on':'Sound off')+'</button></div>';
 document.body.appendChild(o);
 document.getElementById('pzr').onclick=function(){pauseClose()};
 document.getElementById('pzq').onclick=function(){pauseClose(true);quit()};
 document.getElementById('pzs').onclick=function(){FX.set(!FX.on());this.textContent=FX.on()?'Sound on':'Sound off';this.setAttribute('aria-pressed',FX.on())};
 o.addEventListener('click',function(e){if(e.target===o)pauseClose()})}

/* gesture marks, drawn: identical triangles for all four directions, a dot for tap, rotate and drop for Tetris */
var GMT='<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">',GMK={u:GMT+'<path d="M12 5l8 13H4z" fill="currentColor"/></svg>',d:GMT+'<path d="M12 19L4 6h16z" fill="currentColor"/></svg>',
 l:GMT+'<path d="M5 12l13-8v16z" fill="currentColor"/></svg>',r:GMT+'<path d="M19 12L6 4v16z" fill="currentColor"/></svg>',o:GMT+'<circle cx="12" cy="12" r="5" fill="currentColor"/></svg>',
 t:GMT+'<path d="M18 12a6 6 0 1 1-2-4.5M18 4v4h-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 x:GMT+'<path d="M12 15L5 6h14z" fill="currentColor"/><path d="M5 19h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'};
/* ---------- play surface: full-screen touch pad, nothing to read, tap Pause to quit ---------- */
var SURF=null;
function held_(){var g=gname();return g==='racer'}
function killSurf(){pauseClose(true);cartPauseRequested=false;cartPausePendingUntil=0;cartResumePendingUntil=0;document.body.classList.remove('hpon');if(SURF){if(SURF.cleanup)SURF.cleanup();if(SURF.el.parentNode)SURF.el.parentNode.removeChild(SURF.el);SURF=null}document.documentElement.classList.remove('playing')}
function surface(){
 var g=gname(),gi=ginfo();hint('');
 h('<div class="center"></div>');
 if(SURF)return;
 var el=document.createElement('div');el.className='surf';
 var controlName=L||cartCanPause()?'Pause':'Quit';el.innerHTML='<div class="hud" id="hud"></div><button class="qx" id="qx" aria-label="'+controlName+'"><i aria-hidden="true"></i><i aria-hidden="true"></i><span>'+controlName+'</span></button>';
 (L?L.pad():document.body).appendChild(el);document.documentElement.classList.add('playing');
 var obj={el:el},offs=[];SURF=obj;
 function on(t,e,f,o){t.addEventListener(e,f,o);offs.push(function(){t.removeEventListener(e,f,o)})}
 obj.cleanup=function(){clearTimeout(trail);offs.forEach(function(f){f()})};
 /* Pause: one plain tap on a large target opens a sheet with Resume and Quit. The finger never hides the button and nothing has to be held. */
 var qx=el.querySelector('#qx'),tapped=0;
 function qopen(e){if(e){e.preventDefault();e.stopPropagation()}if(Date.now()-tapped<400)return;tapped=Date.now();pauseOpen()}
 qx.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
 qx.addEventListener('touchend',qopen,{passive:false});
 qx.addEventListener('mousedown',function(e){e.stopPropagation()});
 qx.addEventListener('click',qopen);
 if(L)on(document,'visibilitychange',function(){if(document.hidden)pauseOpen()});
 /* no buttons: tap and slide anywhere. Faint marks show which gestures a game takes. */
 var base=g.replace('2',''),max=base==='pong'?15:31;
 var marks={snake:'udlr',maze:'udlr',frogger:'udlro',tetris:'dlrt',pong:'ud',breakout:'lr',invaders:'lr',flappy:'o',racer:'dlro',four:'lro',dino:'do',tron:'udlr',hockey:'udlr',putt:'u',lander:'lor'}[base]||'';
 var gm=document.createElement('div');gm.className='gm';gm.setAttribute('aria-hidden','true');
 gm.innerHTML=marks.split('').map(function(m){return '<i class="g-'+m+'">'+GMK[m==='d'&&base==='tetris'?'x':m]+'</i>'}).join('');el.appendChild(gm);
 if(g==='four'){dropper(el,on);return}
 if(g==='dino'){runner(el,on);return}
 if(g==='hockey'){mallet(el,on);return}
 if(g==='putt'){putter(el,on);return}
 if(g==='lander'){drive(el,on,true);return}
 if(g==='racer'){drive(el,on);if(L){document.body.classList.add('hpon');window.dispatchEvent(new Event('resize'))}return}
 /* gestures */
 var sx=0,sy=0,lx=0,ly=0,fy0=0,t0=0,moved=0,acc=0,dropped=0,pos=(g==='pong')?7.5:15.5,lastT=-1,lastSend=0;
 var trail=0;function sendT(){var v=Math.round(pos);if(v===lastT)return;var n=Date.now();if(n-lastSend<35){if(!trail)trail=setTimeout(function(){trail=0;sendT()},40);return}lastSend=n;lastT=v;send('in','t='+v)}
 function pt(e){return e.touches?e.touches[0]:(e.changedTouches?e.changedTouches[0]:e)}
 function start(e){if(e.target.closest&&e.target.closest('#qx'))return;var t=pt(e);if(!t)return;sx=lx=t.clientX;sy=ly=fy0=t.clientY;t0=Date.now();moved=0;acc=0;dropped=0;if(g==='flappy'||g==='flappy2')send('in','d=u')}
 function move(e){if(e.cancelable)e.preventDefault();if(!t0)return;var t=pt(e);if(!t)return;var dx=t.clientX-lx,dy=t.clientY-ly,W=(L?window.innerWidth:el.clientWidth)||360,H=(L?window.innerHeight:el.clientHeight)||640;moved=Math.max(moved,Math.abs(t.clientX-sx)+Math.abs(t.clientY-sy));
  if(g==='snake'||g==='snake2'||g==='frogger'||g==='maze'||g==='tron'){var ax=t.clientX-sx,ay=t.clientY-sy;if(Math.max(Math.abs(ax),Math.abs(ay))>=22&&!(g==='frogger'&&dropped)){if(g==='frogger')dropped=1;send('in','d='+(Math.abs(ax)>Math.abs(ay)?(ax>0?'r':'l'):(ay>0?'d':'u')));sx=t.clientX;sy=t.clientY}}
  else if(g==='pong'){pos=Math.max(0,Math.min(15,pos+dy*15/(H*0.42)));sendT()}
  else if(g==='breakout'||g==='breakout2'||g==='invaders'||g==='invaders2'){pos=Math.max(0,Math.min(31,pos+dx*31/(W*0.62)));sendT()}
  else if(g==='tetris'||g==='tetris2'){acc+=dx;var step=Math.max(26,W/11);while(acc>=step){send('in','d=r');acc-=step}while(acc<=-step){send('in','d=l');acc+=step}
   var row=Math.max(28,H/22);while(t.clientY-sy>=row){send('in','d=d');sy+=row}if(t.clientY<sy)sy=t.clientY}
  lx=t.clientX;ly=t.clientY}
 function end(e){if(!t0)return;var tap=Date.now()-t0<300&&moved<22;var t=e&&(e.changedTouches?e.changedTouches[0]:e.clientY!==undefined?e:null);if(t&&(g==='tetris'||g==='tetris2')&&Date.now()-t0<320){var fy=t.clientY-fy0,fx=Math.abs(t.clientX-sx);if(fy>70&&fy>2*fx)send('in','d=x')}t0=0;dropped=0;if(tap&&(g==='tetris'||g==='tetris2'||g==='frogger'))send('in','d=u')}
 on(el,'touchstart',start,{passive:true});on(el,'touchmove',move,{passive:false});on(el,'touchend',end,{passive:true});on(el,'touchcancel',end,{passive:true});
 var md=0,tt=0;on(el,'touchstart',function(){tt=Date.now()},{passive:true});on(el,'mousedown',function(e){if(Date.now()-tt<800)return;md=1;start(e)});on(window,'mousemove',function(e){if(md)move(e)});on(window,'mouseup',function(){if(md){md=0;end()}});
 if(L){var mw=document.getElementById('mxw');on(mw,'touchstart',start,{passive:true});on(mw,'touchmove',move,{passive:false});on(mw,'touchend',end,{passive:true});on(mw,'touchcancel',end,{passive:true})} /* the picture is part of the touch pad */
 var AX={pong:{ArrowUp:-1,ArrowDown:1,w:-1,s:1},breakout:{ArrowLeft:-1,ArrowRight:1,a:-1,d:1}},ax=AX[g.replace('2','').replace('invaders','breakout')],kt=0,kd=0;
 if(ax){var stop=function(){clearInterval(kt);kt=0;kd=0};offs.push(stop);
  on(window,'keydown',function(e){var v=ax[e.key];if(!v)return;e.preventDefault();if(kd===v)return;stop();kd=v;var go=function(){pos=Math.max(0,Math.min(g.indexOf('pong')===0?15:31,pos+v*(g.indexOf('pong')===0?.8:1.4)));sendT()};go();kt=setInterval(go,45)});
  on(window,'keyup',function(e){if(ax[e.key]===kd)stop()});on(window,'blur',stop);return}
 on(window,'keydown',function(e){var m={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r',' ':(g==='tetris'||g==='tetris2')?'x':'u'}[e.key];if(!m)return;e.preventDefault();send('in','d='+m)})}
/* touch and mouse on the pad and the picture, one finger at a time */
function finger(el,on,down,slide,up){
 var id=null,mouse=false,areas=[el];if(L)areas.push(document.getElementById('mxw'));
 function quitHit(e){return e.target.closest&&e.target.closest('#qx')}
 function find(e){for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===id)return e.changedTouches[i]}
 areas.forEach(function(a){
  on(a,'touchstart',function(e){if(quitHit(e))return;if(e.cancelable)e.preventDefault();var t=e.changedTouches[0];id=t.identifier;down(t.clientX,t.clientY)},{passive:false});
  on(a,'touchmove',function(e){if(e.cancelable)e.preventDefault();var t=find(e);if(t)slide(t.clientX,t.clientY)},{passive:false});
  on(a,'touchend',function(e){var t=find(e);if(t){id=null;up(t.clientX,t.clientY,true)}},{passive:true});
  on(a,'touchcancel',function(e){if(find(e)){id=null;up(0,0,false)}},{passive:true})});
 on(el,'mousedown',function(e){if(quitHit(e))return;e.preventDefault();mouse=true;down(e.clientX,e.clientY)});
 on(window,'mousemove',function(e){if(mouse)slide(e.clientX,e.clientY)});on(window,'mouseup',function(e){if(mouse){mouse=false;up(e.clientX,e.clientY,true)}})}
/* Connect Four: the disc follows the finger across the columns and drops on lift */
function dropper(el,on){
 var col=3,last=0,wait=0;
 function at(x){var m=L&&document.getElementById('mx'),r=m&&m.getBoundingClientRect(),f=r&&r.width?(x-r.left)/r.width:x/(window.innerWidth||360);return Math.max(0,Math.min(6,Math.floor((f*32-5.5)/3)))}
 function mine(){return S.s===3&&S.l===Math.max(0,S.me)+1}
 function aim(c){col=c;clearTimeout(wait);var go=function(){last=Date.now();send('in','t='+col)};if(Date.now()-last<60)wait=setTimeout(go,60);else go()}
 function drop(){clearTimeout(wait);if(!mine())return;send('in','t='+col);send('in','d=x')}
 finger(el,on,function(x){aim(at(x))},function(x){var c=at(x);if(c!==col)aim(c)},function(x,y,ok){if(ok){col=at(x);drop()}});
 on(window,'keydown',function(e){var k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();aim(Math.max(0,Math.min(6,col+(k==='ArrowLeft'?-1:1))))}else if(k===' '||k==='ArrowDown'||k==='Enter'){e.preventDefault();drop()}});
 var c=SURF.cleanup;SURF.cleanup=function(){clearTimeout(wait);c()}}
/* Dino Run: tap jumps; a downward swipe ducks for as long as the finger stays */
function runner(el,on){
 var sy=0,jump=0,duck=0;
 function stop(){clearTimeout(jump);jump=0;clearInterval(duck);duck=0}
 function down(x,y){stop();sy=y;jump=setTimeout(function(){jump=0;send('in','d=u')},70)}
 function crouch(){if(duck)return;clearTimeout(jump);jump=0;send('in','d=d');duck=setInterval(function(){send('in','d=d')},300)}
 finger(el,on,down,function(x,y){if(y-sy>18)crouch()},function(){if(jump){clearTimeout(jump);jump=0;send('in','d=u')}clearInterval(duck);duck=0});
 on(window,'keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();send('in','d=d')}else if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();if(!e.repeat)send('in','d=u')}});
 var c=SURF.cleanup;SURF.cleanup=function(){stop();c()}}
/* Air Hockey: the mallet moves with the finger from wherever it is, so there is nothing to find or look at */
function mallet(el,on){
 var two=(S.me===1),x=two?27:3,y=7,lx=0,ly=0,last=0,wait=0,sent=-1;
 function push(){wait=0;var v=Math.round(x)*16+Math.round(y);if(v===sent)return;sent=v;last=Date.now();send('in','v='+v)}
 function soon(){if(wait)return;var d=Date.now()-last;if(d<40)wait=setTimeout(push,40-d);else push()}
 function move(dx,dy){var k=42/(window.innerWidth||390);two=(S.me===1);x=Math.max(two?16:0,Math.min(two?30:14,x+dx*k));y=Math.max(0,Math.min(14,y+dy*k));soon()}
 finger(el,on,function(a,b){lx=a;ly=b},function(a,b){move(a-lx,b-ly);lx=a;ly=b},function(){});
 on(window,'keydown',function(e){var m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!m)return;e.preventDefault();var k=(window.innerWidth||390)/42*2;move(m[0]*k,m[1]*k)});
 var c=SURF.cleanup;SURF.cleanup=function(){clearTimeout(wait);c()}}
/* Putting: swipe up from anywhere. How far sets power, how slanted sets aim; lift to throw, slide back down to cancel */
function putter(el,on){
 var sx=0,sy=0,v=0,up=0,last=0,aim=20,pw=40;
 function calc(x,y){var W=window.innerWidth||390,H=window.innerHeight||700;up=sy-y;pw=Math.max(0,Math.min(63,Math.round(up/(H*0.42)*63)));aim=Math.max(0,Math.min(40,20+Math.round((x-sx)/(W*0.36)*20)));v=aim*64+pw}
 function mine(){return S.s===3&&(S.n<2||S.l===Math.max(0,S.me)+1)}
 finger(el,on,function(x,y){sx=x;sy=y;up=0},function(x,y){calc(x,y);if(mine()&&Date.now()-last>70){last=Date.now();send('in','v='+(up>0?v:aim*64))}},function(x,y,ok){if(!ok)return;calc(x,y);if(!mine())return;if(up>30)send('in','d=x&v='+v);else send('in','v='+(20*64))});
 on(window,'keydown',function(e){var k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){aim=Math.max(0,Math.min(40,aim+(k==='ArrowLeft'?-1:1)))}else if(k==='ArrowUp'||k==='ArrowDown'){pw=Math.max(1,Math.min(63,pw+(k==='ArrowUp'?2:-2)))}else if(k!==' ')return;e.preventDefault();if(mine())send('in',(k===' '?'d=x&':'')+'v='+(aim*64+pw))})}
/* Grand Prix, one thumb anywhere: touching is the gas, sliding sideways steers, pulling down brakes. The car shifts itself.
   The held mask is repeated while anything is down so a dropped packet on the cart cannot stick or release a pedal. */
function drive(el,on,craft){
 if(!craft)el.classList.add('hp');
 var id=null,ax=0,ay=0,touch=0,mouse=false,keys={},mask=0,offT=0,gearAt=0;
 function push(){send('in','h='+mask)}
 function set(){var m=touch,k;for(k in keys)m|=keys[k];if(m===mask)return;mask=m;push();clearTimeout(offT);if(!m)offT=setTimeout(push,120)}
 function down(x,y){ax=x;ay=y;touch=16;set()}
 function slide(x,y){var dx=x-ax,dy=y-ay,m=!craft&&dy>55&&dy>Math.abs(dx)?32:16;if(dx<-16)m|=4;else if(dx>16)m|=8;
  if(dx>48)ax=x-48;else if(dx<-48)ax=x+48; /* the centre follows the thumb, so reversing is immediate */
  touch=m;set()}
 function up(){id=null;mouse=false;touch=0;set()}
 function find(e){for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===id)return e.changedTouches[i]}
 var areas=[el];if(L)areas.push(document.getElementById('mxw'));
 areas.forEach(function(a){
  on(a,'touchstart',function(e){if(e.target.closest&&e.target.closest('#qx'))return;if(e.cancelable)e.preventDefault();var t=e.changedTouches[0];id=t.identifier;down(t.clientX,t.clientY)},{passive:false});
  on(a,'touchmove',function(e){if(e.cancelable)e.preventDefault();var t=find(e);if(t)slide(t.clientX,t.clientY)},{passive:false});
  on(a,'touchend',function(e){if(find(e))up()},{passive:true});on(a,'touchcancel',function(e){if(find(e))up()},{passive:true})});
 on(el,'mousedown',function(e){if(e.target.closest&&e.target.closest('#qx'))return;e.preventDefault();mouse=true;down(e.clientX,e.clientY)});
 on(window,'mousemove',function(e){if(mouse)slide(e.clientX,e.clientY)});on(window,'mouseup',function(){if(mouse)up()});
 var K={ArrowUp:16,ArrowDown:32,ArrowLeft:4,ArrowRight:8,w:16,s:32,a:4,d:8,z:16,' ':16,x:32};
 function kb(e){var k=e.key.length===1?e.key.toLowerCase():e.key,bit=K[k];if(!bit)return;e.preventDefault();if(e.type==='keydown')keys[k]=bit;else delete keys[k];set()}
 on(window,'keydown',kb);on(window,'keyup',kb);on(window,'blur',function(){keys={};up()});
 var rep=setInterval(function(){if(mask)push()},300),c=SURF.cleanup;SURF.cleanup=function(){clearInterval(rep);clearTimeout(offT);c()};
 /* two gears, shifted for the player: up past 145 km/h, back down under 120 */
 SURF.tick=craft?null:function(){if(S.s!==3||Date.now()-gearAt<250)return;var v=S.p2|0,d=v>=145?'u':v<120?'d':null;if(d){gearAt=Date.now();send('in','d='+d)}}}

/* ---------- challenges: same seed, one attempt each, seven days; everything is a popup over the current screen ---------- */
var SHARE='https://arcade.hbnightflyers.com/?c=';
function chGame(k){var g=ginfo(k);return g?g.n:k}
function pop(inner){closePop();var o=document.createElement('div');o.className='pop';o.id='pop';o.innerHTML='<div class="popc" role="dialog" aria-modal="true">'+inner+'</div>';document.body.appendChild(o);
 o.addEventListener('click',function(e){if(e.target===o||(e.target.closest&&e.target.closest('[data-x]')))closePop()});return o}
function closePop(){var o=document.getElementById('pop');if(o)o.parentNode.removeChild(o)}
function phead(t){return '<div class="mh"><strong class="lbt">'+t+'</strong><button class="btn sm" data-x>Close</button></div>'}
function rankKey(c,r){return DUEL[c.game]?r.score-(r.opp||0):r.score}
function counted(r){return r.done||r.forfeit}
function key(c,r){return r.done?rankKey(c,r):-2e6}
function plink(n){return 'https://hbnightflyers.com/?player='+encodeURIComponent(n)}
function chRows(c){var done=c.runs.filter(counted),out='';
 c.runs.forEach(function(r){var pl='·',v='Playing';if(counted(r)){var k=key(c,r),above=done.filter(function(x){return key(c,x)>k}).length,tie=done.filter(function(x){return key(c,x)===k}).length>1;pl=(tie?'T':'')+(above+1);v=r.forfeit?'Forfeit':DUEL[c.game]?r.score+'-'+(r.opp||0):String(r.score)}
  out+='<a class="lr'+(r.me?' me':'')+'" href="'+plink(r.name)+'"><span class="pl">'+pl+'</span><span class="nm">'+esc(r.name)+'</span><span class="vl">'+v+'</span></a>'});
 if(c.to&&!c.runs.some(function(r){return r.name===c.to}))out+='<a class="lr" href="'+plink(c.to)+'"><span class="pl">·</span><span class="nm">'+esc(c.to)+'</span><span class="vl">'+(c.open?'To play':'No play')+'</span></a>';
 return out}
function beatTxt(c){var r=c.runs.filter(function(x){return x.name===c.by&&counted(x)})[0]||c.runs.filter(function(x){return !x.me&&counted(x)})[0];if(!r||r.forfeit)return'';
 return DUEL[c.game]?(r.score>(r.opp||0)?'beat the CPU ':'lost to the CPU ')+r.score+'-'+(r.opp||0):'scored '+r.score}
function beatNum(c){var r=c.runs.filter(function(x){return x.name===c.by&&counted(x)&&!x.forfeit})[0];return r?(DUEL[c.game]?'win by more than '+(r.score-(r.opp||0)):'beat '+r.score):''}
function chNote(c){var b=beatNum(c);return 'One attempt on '+esc(c.by)+'’s course. Higher score wins.'+(b?' To win: '+b+'.':'')+' '+days(c)+'.'}
function chLand(code){var o=pop(phead('Challenge')+'<div class="popl"><div class="spin"></div></div>');
 chFetch(code,function(j){var c=j&&j.link;if(!document.body.contains(o))return;
  if(!j){o.querySelector('.popl').innerHTML='<p class="lead">Offline</p>';return}
  if(!c){chList(code);return}
  var st=stateOf(c);if(c.mine||(st!=='turn'&&st!=='open')){chList(code);return}
  var b=beatTxt(c);
  o=pop(phead(esc(c.by)+' challenges you')+'<div class="mq">'+screen(c.game)+'</div><p class="gnote"><b>'+esc(c.by)+'</b> '+(b||'played')+' in <b>'+chGame(c.game)+'</b>. '+(beatNum(c)?'To win: '+beatNum(c)+'. ':'')+'You get one attempt on the same course. '+days(c)+'.</p>'+guide(c.game)+'<button class="btn primary big3" data-play="'+c.code+'">Play</button><button class="btn big3" data-x>Not now</button>');
  o.firstChild.classList.add('cabpop');paintArt();
  o.querySelector('[data-play]').onclick=function(){chPlay(c)}})}
function mineRun(c){return c.runs.filter(function(r){return r.me})[0]||null}
function days(c){var h=Math.ceil((c.exp-Date.now())/36e5);return !c.open||h<=0?'Ended':(h>24?Math.ceil(h/24)+'d left':h+'h left')}
/* one place decides what a challenge means for the person looking at it */
function stateOf(c){var m=mineRun(c);
 if(!m)return !c.open?'ended':c.toMe?'turn':c.mine?'waiting':'open';
 if(counted(m)&&c.runs.some(function(r){return !r.me&&counted(r)}))return'result';
 return c.open?'waiting':'ended'}
function outcome(c){var m=mineRun(c),o=c.runs.filter(function(r){return !r.me&&counted(r)});if(!m||!counted(m)||!o.length)return'';var k=key(c,m),top=Math.max.apply(null,o.map(function(r){return key(c,r)}));return k>top?'Won':k<top?'Lost':'Tie'}
function rival(c){var o=c.runs.filter(function(r){return !r.me});return c.mine?(c.to||(o.length===1?o[0].name:null)):c.by}
function chCard(c){var st=stateOf(c),btn='';
 if((st==='turn'||st==='open')&&!c.mine)btn+='<button class="btn primary sm" data-play="'+c.code+'">Play</button>';
 if(st==='result'&&rival(c))btn+='<button class="btn primary sm" data-re="'+c.code+'">Rematch</button>';
 if(c.open&&!c.toMe&&(st==='waiting'||st==='open'))btn+='<button class="btn sm" data-share="'+c.code+'">Share</button>';
 var tag=st==='result'?outcome(c):st==='ended'?'Ended':days(c);
 return '<div class="chc"><div class="mh"><span><b>'+chGame(c.game)+'</b> · '+esc(c.by)+(c.to?' to '+esc(c.to):'')+'</span><span class="small">'+tag+'</span></div>'+chRows(c)+(btn?'<div class="chbtns">'+btn+'</div>':'')+'</div>'}
function chTally(){var t={turn:0,waiting:0,open:0,result:0,ended:0};(CHL||[]).forEach(function(c){t[stateOf(c)]++});return t}
function chFetch(code,cb){chFlush();rpc('arcade_ch_list',{p_name:P?P.name:null,p_code:code||null},6000).then(function(j){CHL=(j.list=(j.list||[]).filter(function(c){return !!ginfo(c.game)}));CHREC=j.record||[];paintLobby();cb&&cb(j)}).catch(function(){cb&&cb(null)})}
function chRefresh(){if(!document.hidden&&mode==='m'&&view==='games'&&!document.getElementById('pop'))chFetch()}
setInterval(chRefresh,60000);document.addEventListener('visibilitychange',chRefresh);
function byCode(list,code){return list.filter(function(x){return x.code===code})[0]}
function chWire(o,list,seen){[].forEach.call(o.querySelectorAll('[data-play]'),function(b){b.onclick=function(){var c=byCode(list,b.getAttribute('data-play'));if(!c)return;if(seen)chPlay(c);else ready(c.game,chGame(c.game),function(){chPlay(c)},chNote(c))}});
 [].forEach.call(o.querySelectorAll('[data-re]'),function(b){b.onclick=function(){var c=byCode(list,b.getAttribute('data-re'));if(c)needName(function(){startNew(c.game,rival(c))})}});
 [].forEach.call(o.querySelectorAll('[data-share]'),function(b){b.onclick=function(){share(b.getAttribute('data-share'),b,byCode(list,b.getAttribute('data-share')))}})}
var SEC=[['turn','Your turn'],['open','Open'],['waiting','Waiting'],['result','Results'],['ended','Ended']];
function chList(code){CHLAND=0;pop(phead('Challenges')+'<button class="btn primary" id="chnew">New challenge</button><div class="popl"><div class="spin"></div></div>'+(pushOK()?'<button class="btn sm" id="chpush">Notifications</button>':''));
 document.getElementById('chnew').onclick=function(){needName(function(){pickOpp(function(to){pickGame(to)})})};
 pushButton();
 chFetch(code,function(j){var o=document.getElementById('pop'),el=o&&o.querySelector('.popl');if(!el)return;
  if(!j){el.innerHTML='<p class="lead">Offline</p>';return}
  var list=(j.list||[]).slice(),out='';
  if(j.link){list=list.filter(function(c){return c.code!==j.link.code});out+=chCard(j.link)}
  SEC.forEach(function(sec){var a=list.filter(function(c){return stateOf(c)===sec[0]});if(a.length)out+='<div class="chsec">'+sec[1]+'</div>'+a.map(chCard).join('')});
  if(CHREC.length)out+='<div class="chsec">Head to head · W-L-T</div>'+CHREC.map(function(r){return '<a class="lr rec" href="'+plink(r.name)+'"><span class="nm">'+esc(r.name)+'</span><span class="vl">'+r.w+'-'+r.l+'-'+r.t+'</span></a>'}).join('');
  el.innerHTML=out||'<p class="lead">No challenges</p>';chWire(o,j.link?list.concat([j.link]):list)})}
/* opponent: people you have played first, then every league name; or anyone holding the link */
function pickOpp(cb){var o=pop(phead('Opponent')+'<input class="chu" id="oq" placeholder="Name" aria-label="Name" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn" id="oany">Anyone with link</button><div class="popl"><div class="names" id="ol"></div></div>');
 var q=o.querySelector('#oq'),l=o.querySelector('#ol'),all=[];
 function paint(){var f=q.value.trim().toLowerCase(),me=P?P.name.toLowerCase():'',seen={},a=[];
  (CHREC||[]).map(function(r){return r.name}).concat(all).forEach(function(n){var k=String(n).toLowerCase();if(!seen[k]&&k!==me&&k.indexOf(f)>=0){seen[k]=1;a.push(n)}});
  a=a.filter(isStar).concat(a.filter(function(n){return !isStar(n)}));
  l.innerHTML=a.map(function(n){var on=isStar(n);return '<span class="pn"><button class="btn sm" data-n="'+esc(n)+'">'+esc(n)+'</button><button class="btn sm st_" data-s="'+esc(n)+'" aria-pressed="'+on+'" aria-label="Star '+esc(n)+'">'+(on?'★':'☆')+'</button></span>'}).join('');
  [].forEach.call(l.querySelectorAll('[data-s]'),function(b){b.onclick=function(){toggleStar(b.getAttribute('data-s'));paint()}});
  [].forEach.call(l.querySelectorAll('[data-n]'),function(b){b.onclick=function(){cb(b.getAttribute('data-n'))}})}
 function use(n){all=(n||[]).map(function(x){return typeof x==='string'?x:x&&x.name}).filter(Boolean);paint()}
 q.oninput=paint;o.querySelector('#oany').onclick=function(){cb(null)};
 try{use(JSON.parse(ls('hbme_names')||'[]'))}catch(e){}
 rpc('arcade_known_names',{},6000).then(function(n){if(n&&n.length&&document.body.contains(l))use(n)}).catch(function(){})}
function pickGame(to){var o=pop(phead(to?'Challenge '+esc(to):'Challenge')+'<div class="popl"><div class="names">'+GAMES.map(function(g){return '<button class="btn sm" data-g="'+g.k+'">'+g.n+'</button>'}).join('')+'</div></div>');
 [].forEach.call(o.querySelectorAll('[data-g]'),function(b){b.onclick=function(){var k=b.getAttribute('data-g');ready(k,chGame(k),function(){startNew(k,to)},'You play first. '+(to?esc(to):'Your friend')+' then plays the same course once. Higher score wins.')}})}
/* you play first; your score is sent when the game ends */
function startNew(k,to){closePop();var g=ginfo(k);view='games';open(g.a[1]||g.k,!!g.a[2],'play');RM={to:to}}
function share(code,btn,c){var u=SHARE+code,t=c?c.by+' challenges you to '+chGame(c.game)+(beatNum(c)?'. To win: '+beatNum(c)+'.':'.')+' Tap to play:':'Arcade challenge: tap to play',full=t+' '+u;
 function copied(){if(btn){btn.textContent='Link copied'}}
 function fallback(){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(full).then(copied,show)}else show()}
 function show(){var t=document.createElement('input');t.className='chu';t.readOnly=true;t.value=full;if(btn&&btn.parentNode){btn.parentNode.parentNode.appendChild(t);t.focus();t.select();try{if(document.execCommand('copy'))copied()}catch(e){}}}
 if(navigator.share)navigator.share({title:c?c.by+' challenges you':'Arcade challenge',text:t,url:u}).catch(function(e){if(!e||e.name!=='AbortError')fallback()});else fallback()}
function needName(cb){if(P)return cb(P.name);ME.pick({keep:false,done:function(n){if(n)cb(n)}})}
function chPlay(c){needName(function(n){
 rpc('arcade_ch_start',{p_device:DEV,p_name:n,p_code:c.code},6000).then(function(j){
  if(!j.ok){chList(c.code);return}
  closePop();var g=ginfo(c.game);view='games';open(c.game,!!g.a[2],'play',+j.ch.seed);CH=j.ch}).catch(function(){var o=document.getElementById('pop');if(o)o.querySelector('.popl').innerHTML='<p class="lead">Offline</p>'})})}
/* results are queued so a dropped connection never loses an attempt */
function chQ(){try{return JSON.parse(ls('hbnfch')||'[]')}catch(e){return[]}}
function chFlush(){var a=chQ();if(!a.length)return;var it=a[0];rpc('arcade_ch_finish',it,6000).then(function(j){ls('hbnfch',JSON.stringify(chQ().filter(function(x){return x.p_code!==it.p_code})));
  if(j&&j.ok){kick();if(CH&&CH.code===it.p_code){CHR=j.ch;paintCh()}else chFetch()}chFlush()}).catch(function(){})}
function chDone(r){if(!CH||!r)return;var a=chQ();a.push({p_device:DEV,p_code:CH.code,p_score:r.score,p_opp:r.opp});ls('hbnfch',JSON.stringify(a.slice(-10)));chFlush()}
function chMake(r,seed,to,btn){needName(function(n){if(btn){btn.disabled=true}
 rpc('arcade_ch_create',{p_device:DEV,p_name:n,p_game:r.game,p_seed:seed,p_score:r.score,p_opp:r.opp,p_to:to||null},6000).then(function(j){if(btn)btn.disabled=false;if(!j.ok)throw Error('x');MADE={seed:seed,code:j.ch.code};kick();chFetch();
  var o=pop(phead((to?'Sent · ':'Challenge · ')+chGame(r.game))+'<div class="popl">'+chRows(j.ch)+'<div class="chcode">'+j.ch.code+'</div><button class="btn primary" data-share="'+j.ch.code+'">Share</button></div>');chWire(o,[j.ch])}).catch(function(){if(btn){btn.disabled=false;btn.textContent='Offline'}else pop(phead('Challenge')+'<div class="popl"><p class="lead">Not sent</p></div>')})})}
function paintCh(){var el=document.getElementById('chr');if(!el||!CH)return;var c=CHR||CH,res_=document.getElementById('chres'),w=outcome(c);
 el.innerHTML='<div class="tt">Challenge · '+c.code+'</div>'+chRows(c);
 if(res_&&w)res_.textContent=w==='Won'?'You win':w==='Lost'?'You lose':'Tie'}

/* ---------- notifications: only for the installed app, only after a tap ---------- */
var VAPID='BGqM7IrUe5Ez6cHuaTAXxm8XoPk90p4gSJRwUbWv2G4cZ4irHafzJ3xInQyNWT9vT68adIF2ycN7BRJ293hE5pA';
function kick(){try{fetch('https://arcade.hbnightflyers.com/push/kick',{method:'POST',mode:'no-cors',keepalive:true}).catch(function(){})}catch(e){}}
function pushOK(){return !!L&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&(navigator.standalone===true||!!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches))}
function pushSub(){return navigator.serviceWorker.register('/sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(reg){return reg.pushManager.getSubscription().then(function(s){return{reg:reg,sub:s}})})}
function pushSave(sub,on){return rpc('arcade_push_set',{p_device:DEV,p_name:P?P.name:null,p_endpoint:sub.endpoint,p_on:on},6000)}
function vkey(){var b=atob(VAPID.replace(/-/g,'+').replace(/_/g,'/')+'='),a=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function pushButton(){var b=document.getElementById('chpush');if(!b)return;
 pushSub().then(function(x){var on=!!x.sub&&Notification.permission==='granted';b.textContent=Notification.permission==='denied'?'Notifications blocked in Settings':on?'Notifications on':'Turn on notifications';b.disabled=Notification.permission==='denied';
  b.onclick=function(){if(on){pushSave(x.sub,false).catch(function(){});x.sub.unsubscribe().then(pushButton);return}
   needName(function(){Notification.requestPermission().then(function(p){if(p!=='granted')return pushButton();
    x.reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:vkey()}).then(function(s){return pushSave(s,true)}).then(pushButton).catch(function(){b.textContent='Unavailable'})})})}}).catch(function(){b.textContent='Unavailable'})}
/* the subscription follows whoever this app is signed in as */
function pushSync(){if(pushOK()&&P&&Notification.permission==='granted')pushSub().then(function(x){if(x.sub)pushSave(x.sub,true).catch(function(){})}).catch(function(){})}
if(L&&'serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.code&&mode!=='p'&&mode!=='c')chLand(e.data.code)});
function canChallenge(r){return !!r&&r.pm!=='practice'&&r.mode!=='vs'&&SEED&&S.e===SEED}

function mkres(quit){
 var base=gname(),n=S.n,me=Math.max(0,S.me),mine=me===1?S.p2:S.p1,opp=me===1?S.p1:S.p2,dur=Math.max(3,Math.round((Date.now()-playStart)/1000)),m='solo',r='solo';
 if(DUEL[base]&&n===1){m='cpu';mine=S.p1;opp=S.p2;r=S.w===1?'win':S.w===2?'loss':'draw'}
 else if(n>1){m='vs';r=S.w===0?'draw':(S.w===me+1?'win':'loss')}
 if(quit&&m!=='solo'&&PM!=='practice')return null;
 return{pm:PM,game:base,mode:m,score:Math.max(0,mine|0),opp:m==='solo'?null:Math.max(0,opp|0),result:r,extra:S.x|0,dur:dur}}
function quit(){ // finish the round now: a solo score still counts, then the matrix returns to its animation
 var r=(S.s===3&&playStart)?mkres(true):null;
 killSurf();send('exit');if(r&&P)submit(r,P.name);if(r)chDone(r);CH=null;RM=false;
 playStart=0;pend=0;S.s=0;S.me=-1;mode='';sig='';view='games';draw();
 if(r&&!P&&!ME.profile().guest&&r.pm!=='practice'&&r.score>0)ME.pick({done:function(n){if(n)submit(r,n)}})}

/* ---------- results ---------- */
var CR=null;
function endWhy(b){var t={snake:'You bit your own tail',tetris:'The stack reached the top',flappy:'You hit a pipe or the ground',dino:'You hit an obstacle',maze:'Out of lives',lander:'Out of ships',frogger:'Out of frogs',invaders:'Out of bases, or the invaders landed',putt:'All 10 putts done',
  breakout:S.w===1?'Both walls cleared':'Out of balls',racer:(S.x|0)>0?'Race finished':'Time ran out'}[b];return t?'<div class="small">'+t+'</div>':''}
function over(){
 killSurf();hint('');
 if(LT&&S.n>1){ltOver();return}
 var base=gname(),n=S.n,me=Math.max(0,S.me),cpu=!!DUEL[base]&&n===1,prac=PM==='practice',head,sub='',two=n>1;lastTwo=two;
 if(two||cpu){var win=S.w===0?0:(cpu?(S.w===1?1:-1):(S.w===me+1?1:-1));head=win===0?'Draw':win>0?'You win':'You lose';
  sub=base==='four'?'':'<div class="vs"><span class="d1">'+(cpu?S.p1:(me===0?S.p1:S.p2))+'</span><i>'+(cpu?'you vs CPU':'final')+'</i><span class="d2">'+(cpu?S.p2:(me===0?S.p2:S.p1))+'</span></div>'}
 else{head='Score '+S.p1;sub=endWhy(base)+'<div class="small">'+({snake:'apples',tetris:'points',flappy:'pipes',dino:'obstacles',putt:'putts made'}[base]||'points')+'</div>'}
 var r=S.r|0,mine=(r>>me)&1,theirs=(r>>(1-me))&1,oth=me===0?'Player 2':'Player 1';
 var again=two?(mine?'<button class="btn primary" id="ag" disabled>Waiting for '+oth+'…</button>':'<button class="btn primary" id="ag">'+(theirs?'Rematch: '+oth+' is ready':'Play again')+'</button>'):'<button class="btn primary" id="ag">Play again</button>';
 var chal=!!CH&&!two,can=!chal&&canChallenge(CR);
 if(chal)again='<button class="btn primary" id="ag">Rematch</button>';
 h('<div class="center over"><p class="lead">'+title()+(prac?' · practice':'')+' · game over</p><div class="res" id="chres">'+head+'</div>'+sub+'<div class="sv" id="sv" hidden></div>'+(prac?'':saveRow())+(prac?(L?'':'<p class="small">Practice: not scored</p>'):chal?'<div class="top" id="chr"></div>':'<div class="top" id="top"></div>')+(can?'<button class="btn wide" id="chm">Challenge</button>':'')+(two&&theirs&&!mine?'<p class="small">'+oth+' wants a rematch</p>':'')+'<div class="duo wide">'+again+'<button class="btn" id="mn">Change game</button></div><button class="lk big2" id="ex">Exit arcade</button>'+'</div>');
 var sb=document.getElementById('save'),nm=document.getElementById('nm'),res_=CR;
 if(sb)sb.onclick=function(){var guest=ME.profile().guest;ME.pick({keep:guest,done:function(n){if(n){submit(res_,n);sig='';draw()}}})};
 if(nm)nm.onclick=function(){var sv=SAVED;if(!sv)return;ME.pick({done:function(n){if(n===sv.name)return;move(sv,n);if(n)sv.name=n;else SAVED=null,CR=null;sig='';draw()}})};
 function leave(v){send('exit');CH=null;RM=false;pend=0;S.s=0;S.me=-1;mode='';sig='';view=v;draw()}
 var cm=document.getElementById('chm');if(cm)cm.onclick=function(){var r0=CR,s0=SEED;needName(function(){pickOpp(function(to){closePop();chMake(r0,s0,to,cm)})})};
 document.getElementById('ag').onclick=function(){if(!mine){if(chal){RM={to:rival(CHR||CH)};CH=null}CHR=null;SEED=newSeed();send('again','e='+SEED);S.r=(S.r|0)|(1<<me);if(two){sig='';draw()}}};
 document.getElementById('mn').onclick=function(){leave('games')};
 document.getElementById('ex').onclick=function(){send('exit');if(L){leave('games');return}if(window.__arcadeExitFn){S.s=0;S.me=-1;mode='';sig='';view='games';window.__arcadeExitFn();draw()}else location.href='../index.html'};
 if(chal){paintCh()}else if(!prac){if(lastSub&&lastSub.ok)showSaved(lastSub);loadTop(false)}}
function saveRow(){if(SAVED&&SAVED.play===playId)return '<div class="who"><span class="wn">'+esc(SAVED.name)+'</span><button class="lk" id="nm">Not you?</button></div>';
 return CR&&CR.score>0&&!P?'<button class="btn primary" id="save">Save score</button>':''}
function topRows(a,game,m){var pl={};((a&&a.players)||[]).forEach(function(p){pl[p.id]=p});
 var rows=((a&&a.agg)||[]).filter(function(x){return x.game===game&&x.mode===m}).map(function(x){var p=pl[x.pid]||{};return{pid:x.pid,name:p.hbnf_name||p.name||'?',v:m==='solo'?+x.best:+x.wins}});
 rows=rows.filter(function(x){return x.v>0}).sort(function(x,y){return y.v-x.v||x.name.localeCompare(y.name)});return rows}
function loadTop(force){
 var el=document.getElementById('top');if(!el||!CR||CR.pm==='practice')return;var key=CR.game+':'+CR.mode;if(!force&&TOP&&topFor===key){paintTop();return}
 rpc('arcade_agg',{},6000).then(function(a){TOP=a;topFor=key;paintTop();overlayTop()}).catch(function(){})}
function mine(r){return!!P&&String(r.name).toLowerCase()===P.name.toLowerCase()}
function paintTop(){var el=document.getElementById('top');if(!el||!CR||!TOP)return;var rows=topRows(TOP,CR.game,CR.mode),g=ginfo(CR.game);if(!rows.length){el.innerHTML='';return}
 var unit=CR.mode==='solo'?'':' wins';
 el.innerHTML='<div class="tt">Top '+Math.min(5,rows.length)+' · '+(g?g.n:'')+(CR.mode==='cpu'?' vs CPU':CR.mode==='vs'?' 2 players':'')+'</div>'+rows.slice(0,5).map(function(r,i){return '<div class="lr'+(mine(r)?' me':'')+'"><span class="pl">'+(i+1)+'</span><span class="nm">'+esc(r.name)+(mine(r)?' (you)':'')+'</span><span class="vl">'+r.v+unit+'</span></div>'}).join('')}
var ovFor=0;
function overlayTop(){ // after the final score has been seen, show the board on the matrix for a few seconds
 if(L||!CR||!TOP||S.me!==0||CR.pm==='practice'||ovFor===playId)return;var rows=topRows(TOP,CR.game,CR.mode).slice(0,5);if(rows.length<1)return;ovFor=playId;
 var ent=rows.map(function(r,i){return(i+1)+' '+String(r.name).toUpperCase().slice(0,10)+' '+r.v});
 setTimeout(function(){if(S.s!==4)return;try{fetch(EL+'/json/state',{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify({v:true,HBNF:{overlay:{id:'arc'+Date.now().toString(36),kind:'scoreboard',ttlMs:9000,label:String(CR.game).toUpperCase(),entries:ent}}})}).catch(function(){})}catch(e){}},3200)}

/* ---------- leaderboards ---------- */
function loadStats(cb){
 if(window.HBStats)return cb();
 var n=0,b=L?'/arcade/stats/':'../stats/',u=[L?'/arcade/board.js?v=119':'../board.js?v=119',b+'hbdata.js?v=97',b+'hbseason.js?v=97',b+'hbstats.js?v=97'];
 (function nx(){if(n>=u.length)return cb();var s=document.createElement('script');s.src=u[n++];s.onload=nx;s.onerror=function(){cb('x')};document.head.appendChild(s)})()}
function boardsFor(k){var M=HBStats.MODES[k],out=[],multi=Object.keys(M).filter(function(m){return m!=='solo'}).length>1;
 Object.keys(M).forEach(function(m){if(m==='solo'){out.push({t:'High score',id:'arc_'+k+'_best'});out.push({t:'Average',id:'arc_'+k+'_avg'})}
  else{var p=multi?(m==='cpu'?'CPU ':'2P '):'';out.push({t:p+(multi?'wins':'Wins'),id:'arc_'+k+'_'+m+'_wins'});out.push({t:p+(multi?'rate':'Win rate'),id:'arc_'+k+'_'+m+'_rate'});out.push({t:p+(multi?'streak':'Streak'),id:'arc_'+k+'_'+m+'_streak'})}});
 return out}
function lbview(){
 hint('');var tabs='';
 GAMES.forEach(function(g){tabs+='<button class="t" data-g="'+g.k+'" aria-pressed="'+(g.k===lbGame)+'">'+g.n+'</button>'});
 h('<div class="lbv"><div class="mh"><button class="btn sm" id="lbk">Back</button><strong class="lbt">Leaderboards</strong>'+(L?'<span></span>':'<a class="btn sm" href="../stats/index.html">All stats</a>')+'</div><div class="lbg" id="lbg">'+tabs+'</div><div class="lbs" id="lbs"></div><div class="lbl" id="lbl"><div class="spin"></div></div></div>');
 document.getElementById('lbk').onclick=function(){view='games';sig='';draw()};
 [].forEach.call(V.querySelectorAll('#lbg .t'),function(b){b.onclick=function(){lbGame=b.getAttribute('data-g');lbTab=0;paintLB()}});
 function bad(){var e=document.getElementById('lbl');if(e)e.innerHTML='<p class="lead">Offline. Leaderboards need internet.</p>'}
 loadStats(function(err){if(err)return bad();HBStats.load().then(function(m){LB=m;paintLB()}).catch(bad)})}
function paintLB(){
 if(!LB||view!=='lb')return;var bs=boardsFor(lbGame);if(lbTab>=bs.length)lbTab=0;
 [].forEach.call(V.querySelectorAll('#lbg .t'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-g')===lbGame))});
 document.getElementById('lbs').className='lbs'+(bs.length>5?' six':'');document.getElementById('lbs').innerHTML=bs.map(function(b,i){return '<button class="t sm" data-i="'+i+'" aria-pressed="'+(i===lbTab)+'">'+b.t+'</button>'}).join('');
 [].forEach.call(V.querySelectorAll('#lbs .t'),function(b){b.onclick=function(){lbTab=+b.getAttribute('data-i');paintLB()}});
 var b=bs[lbTab],bd=HBStats.board(LB,b.id),el=document.getElementById('lbl'),myKey=null;
 if(P){var nm=String(P.hbnf_name||P.name).toLowerCase();myKey=Object.keys(LB.profiles).filter(function(x){return x.toLowerCase()===nm||String(LB.profiles[x].name||'').toLowerCase()===nm})[0]||null}
 if(!bd||!bd.rows.length){el.innerHTML='<p class="lead">'+(L?'No scores yet':'No scores yet. Be the first.')+'</p>';return}
 var fm=bd.stat.fmt||HBStats.fmt.int;
 el.innerHTML=bd.rows.slice(0,50).map(function(r){return '<a class="lr'+(r.key===myKey?' me':'')+'" href="'+(L?'https://hbnightflyers.com/?player='+encodeURIComponent(r.name):'../stats/index.html#p/'+encodeURIComponent(r.key))+'"><span class="pl">'+r.place+'</span><span class="nm">'+esc(r.name)+'</span><span class="vl">'+esc(fm(r.v))+'</span></a>'}).join('')+(L?'':'<a class="lk big2" href="../stats/index.html#b/'+b.id+'">Open full board</a>')}

/* phone: the title returns to game selection from any screen */
if(L){var HM=document.getElementById('home');if(HM)HM.onclick=function(e){e.preventDefault();if(SURF)quit();else{send('exit');pend=0;playStart=0;S.s=0;S.me=-1}view='games';mode='';sig='';draw()}}

/* share link: ?c=CODE opens that challenge over the game list */
(function(){var m=/[?&]c=([A-Za-z0-9]{4,10})/.exec(location.search);if(!m)return setTimeout(function(){chFetch()},0);
 try{history.replaceState(null,'',location.pathname)}catch(e){}setTimeout(function(){chLand(m[1].toUpperCase())},300)})();

/* ---------- state machine ---------- */
var BK={x:0,w:1};function brkWall(){if(S.s!==3){BK.x=0;BK.w=1}else{if((S.x|0)<BK.x)BK.w=2;BK.x=S.x|0}return BK.w}
var RL=-1,tT=0,LP={l:-1,t:0,pos:0};
/* lap progress: the engine does not report it, so integrate the reported speed (km/h to track units per second); the lap is 4400 units */
function lapPct(){var now=Date.now();if(S.s!==3){LP.l=-1;return 0}
 if(LP.l!==(S.l|0)){LP.l=S.l|0;LP.pos=0;LP.t=now;return 0}
 var dt=Math.min(.6,(now-LP.t)/1000);LP.t=now;if(!document.getElementById('pz'))LP.pos+=((S.p2|0)/3.6)*dt;
 return Math.max(0,Math.min(99,Math.floor(LP.pos/44)))}
function toast(m){var e=document.getElementById('tst');if(!e){e=document.createElement('div');e.id='tst';e.className='tst';e.setAttribute('role','status');(L?L.pad():document.body).appendChild(e)}e.textContent=m;e.hidden=false;clearTimeout(tT);tT=setTimeout(function(){e.hidden=true},3600)}
function racerNote(){if(S.s!==3)return;var l=S.l|0;if(RL>=0&&l>RL)toast(l<GPLAPS?'Lap '+l+' of '+GPLAPS+'. Plus 65 s':'Final lap');RL=l}
function hud(){if(SURF&&SURF.tick)SURF.tick();var el=document.getElementById('hud');if(!el||(S.s!==3&&S.s!==2))return;var g=gname(),b=g.replace('2',''),t;
 if(S.s===2){if(!held_())return;t='<span>Start '+Math.max(1,Math.ceil(S.cd/1000))+'</span>';if(el.innerHTML!==t)el.innerHTML=t;return}
 if(b==='racer')racerNote();
 if(b==='four')t=(S.l===Math.max(0,S.me)+1?'<span class="d'+(S.l|0)+'">Your turn</span>':'<span class="d'+(S.l|0)+'">'+(S.n>1?'Player '+(S.l|0):'CPU')+'</span>');
 else if(b==='putt'){t=S.n>1?'<span class="d1">P1 '+(S.p1|0)+'</span><span class="d2">P2 '+(S.p2|0)+'</span><span class="d'+(S.l|0)+'">'+(S.l===Math.max(0,S.me)+1?'Your putt':'Waiting')+'</span>':'<span>Putt '+Math.min(10,(S.x|0)+1)+' of 10</span><span>Made '+(S.p1|0)+'</span>';
  if(L){var w=S.wind;t+='<span class="putt-wind">'+(typeof w==='number'&&w>=-4&&w<=4&&w===Math.floor(w)?(w===0?'Wind: calm':'Wind: '+(w<0?'← Left':'Right →')+' · '+Math.abs(w)+'/4'):'Wind: unavailable')+'</span>'}}
 else if(S.n>1||DUEL[b])t='<span class="d1">'+(S.n>1?'P1 ':'You ')+(S.p1|0)+'</span><span class="d2">'+(S.n>1?'P2 ':'CPU ')+(S.p2|0)+'</span>'+({pong:'<span class="sm">First to '+PW+'</span>',tron:'<span class="sm">First to 3</span>',hockey:'<span class="sm">First to 7</span>'}[b]||'');
 else if(b==='racer')t='<span>Lap '+Math.max(1,S.l|0)+' of '+GPLAPS+'</span><span>Time left '+(S.x|0)+'</span>'+'<span>'+Math.round((S.p2|0)*0.6214)+' mph</span><span>Score '+(S.p1|0)+'</span>'+(L?'<span class="lapp" role="progressbar" aria-label="Lap progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+lapPct()+'"><i style="width:'+lapPct()+'%"></i><b>Finish</b></span>':'');
 else if(b==='maze')t='<span>Score '+(S.p1|0)+'</span><span>Level '+(S.x|0)+'</span><span>Lives '+(S.l|0)+'</span>';
 else t='<span>Score '+(S.p1|0)+'</span>'+({tetris:'<span>Lines '+(S.x|0)+'</span><span>Level '+Math.floor((S.x|0)/10)+'</span>',
  frogger:'<span>Frogs '+(S.l|0)+'</span><span>Round '+(S.x|0)+'</span>',invaders:'<span>Bases '+(S.l|0)+'</span><span>Wave '+(S.x|0)+'</span>',
  lander:'<span>Ships '+(S.l|0)+'</span><span>Level '+((S.x|0)+1)+'</span>',breakout:'<span>Balls '+(S.l|0)+'</span><span>Wall '+brkWall()+' of 2</span>'}[b]||'');
 if(b==='breakout'){var bl=S.l|0;if(SRV.p!==playId){SRV.p=playId;SRV.need=Date.now();SRV.l=bl}else if(bl<SRV.l)SRV.need=Date.now();SRV.l=bl;if(SRV.need&&Date.now()-SRV.need>1200)t+='<span class="cue">'+(CB||PAD.seen()?'Move to serve':'Slide to serve')+'</span>'}
 if(el.innerHTML!==t)el.innerHTML=t}
function draw(){
 syncCartPause();
 FX.st(S);hud();PAD.chips();
 if(pend){if(S.s===0&&Date.now()-pend<4000)return;pend=0}
 var m=S.s===0||S.me<0?'m':S.s===1?(S.b?'r':'l'):S.s===2?'c':S.s===3?'p':'o';
 if(m==='m'&&mode==='o'&&lastTwo&&!pend){hint('The other player left the game.')}
 if(m!=='p'&&m!=='o'&&!(m==='c'&&held_()))killSurf();
 if(m==='p'&&!playStart){playStart=Date.now();playId++;lastSub=null}
 if(m==='c'||m==='l'||m==='r')playStart=0;
 if(m==='o'&&playStart){var r=mkres(false);CR=r;playStart=0;if(P&&!LT&&!CB)submit(r,P.name);if(CH)chDone(r);else if(RM){var to=RM.to,sd=SEED;RM=false;if(r.pm!=='practice'&&r.mode!=='vs'&&S.e===sd)setTimeout(function(){chMake(r,sd,to)},600)}}
 if(m==='m'){playStart=0;LT=false;cbOff()}
 if(LT&&S.s===1&&!S.b&&Date.now()-ltJoin>900){ltJoin=Date.now();sendAs(1,'join')}
 var on_=m==='c'||m==='p'||m==='o';if(document.body.classList.contains('mxon')!==on_){document.body.classList.toggle('mxon',on_);window.dispatchEvent(new Event('resize'))}
 var k=m+(m==='m'?S.s+':'+S.g+':'+S.me+':'+view+':'+(P?P.name:'-'):m==='l'?S.b:m==='r'?(S.r|0):m==='c'?Math.ceil(S.cd/1000):m==='p'?S.g+':'+playId:S.w+':'+S.p1+':'+playId+':'+(S.r|0));
 var md=m==='m'&&view==='lb'?'lb':m;
 if(sig===k&&mode===md)return;
 sig=k;mode=md;
 if(m==='m')(view==='lb'?lbview:menu)();else({l:lobby,r:readyView,c:held_()?surface:cd,p:surface,o:over})[m]();if(m==='c'||m==='p')hud()}
function who(st){var n=st&&st.name;P=n?{name:n}:null;chFetch();pushSync();if(mode==='m'||mode==='o'||mode===''){sig='';draw()}else if(mode==='lb')paintLB()}
/* ---------- Bluetooth controllers: standard-mapping gamepads through the browser Gamepad API.
   The first controller to press a button is Player 1, the next is Player 2; tapping the numbers in the header swaps them.
   With two controllers on one device, "2 players" seats both players here (second client id ID2). Touch keeps working. ---------- */
/* A and B are the bottom and right buttons on both Nintendo and Xbox layouts (letters swap places, the pair does not), so every action names the pair */
var PADC={snake:'D-pad or stick to steer',maze:'D-pad or stick to steer',tron:'D-pad or stick to turn',frogger:'D-pad to hop. A or B hops forward',
 pong:'Stick or D-pad up and down',breakout:'Stick or D-pad left and right',invaders:'Stick or D-pad left and right',
 tetris:'D-pad left and right to move, down to lower, up to drop. A or B rotates',flappy:'A or B to flap',four:'D-pad left and right. A or B drops',
 dino:'A or B to jump. Down to duck',hockey:'Stick to move your mallet',putt:'Hold A to build putt speed, then release. Left and right to aim',
 racer:'A, B or R for gas. X, Y, L or down to brake. Stick steers',lander:'A, B or R for thrust. Stick moves sideways'};
function ltRdy(i){if(!S.b||((S.r|0)>>i)&1)return;sendAs(i,'ready');S.r=(S.r|0)|(1<<i);sig='';draw()}
function ltAgain(i){var r=S.r|0;if((r>>i)&1)return;if(!r)SEED=newSeed();sendAs(i,'again','e='+SEED);S.r=r|(1<<i);sig='';draw()}
function ltSlots(word){var r=S.r|0;return '<div class="slots">'+[0,1].map(function(i){var on=(r>>i)&1;return '<span class="slot d'+(i+1)+'"><span class="dot d'+(i+1)+(on?' f':'')+'"></span>Player '+(i+1)+' '+(on?'ready':(i===1&&!S.b?'joining':word))+'</span>'}).join('')+'</div>'}
function ltLeave(v){send('exit');LT=false;CH=null;RM=false;pend=0;S.s=0;S.me=-1;mode='';sig='';view=v;draw()}
function ltReady(){hint('');var r=S.r|0;
 h('<div class="center"><div><h2 class="h2">'+title()+': get ready</h2><p class="lead">'+goal()+'</p></div>'+ltSlots('not ready')+(S.b&&r!==3?'<button class="btn primary wide big3" id="rd">Start</button>':'')+'<button class="lk" id="x">Leave game</button></div>');
 var b=document.getElementById('rd');if(b)b.onclick=function(){ltRdy(0);ltRdy(1)};
 document.getElementById('x').onclick=function(){ltLeave('games')}}
function ltOver(){killSurf();hint('');lastTwo=false;var base=gname(),w=S.w,r=S.r|0;
 h('<div class="center over"><p class="lead">'+title()+' · game over</p><div class="res">'+(w?'<span class="d'+w+'">Player '+w+' wins</span>':'Draw')+'</div>'
  +(base==='four'?'':'<div class="vs"><span class="d1">'+S.p1+'</span><i>final</i><span class="d2">'+S.p2+'</span></div>')+(r?ltSlots(''):'')
  +'<div class="duo wide"><button class="btn primary" id="ag"'+(r===3?' disabled':'')+'>Play again</button><button class="btn" id="mn">Change game</button></div><button class="lk big2" id="ex">Exit arcade</button></div>');
 document.getElementById('ag').onclick=function(){ltAgain(0);ltAgain(1)};
 document.getElementById('mn').onclick=function(){ltLeave('games')};
 document.getElementById('ex').onclick=function(){if(L){ltLeave('games');return}send('exit');LT=false;if(window.__arcadeExitFn){S.s=0;S.me=-1;mode='';sig='';view='games';window.__arcadeExitFn();draw()}else location.href='../index.html'}}
var PAD=(function(){
 var ok=!!navigator.getGamepads,map={},prev={},sts=[{},{}],raf=0,was=false,el=null,lastT=0,lab='';
 function list(){try{return navigator.getGamepads()||[]}catch(e){return[]}}
 function n(){var c=0,k;for(k in map)c++;return c}
 function freeSlot(){var u={},k;for(k in map)u[map[k]]=1;return u[0]?(u[1]?-1:1):0}
 function lowest(){var m=9,k;for(k in map)m=Math.min(m,map[k]);return m}
 function bt(g,i){var b=g.buttons[i];return!!b&&(b.pressed||b.value>.5)}
 function ax(g,i,neg,pos){if(bt(g,neg))return -1;if(bt(g,pos))return 1;var v=g.axes[i]||0;return Math.abs(v)<.3?0:v}
 function snap(g){var b=[],i;for(i=0;i<17;i++)b.push(bt(g,i));return{b:b,x:ax(g,0,14,15),y:ax(g,1,12,13)}}
 function any(c){for(var i=0;i<c.b.length;i++)if(c.b[i])return true;return Math.abs(c.x)>.6||Math.abs(c.y)>.6}
 function dirOf(c){var X=Math.abs(c.x),Y=Math.abs(c.y);if(X>=Y&&X>.5)return c.x>0?'r':'l';if(Y>.5)return c.y>0?'d':'u';return''}
 /* menu navigation: D-pad move / A-B select / Home back, over the game grid, the mode-picker and other popups,
    and the ready/game-over screens. Spatial (nearest-in-direction) so it works for any grid or stack layout. */
 var focusEl=null;
 function navOk(b){return!b.disabled&&b.offsetParent!==null}
 function navTargets(viaGB){var o=document.getElementById('pop')||document.getElementById('pz');
  if(o)return[].slice.call(o.querySelectorAll(viaGB&&o.querySelector('#gbr')?'[data-cb]':'button')).filter(navOk);
  var cabs=V.querySelector('.cabs');if(cabs)return[].slice.call(cabs.querySelectorAll('.cab'));
  var ctr=V.querySelector('.center');if(ctr)return[].slice.call(ctr.querySelectorAll('button')).filter(navOk);
  return[]}
 function navClear(){if(focusEl)focusEl.classList.remove('pfoc');focusEl=null}
 function navSet(el){if(focusEl)focusEl.classList.remove('pfoc');focusEl=el;if(!focusEl)return;
  focusEl.classList.add('pfoc');if(focusEl.scrollIntoView)focusEl.scrollIntoView({block:'nearest',inline:'nearest'})}
 function navMove(dir,viaGB){if(focusEl&&!document.body.contains(focusEl))focusEl=null;
  var els=navTargets(viaGB);if(!els.length){navClear();return}
  if(!focusEl||els.indexOf(focusEl)<0){navSet(els[0]);return}
  var cur=focusEl.getBoundingClientRect(),best=null,bd=1e9;
  els.forEach(function(e){if(e===focusEl)return;var r=e.getBoundingClientRect(),dx=(r.left+r.right)/2-(cur.left+cur.right)/2,dy=(r.top+r.bottom)/2-(cur.top+cur.bottom)/2,score;
   if(dir==='l'&&!(dx<-4))return;if(dir==='r'&&!(dx>4))return;if(dir==='u'&&!(dy<-4))return;if(dir==='d'&&!(dy>4))return;
   score=(dir==='l'||dir==='r')?Math.abs(dx)+Math.abs(dy)*2:Math.abs(dy)+Math.abs(dx)*2;
   if(score<bd){bd=score;best=e}});
  if(best)navSet(best);else{var i=els.indexOf(focusEl);if(dir==='r'||dir==='d')navSet(els[Math.min(i+1,els.length-1)]);else if(dir==='l'||dir==='u')navSet(els[Math.max(i-1,0)])}}
 function navAct(viaGB){if(focusEl&&!document.body.contains(focusEl))focusEl=null;
  var els=navTargets(viaGB);if(!focusEl||els.indexOf(focusEl)<0){if(els.length)navSet(els[0]);return false}
  focusEl.click();return true}
 function chips(){if(!was&&!gbAny()&&!el&&!(GBU&&!L))return;if(!el){var hb=document.querySelector('header.bar');if(!hb)return;el=document.createElement('button');el.type='button';el.className='pads';el.setAttribute('aria-label','Swap controllers');hb.insertBefore(el,hb.querySelector('.nav'));
   el.addEventListener('click',function(){if(S.s===3||S.s===2)return;if(gbAny()){fetch(GBU+'/swap',{cache:'no-store'}).then(function(){gbPoll()}).catch(function(){});return}var k;for(k in map)map[k]=1-map[k];sts=[sts[1],sts[0]];chips()})}
  var u={},k;for(k in map)u[map[k]]=1;if(GB.on){if(GB.c[0])u[0]=1;if(GB.c[1])u[1]=1}var flip=!LT&&S.me===1;
  var t=[0,1].map(function(i){var p=flip?2-i:i+1;return '<i class="pd d'+p+(u[i]?' on':'')+'" role="img" aria-label="Controller '+p+(u[i]?' connected':' off')+'">'+p+'</i>'}).join('');
  if(t!==lab){lab=t;el.innerHTML=t}el.hidden=!(was||GB.on||(GBU&&!L))}
 function play(sl,gs,c,p,e,dt){var st=sts[sl],g=gname(),base=g.replace('2',''),now=Date.now();
  if(st.pid!==playId){st=sts[sl]={pid:playId,pos:base==='pong'?7.5:15.5,col:3,aim:20,pw:12}}
  function tx(x){sendAs(LT?sl:0,'in',x)}
  function up(){return c.y<-.5&&!(p.y<-.5)}function dn(){return c.y>.5&&!(p.y>.5)}
  var ab=e(0)||e(1),aDown=c.b[0],aUp=!c.b[0]&&p.b[0]; /* bottom or right button: A or B on any layout */
  var d=dirOf(c),pd=dirOf(p),h,v,r;
  if(base==='snake'||base==='maze'||base==='tron'){if(d&&d!==pd)tx('d='+d);return}
  if(base==='frogger'){if(d&&d!==pd)tx('d='+d);if(ab)tx('d=u');return}
  if(base==='pong'||base==='breakout'||base==='invaders'){var pg=base==='pong',mx=pg?15:31;v=pg?c.y:c.x;
   if(v)st.pos=Math.max(0,Math.min(mx,st.pos+v*dt*(pg?24:36)));r=Math.round(st.pos);if(r!==st.t&&now-(st.ts||0)>=35){st.t=r;st.ts=now;tx('t='+r)}return}
  if(base==='tetris'){h=c.x<-.5?'l':c.x>.5?'r':'';if(h){if(h!==st.h){st.h=h;st.hn=now+170;tx('d='+h)}else if(now>=st.hn){st.hn=now+50;tx('d='+h)}}else st.h='';
   if(c.y>.5){if(now>=(st.dn||0)){st.dn=now+50;tx('d=d')}}else st.dn=0;
   if(ab)tx('d=u');if(up())tx('d=x');return}
  if(base==='flappy'){if(ab||up())tx('d=u');return}
  if(base==='four'){h=c.x<-.5?-1:c.x>.5?1:0;if(h&&(h!==st.h||now>=st.hn)){st.hn=now+(h!==st.h?260:150);st.col=Math.max(0,Math.min(6,st.col+h));tx('t='+st.col)}st.h=h;
   if((ab||dn())&&S.s===3&&S.l===gs+1){tx('t='+st.col);tx('d=x')}return}
  if(base==='dino'){if(ab||up())tx('d=u');if(c.y>.5){if(now>=(st.dn||0)){st.dn=now+300;tx('d=d')}}else st.dn=0;return}
  if(base==='hockey'){var lo=gs?16:0,hi=gs?30:14;if(st.x==null){st.x=gs?27:3;st.y=7}
   if(c.x||c.y){st.x=Math.max(lo,Math.min(hi,st.x+c.x*dt*26));st.y=Math.max(0,Math.min(14,st.y+c.y*dt*26))}
   v=Math.round(st.x)*16+Math.round(st.y);if(v!==st.v&&now-(st.ts||0)>=40){st.v=v;st.ts=now;tx('v='+v)}return}
  if(base==='putt'){var mine=S.n<2||S.l===gs+1,ch=false;
   h=c.x<-.5?-1:c.x>.5?1:0;
   if(h&&now>=(st.an||0)){st.an=now+(st.ah===h?70:220);st.aim=Math.max(0,Math.min(40,st.aim+h));ch=true}st.ah=h;if(!h)st.an=0;
   if(aDown&&!st.aHeld){st.aHeld=true;st.chargeAt=now;st.pw=0}
   if(aDown&&st.aHeld){st.pw=Math.min(63,Math.floor(Math.max(0,now-st.chargeAt)/24));if(mine)tx('v='+(st.aim*64+st.pw))}
   if(aUp&&st.aHeld){st.aHeld=false;st.pw=Math.min(63,Math.floor(Math.max(0,now-st.chargeAt)/24));if(mine)tx('d=x&v='+(st.aim*64+st.pw));st.chargeAt=0;return}
   if(mine&&ch)tx('v='+(st.aim*64+st.pw));return}
  if(base==='racer'||base==='lander'){var cr=base==='lander',m=0;if(c.b[0]||c.b[1]||c.b[5]||c.b[7]||(cr&&c.y<-.5))m|=16;if(!cr&&(c.b[2]||c.b[3]||c.b[4]||c.b[6]||c.y>.5))m|=32;if(c.x<-.35)m|=4;else if(c.x>.35)m|=8;
   if(m!==st.m||(m&&now-(st.ts||0)>250)||(!m&&st.z&&now>=st.z)){if(!m&&st.m)st.z=now+120;else if(!m)st.z=0;st.m=m;st.ts=now;tx('h='+m)}return}}
 function menuA(sl){if(LT&&(mode==='r'||mode==='l')){ltRdy(sl);return}if(LT&&mode==='o'){ltAgain(sl);return}
  var b=document.getElementById('gogo')||(mode==='r'?document.getElementById('rd'):null)||(mode==='o'?document.getElementById('ag'):null);if(b&&!b.disabled)b.click()}
 function run(sl,g,dt){var c=snap(g),p=prev[g.index]||c;prev[g.index]=c;
  function e(i){return c.b[i]&&!p.b[i]}
  if(!LT&&sl!==lowest())return; /* outside a two-controller game, one controller plays for this device */
  var gs=LT?sl:Math.max(0,S.me),pz=document.getElementById('pz');
  if(pz){if(e(9)||e(0)||e(1))pauseClose();return}
  if(e(9)&&SURF&&S.s===3){pauseOpen();return}
  if(SURF&&(S.s===3||(S.s===2&&held_()))){play(sl,gs,c,p,e,dt);return}
  /* not actively playing: D-pad moves a focus highlight over the game grid / mode-picker / ready / game-over
     screens, A-B selects it, Home backs out of an open popup (falls through to menuA for everything else) */
  var d=dirOf(c),pd=dirOf(p);
  if(e(9)){if(document.getElementById('pop')){closePop();navClear();return}menuA(sl);return}
  if(d&&d!==pd)navMove(d);
  if(e(0)||e(1)){if(navAct())return;menuA(sl)}}
 function frame(){raf=0;if(document.hidden)return;var t=Date.now(),dt=Math.min(.05,(t-(lastT||t))/1000),gs=list(),live={},seen=0,i,g,c,f;lastT=t;
  for(i=0;i<gs.length;i++){g=gs[i];if(!g||g.connected===false)continue;seen++;live[g.index]=1;
   if(map[g.index]===undefined){c=snap(g);if(any(c)){f=freeSlot();if(f>=0){map[g.index]=f;was=true;sts[f]={};prev[g.index]=c;chips()}}continue}
   run(map[g.index],g,dt)}
  for(var k in map)if(!live[k]){delete map[k];delete prev[k];chips()}
  if(seen)raf=requestAnimationFrame(frame)}
 function kick(){if(!raf&&ok&&!document.hidden){lastT=0;raf=requestAnimationFrame(frame)}}
 function bridgeNav(key){if(!gbMenuVisible())return;
  if(key==='h'){if(document.getElementById('pop'))closePop();navClear();return}
  if(key==='a'){navAct(true);return}
  if(/^[udlr]$/.test(key))navMove(key,true)}
 return{n:n,seen:function(){return was},chips:chips,bridgeNav:bridgeNav,
  start:function(){if(!ok)return;window.addEventListener('gamepadconnected',kick);
   window.addEventListener('gamepaddisconnected',function(ev){var i=ev.gamepad&&ev.gamepad.index;if(map[i]!==undefined){delete map[i];delete prev[i];chips()}});
   document.addEventListener('visibilitychange',kick);kick()}}})();
window.__arcadeStart=function(){
 PAD.start();
 if(!L&&GBU){gbPoll();document.addEventListener('visibilitychange',function(){if(!document.hidden)gbPoll();else GBN.owned=false})}
 setInterval(function(){if(!document.hidden&&window.__arcadeActive!==false)poll()},500);
 var st=ME.profile();P=st.name?{name:st.name}:null;ME.on(who);ME.device(function(d){DEV=d;flush();pushSync()});poll();draw()};
document.addEventListener('contextmenu',function(e){e.preventDefault()});
window.__arcadeDebug=function(){return{S:S,P:P,mode:mode,saved:SAVED,playId:playId,DEV:DEV}};
})();

window.__arcadeStart();
