/* Arcade client: game picker, player name gate, swipe controls, exit, results, leaderboards.
   Talks to the cart's /hbnf/g endpoint and (when online) to Supabase for names, scores and boards. */
(function(){
var EL='http://192.168.77.10';
var SBU='https://phcpbvuqibyarpfrftgx.supabase.co',SBK='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC';
var ICON={
snake:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 25h8a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h14"/><circle cx="26" cy="9" r="1.5" fill="currentColor"/></svg>',
pong:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 8v10M26 14v10"/><circle cx="16" cy="16" r="2" fill="currentColor" stroke="none"/></svg>',
breakout:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 7h6M14 7h6M23 7h4M5 12h4M12 12h8M23 12h4"/><circle cx="16" cy="19" r="1.8" fill="currentColor" stroke="none"/><path d="M11 26h10"/></svg>',
tetris:'<svg viewBox="0 0 32 32" fill="currentColor"><rect x="11" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/><rect x="18" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="21" width="7" height="7" rx="1.5" opacity=".5"/></svg>',
flappy:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="13" cy="16" r="4"/><path d="M24 4v7M24 21v7"/></svg>'};
var GAMES=[
{k:'snake',n:'Snake',d:'Eat the dots. Don’t hit a wall or yourself.',a:['Solo',0],b:['2 players','snake2'],how:'Swipe to steer'},
{k:'pong',n:'Pong',d:'Bounce the ball past your opponent.',a:['Vs CPU',0,1],b:['2 players',0],how:'Slide up and down'},
{k:'breakout',n:'Breakout',d:'Clear the bricks with the ball.',a:['Solo',0],b:['Duo','breakout2'],how:'Slide left and right'},
{k:'tetris',n:'Tetris',d:'Stack the pieces to clear rows.',a:['Solo',0],b:['2 players','tetris2'],how:'Swipe to move, tap to rotate, flick down to drop'},
{k:'flappy',n:'Flappy',d:'Tap to fly through the gaps.',a:['Solo',0],b:['2 players','flappy2'],how:'Tap anywhere'}];
var NAMES=['','snake','pong','breakout','tetris','flappy','snake2','tetris2','breakout2','flappy2'];
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}return null}
function newDev(){return'd'+Math.random().toString(36).slice(2,12)+Date.now().toString(36)}
var ID=+ls('hbnfg')||0;if(!ID){ID=1+Math.floor(Math.random()*2147483000);ls('hbnfg',ID)}
var DEV=ls('hbnfd');if(!DEV||DEV.length<8){DEV=newDev();ls('hbnfd',DEV)}
var S={s:0,g:0,n:1,a:0,b:0,me:-1,p1:0,p2:0,w:0,cd:0,l:0,x:0},V=document.getElementById('v'),ST=document.getElementById('st'),STEPS=document.getElementById('steps'),HINT=document.getElementById('hint'),mode='',fails=0,sig='';
var P=null,online=null,ready=false,gated=ss('hbnfgate')==='1',playStart=0,playId=0,lastSub=null,res=null,view='games',LB=null,lbGame='snake',lbTab=0;
if(STEPS)STEPS.hidden=true;

/* ---------- cart link ---------- */
function q(o,x){return EL+'/hbnf/g?o='+o+'&i='+ID+(x?'&'+x:'')+'&_='+(Date.now()%100000)}
function send(o,x){try{fetch(q(o,x),{mode:'no-cors',cache:'no-store',keepalive:true}).catch(function(){})}catch(e){}}
function link(on){if(ST){ST.className='pill st '+(on?'good':'bad');ST.textContent=on?'Live':'Offline'}if(!on&&!pend&&S.s===0)hint('Can’t reach the cart. Join the Cart Wi-Fi and keep this page open.');else if(on&&HINT&&HINT.textContent.indexOf('Can’t reach')===0)hint('')}
function poll(){var c=new AbortController(),t=setTimeout(function(){c.abort()},1500);fetch(q('st'),{signal:c.signal,cache:'no-store'}).then(function(r){return r.json()}).then(function(j){clearTimeout(t);fails=0;link(1);S=j;draw()}).catch(function(){clearTimeout(t);if(++fails>2)link(0)})}
function h(t){V.innerHTML=t}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function gname(){return(NAMES[S.g]||'').replace('2','')}
function ginfo(k){k=k||gname();for(var i=0;i<GAMES.length;i++)if(GAMES[i].k===k)return GAMES[i];return null}
function title(){var g=ginfo();return g?g.n:''}
function hint(t){if(HINT)HINT.textContent=t}

/* ---------- cloud: names, scores, boards (all optional; offline play still works) ---------- */
function rpc(fn,body,ms){var c=window.AbortController?new AbortController():null,t=c&&setTimeout(function(){c.abort()},ms||4000);
 return fetch(SBU+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify(body||{}),cache:'no-store',signal:c?c.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw Error('x');return r.json()})}
function qget(){try{return JSON.parse(ls('hbnfq')||'[]')}catch(e){return[]}}
function qput(a){ls('hbnfq',JSON.stringify(a.slice(-40)))}
var flushing=false;
function flush(){if(flushing||!P||P.local)return;var a=qget();if(!a.length)return;flushing=true;
 rpc('arcade_submit',a[0],6000).then(function(r){flushing=false;var b=qget();if(r&&(r.ok||{score:1,dur:1,bad:1,result:1}[r.error])){b.shift();qput(b);if(b.length)setTimeout(flush,4500)}}).catch(function(){flushing=false})}
function whoami(cb){rpc('arcade_me',{p_device:DEV},3000).then(function(r){online=true;if(r&&r.player){P=r.player;ls('hbnfname',P.name)}cb()}).catch(function(){online=false;var n=ls('hbnfname');if(n&&!P)P={name:n,local:true};cb()})}
function register(name,cb){rpc('arcade_register',{p_device:DEV,p_name:name},5000).then(function(r){online=true;if(r&&r.player){P=r.player;ls('hbnfname',P.name);ls('hbnfpend',null);cb(null)}else cb(r&&r.error||'x')}).catch(function(){online=false;P={name:name,local:true};ls('hbnfname',name);ls('hbnfpend',name);cb(null)})}
function retryReg(){var n=ls('hbnfpend');if(!n||!P||!P.local)return;rpc('arcade_register',{p_device:DEV,p_name:n},5000).then(function(r){if(r&&r.player){P=r.player;ls('hbnfpend',null);flush()}}).catch(function(){})}
setInterval(function(){if(P&&P.local)retryReg();else flush()},20000);
function submit(r){ // one finished round; queued so a dropped connection never loses it
 if(!P||!r)return;
 var it={p_device:DEV,p_game:r.game,p_mode:r.mode,p_score:r.score,p_opp:r.opp,p_result:r.result,p_extra:r.extra||0,p_dur:r.dur};
 var a=qget();a.push(it);qput(a);if(P.local)return;
 rpc('arcade_submit',it,6000).then(function(j){var b=qget(),i=b.indexOf(b.filter(function(x){return x.p_game===it.p_game&&x.p_score===it.p_score&&x.p_dur===it.p_dur})[0]);
  if(j&&(j.ok||{score:1,dur:1,bad:1,result:1}[j.error])){if(i>=0)b.splice(i,1);qput(b)}
  if(j&&j.ok){lastSub=j;if(mode==='o')showSaved(j)}else if(j&&j.error==='rate')setTimeout(flush,4500)}).catch(function(){})}
function showSaved(j){var el=document.getElementById('sv');if(!el)return;
 el.innerHTML=j.best?'<b>New personal best</b>'+(j.rank?' · rank '+j.rank:''):(j.rank?'Rank '+j.rank+' on the board':'Saved to your profile');el.hidden=false}

/* ---------- menu ---------- */
var pend=0,pendT=0;
function open(k,solo){send('open','g='+k+(solo?'&s=1':''));var nm=k.replace('2','');for(var i=0;i<GAMES.length;i++)if(GAMES[i].k===nm){nm=GAMES[i].n;break}
 pend=Date.now();hint('');mode='x';sig='';
 h('<div class="center"><p class="lead">Starting '+nm+'</p><div class="spin"></div></div>');
 clearTimeout(pendT);pendT=setTimeout(function(){if(pend&&S.s===0){pend=0;mode='';sig='';draw();hint('Couldn’t start that game. Tap a game to try again.')}},4000)}
function chip(){return '<div class="who"><span class="wn">'+(P?esc(P.name):'Guest')+'</span>'+(P&&P.status==='pending'&&!P.local?'<span class="wp">new</span>':'')+'<button class="lk" id="wc">'+(P?'Switch':'Add name')+'</button></div>'}
function menu(){
 hint('');
 var s='<div class="mh">'+chip()+'<button class="btn sm" id="lbb">Leaderboards</button></div>';
 if(S.s===1&&S.me<0)s+='<div class="ban"><span><span class="dot d1 f"></span>'+title()+': Player 1 is waiting</span><button class="btn primary" id="jn">Join</button></div>';
 if(S.s>=2&&S.me<0)s+='<div class="ban"><span>'+title()+' in progress</span><span>'+S.p1+(S.n>1?' : '+S.p2:'')+'</span></div>';
 s+='<div class="games">';
 GAMES.forEach(function(g){s+='<div class="card game tap" data-card="'+(g.a[1]||g.k)+'" data-s="'+(g.a[2]?1:0)+'" role="button" tabindex="0"><div class="gh"><div class="gi">'+ICON[g.k]+'</div><div><div class="gt">'+g.n+'</div><div class="gd">'+g.d+'</div></div></div><div class="duo"><button class="btn m" data-m="'+(g.a[1]||g.k)+'" data-s="'+(g.a[2]?1:0)+'">'+g.a[0]+'</button><button class="btn primary m" data-m="'+(g.b[1]||g.k)+'">'+g.b[0]+'</button></div></div>'});
 s+='</div>';h('<div class="pick">'+s+'</div>');
 var j=document.getElementById('jn');if(j)j.onclick=function(){send('join')};
 document.getElementById('lbb').onclick=function(){view='lb';sig='';draw()};
 document.getElementById('wc').onclick=function(){gate(true)};
 [].forEach.call(V.querySelectorAll('.m'),function(b){b.onclick=function(e){if(e&&e.stopPropagation)e.stopPropagation();open(b.getAttribute('data-m'),b.getAttribute('data-s')==='1')}});
 [].forEach.call(V.querySelectorAll('.tap'),function(c){c.onclick=function(){open(c.getAttribute('data-card'),c.getAttribute('data-s')==='1')}})}

/* name gate: greeting for a recognized player, name entry for a new one, or guest */
function gate(force){
 mode='g';sig='gate';hint('');
 function done(){gated=true;ss('hbnfgate','1');view='games';mode='';sig='';draw()}
 if(P&&!force){
  h('<div class="center gate"><p class="lead">Welcome back</p><div class="gname">'+esc(P.name)+'</div><div class="duo wide"><button class="btn primary" id="gc">Continue</button><button class="btn" id="gn">Not me</button></div><p class="small">Your scores save to your profile.</p></div>');
  document.getElementById('gc').onclick=done;
  document.getElementById('gn').onclick=function(){P=null;ls('hbnfname',null);ls('hbnfpend',null);DEV=newDev();ls('hbnfd',DEV);gate(true)};return}
 h('<div class="center gate"><p class="lead">'+(force?'Change player':'Who’s playing?')+'</p><form id="gf" class="gform" autocomplete="off"><input id="gi" type="text" maxlength="16" placeholder="Player name" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Player name"><button class="btn primary" type="submit">Play</button></form><div class="gerr" id="ge" role="alert"></div><button class="btn wide" id="gg">Play as guest</button><p class="small">Name your scores to join the leaderboards. Guests can play, but scores are not saved.</p></div>');
 document.getElementById('gf').onsubmit=function(e){e.preventDefault();var n=document.getElementById('gi').value.replace(/\s+/g,' ').trim(),ge=document.getElementById('ge');
  if(n.length<2){ge.textContent='Enter at least 2 characters.';return}
  if(!/^[A-Za-z0-9][A-Za-z0-9 .'-]{1,15}$/.test(n)){ge.textContent='Letters, numbers, spaces and . - \' only.';return}
  ge.textContent='Saving…';register(n,function(err){if(err){ge.textContent=err==='name'?'That name isn’t allowed.':'Couldn’t save. Try again.';return}done()})};
 document.getElementById('gg').onclick=function(){if(force){P=null;ls('hbnfname',null);ls('hbnfpend',null);DEV=newDev();ls('hbnfd',DEV)}done()}}

function lobby(){
 hint('');
 h('<div class="center"><div><h2 class="h2">'+title()+': waiting for Player 2</h2><p class="lead">Player 2 scans this code with a phone camera, or taps Join on another device.</p></div><div class="slots"><span class="slot d1"><span class="dot d1 f"></span>Player 1 ready</span><span class="slot d2"><span class="dot d2'+(S.b?' f':'')+'"></span>Player 2 '+(S.b?'ready':'waiting')+'</span></div><div class="qrf" id="qr"></div><button class="btn wide" id="x">Cancel</button></div>');
 try{var o=qrcode(0,'M');o.addData(location.href.split('?')[0].split('#')[0]);o.make();document.getElementById('qr').innerHTML=o.createSvgTag({cellSize:4,margin:0,scalable:true})}catch(e){}
 document.getElementById('x').onclick=function(){send('stop')}}
function cd(){hint('');h('<div class="center"><p class="lead">'+title()+' starts in</p><div class="big">'+Math.max(1,Math.ceil(S.cd/1000))+'</div><p class="small">Eyes on the matrix.</p></div>')}

/* ---------- play surface: full-screen touch pad, nothing to read, hold-to-quit ---------- */
var SURF=null;
function killSurf(){if(SURF){if(SURF.cleanup)SURF.cleanup();if(SURF.el.parentNode)SURF.el.parentNode.removeChild(SURF.el);SURF=null}document.documentElement.classList.remove('playing')}
function surface(){
 var g=gname(),gi=ginfo();hint('');
 h('<div class="center"></div>');
 if(SURF)return;
 var el=document.createElement('div');el.className='surf';
 el.innerHTML='<div class="sg" id="sg">'+(gi?gi.how:'')+'</div><button class="qx" id="qx" aria-label="Hold to quit"><svg viewBox="0 0 36 36"><circle class="qb" cx="18" cy="18" r="15"/><circle class="qp" id="qp" cx="18" cy="18" r="15"/></svg><span>Hold to quit</span></button>';
 document.body.appendChild(el);document.documentElement.classList.add('playing');
 var obj={el:el},fadeT=setTimeout(function(){var s=document.getElementById('sg');if(s)s.classList.add('off')},3500),offs=[];SURF=obj;
 function on(t,e,f,o){t.addEventListener(e,f,o);offs.push(function(){t.removeEventListener(e,f,o)})}
 obj.cleanup=function(){clearTimeout(fadeT);clearTimeout(trail);offs.forEach(function(f){f()})};
 /* hold to quit: a 1.6 s press on a small corner target; releasing cancels */
 var qx=el.querySelector('#qx'),qp=el.querySelector('#qp'),qs=0,qraf=0,CIRC=94.25;
 function qstep(){var p=Math.min(1,(Date.now()-qs)/1600);qp.style.strokeDashoffset=String(CIRC*(1-p));if(p>=1){qend();quit();return}qraf=requestAnimationFrame(qstep)}
 function qend(){cancelAnimationFrame(qraf);qraf=0;qp.style.strokeDashoffset=String(CIRC);qx.classList.remove('h')}
 function qdown(e){e.preventDefault();e.stopPropagation();if(qraf)return;qs=Date.now();qx.classList.add('h');qraf=requestAnimationFrame(qstep)}
 function qup(e){if(e){e.preventDefault();e.stopPropagation()}if(qraf)qend()}
 qx.addEventListener('touchstart',qdown,{passive:false});qx.addEventListener('touchend',qup,{passive:false});qx.addEventListener('touchcancel',qup,{passive:false});
 qx.addEventListener('mousedown',qdown);qx.addEventListener('mouseup',qup);qx.addEventListener('mouseleave',qup);qx.addEventListener('click',function(e){e.preventDefault();e.stopPropagation()});
 /* gestures */
 var sx=0,sy=0,lx=0,ly=0,t0=0,moved=0,acc=0,dropped=0,pos=(g==='pong')?7.5:15.5,lastT=-1,lastSend=0;
 var trail=0;function sendT(){var v=Math.round(pos);if(v===lastT)return;var n=Date.now();if(n-lastSend<35){if(!trail)trail=setTimeout(function(){trail=0;sendT()},40);return}lastSend=n;lastT=v;send('in','t='+v)}
 function pt(e){return e.touches?e.touches[0]:(e.changedTouches?e.changedTouches[0]:e)}
 function start(e){if(e.target.closest&&e.target.closest('#qx'))return;var t=pt(e);if(!t)return;sx=lx=t.clientX;sy=ly=t.clientY;t0=Date.now();moved=0;acc=0;dropped=0;if(g==='flappy'||g==='flappy2')send('in','d=u')}
 function move(e){if(e.cancelable)e.preventDefault();if(!t0)return;var t=pt(e);if(!t)return;var dx=t.clientX-lx,dy=t.clientY-ly,W=el.clientWidth||360,H=el.clientHeight||640;moved=Math.max(moved,Math.abs(t.clientX-sx)+Math.abs(t.clientY-sy));
  if(g==='snake'||g==='snake2'){var ax=t.clientX-sx,ay=t.clientY-sy;if(Math.max(Math.abs(ax),Math.abs(ay))>=22){send('in','d='+(Math.abs(ax)>Math.abs(ay)?(ax>0?'r':'l'):(ay>0?'d':'u')));sx=t.clientX;sy=t.clientY}}
  else if(g==='pong'){pos=Math.max(0,Math.min(15,pos+dy*15/(H*0.42)));sendT()}
  else if(g==='breakout'||g==='breakout2'){pos=Math.max(0,Math.min(31,pos+dx*31/(W*0.62)));sendT()}
  else if(g==='tetris'||g==='tetris2'){acc+=dx;var step=Math.max(26,W/11);while(acc>=step){send('in','d=r');acc-=step}while(acc<=-step){send('in','d=l');acc+=step}
   if(t.clientY-sy>Math.max(70,H*0.12)&&!dropped){dropped=1;send('in','d=d')}}
  lx=t.clientX;ly=t.clientY}
 function end(){if(!t0)return;var tap=Date.now()-t0<260&&moved<12;t0=0;dropped=0;if(tap&&(g==='tetris'||g==='tetris2'))send('in','d=u')}
 on(el,'touchstart',start,{passive:true});on(el,'touchmove',move,{passive:false});on(el,'touchend',end,{passive:true});on(el,'touchcancel',end,{passive:true});
 var md=0,tt=0;on(el,'touchstart',function(){tt=Date.now()},{passive:true});on(el,'mousedown',function(e){if(Date.now()-tt<800)return;md=1;start(e)});on(window,'mousemove',function(e){if(md)move(e)});on(window,'mouseup',function(){if(md){md=0;end()}});
 on(window,'keydown',function(e){var m={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',' ':'u'}[e.key];if(!m)return;e.preventDefault();send('in','d='+m)})}
function mkres(quit){
 var base=gname(),n=S.n,me=Math.max(0,S.me),mine=me===1?S.p2:S.p1,opp=me===1?S.p1:S.p2,dur=Math.max(3,Math.round((Date.now()-playStart)/1000)),m='solo',r='solo';
 if(base==='pong'&&n===1){m='cpu';mine=S.p1;opp=S.p2;r=S.w===1?'win':S.w===2?'loss':'draw'}
 else if(n>1){m='vs';r=S.w===0?'draw':(S.w===me+1?'win':'loss')}
 if(quit&&m!=='solo')return null;
 return{game:base,mode:m,score:Math.max(0,mine|0),opp:m==='solo'?null:Math.max(0,opp|0),result:r,extra:S.x|0,dur:dur}}
function quit(){ // finish the round now: a solo score still counts, then the matrix returns to its animation
 var r=(S.s===3&&P&&playStart)?mkres(true):null;
 killSurf();send('exit');if(r)submit(r);
 playStart=0;pend=0;S.s=0;S.me=-1;mode='';sig='';view='games';draw()}

/* ---------- results ---------- */
function over(){
 killSurf();hint('');
 var base=gname(),n=S.n,me=Math.max(0,S.me),cpu=base==='pong'&&n===1,head,sub='';
 if(n>1||cpu){var win=S.w===0?0:(cpu?(S.w===1?1:-1):(S.w===me+1?1:-1));head=win===0?'Draw':win>0?'You win':'You lose';
  sub='<div class="vs"><span class="d1">'+(cpu?S.p1:(me===0?S.p1:S.p2))+'</span><i>'+(cpu?'you vs CPU':'final')+'</i><span class="d2">'+(cpu?S.p2:(me===0?S.p2:S.p1))+'</span></div>'}
 else{head='Score '+S.p1;sub='<div class="small">'+({snake:'apples',breakout:'bricks',tetris:'points',flappy:'pipes'}[base]||'points')+'</div>'}
 h('<div class="center"><p class="lead">'+title()+' over</p><div class="res">'+head+'</div>'+sub+'<div class="sv" id="sv" hidden></div><div class="duo wide"><button class="btn primary" id="ag">Play again</button><button class="btn" id="mn">Done</button></div><button class="lk big2" id="lb2">View leaderboards</button>'+(P?'':'<p class="small">Playing as guest. Add a name from the games screen to save scores.</p>')+'</div>');
 function leave(v){send('exit');pend=0;S.s=0;S.me=-1;mode='';sig='';view=v;if(v==='lb')lbGame=base;draw()}
 document.getElementById('ag').onclick=function(){send('again')};
 document.getElementById('mn').onclick=function(){leave('games')};
 document.getElementById('lb2').onclick=function(){leave('lb')};
 if(lastSub&&lastSub.ok)showSaved(lastSub)}

/* ---------- leaderboards ---------- */
function loadStats(cb){
 if(window.HBStats)return cb();
 var n=0,u=['../stats/hbdata.js?v=63','../stats/hbstats.js?v=63'];
 (function nx(){if(n>=u.length)return cb();var s=document.createElement('script');s.src=u[n++];s.onload=nx;s.onerror=function(){cb('x')};document.head.appendChild(s)})()}
function boardsFor(k){var M=HBStats.MODES[k],out=[];
 Object.keys(M).forEach(function(m){if(m==='solo'){out.push({t:'High score',id:'arc_'+k+'_best'});out.push({t:'Average',id:'arc_'+k+'_avg'})}
  else{out.push({t:M[m]+' wins',id:'arc_'+k+'_'+m+'_wins'});out.push({t:'Win rate',id:'arc_'+k+'_'+m+'_rate'});out.push({t:'Streak',id:'arc_'+k+'_'+m+'_streak'})}});
 return out}
function lbview(){
 hint('');var tabs='';
 GAMES.forEach(function(g){tabs+='<button class="t" data-g="'+g.k+'" aria-pressed="'+(g.k===lbGame)+'">'+g.n+'</button>'});
 h('<div class="lbv"><div class="mh"><button class="btn sm" id="lbk">Back</button><strong class="lbt">Leaderboards</strong><a class="btn sm" href="../stats/">All stats</a></div><div class="lbg" id="lbg">'+tabs+'</div><div class="lbs" id="lbs"></div><div class="lbl" id="lbl"><div class="spin"></div></div></div>');
 document.getElementById('lbk').onclick=function(){view='games';sig='';draw()};
 [].forEach.call(V.querySelectorAll('#lbg .t'),function(b){b.onclick=function(){lbGame=b.getAttribute('data-g');lbTab=0;paintLB()}});
 function bad(){var e=document.getElementById('lbl');if(e)e.innerHTML='<p class="lead">Leaderboards need internet. Connect the cart to a hotspot and try again.</p>'}
 loadStats(function(err){if(err)return bad();HBStats.load().then(function(m){LB=m;paintLB()}).catch(bad)})}
function paintLB(){
 if(!LB||view!=='lb')return;var bs=boardsFor(lbGame);if(lbTab>=bs.length)lbTab=0;
 [].forEach.call(V.querySelectorAll('#lbg .t'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-g')===lbGame))});
 document.getElementById('lbs').innerHTML=bs.map(function(b,i){return '<button class="t sm" data-i="'+i+'" aria-pressed="'+(i===lbTab)+'">'+b.t+'</button>'}).join('');
 [].forEach.call(V.querySelectorAll('#lbs .t'),function(b){b.onclick=function(){lbTab=+b.getAttribute('data-i');paintLB()}});
 var b=bs[lbTab],bd=HBStats.board(LB,b.id),el=document.getElementById('lbl'),myKey=null;
 if(P){var nm=String(P.hbnf_name||P.name).toLowerCase();myKey=Object.keys(LB.profiles).filter(function(x){return x.toLowerCase()===nm||String(LB.profiles[x].name||'').toLowerCase()===nm})[0]||null}
 if(!bd||!bd.rows.length){el.innerHTML='<p class="lead">No scores yet. Be the first.</p>';return}
 var fm=bd.stat.fmt||HBStats.fmt.int;
 el.innerHTML=bd.rows.slice(0,50).map(function(r){return '<a class="lr'+(r.key===myKey?' me':'')+'" href="../stats/#p/'+encodeURIComponent(r.key)+'"><span class="pl">'+r.place+'</span><span class="nm">'+esc(r.name)+'</span><span class="vl">'+esc(fm(r.v))+'</span></a>'}).join('')+'<a class="lk big2" href="../stats/#b/'+b.id+'">Open full board</a>'}

/* ---------- state machine ---------- */
function draw(){
 if(pend){if(S.s===0&&Date.now()-pend<4000)return;pend=0}
 var m=S.s===0||S.me<0?'m':S.s===1?'l':S.s===2?'c':S.s===3?'p':'o';
 if(m!=='p'&&m!=='o')killSurf();
 if(m==='p'&&!playStart){playStart=Date.now();playId++;lastSub=null}
 if(m==='c'||m==='l')playStart=0;
 if(m==='o'&&playStart){var r=P?mkres(false):null;playStart=0;if(r)submit(r)}
 if(m==='m'){playStart=0;
  if(!gated){if(!ready){if(mode!=='w'){mode='w';sig='';h('<div class="center"><div class="spin"></div></div>')}return}
   if(mode!=='g')gate(false);return}}
 var k=m+(m==='m'?S.s+':'+S.g+':'+S.me+':'+view+':'+(P?P.name:'-'):m==='l'?S.b:m==='c'?Math.ceil(S.cd/1000):m==='p'?S.g+':'+playId:S.w+':'+S.p1+':'+playId);
 var md=m==='m'&&view==='lb'?'lb':m;
 if(sig===k&&mode===md)return;
 sig=k;mode=md;
 if(m==='m')(view==='lb'?lbview:menu)();else({l:lobby,c:cd,p:surface,o:over})[m]()}
window.__arcadeStart=function(){
 setInterval(function(){if(!document.hidden&&window.__arcadeActive!==false)poll()},500);
 whoami(function(){ready=true;if(!gated&&mode!=='g'){mode='';sig=''}draw();flush()});poll();draw()};
document.addEventListener('contextmenu',function(e){e.preventDefault()});
window.__arcadeDebug=function(){return{S:S,P:P,mode:mode,gated:gated,playId:playId,DEV:DEV}};
})();

window.__arcadeStart();
