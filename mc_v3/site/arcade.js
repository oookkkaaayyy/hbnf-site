/* Arcade: game picker + pads. Talks to the cart's /hbnf/g endpoint. */
(function(){
var EL='http://192.168.77.10';
var ICON={
snake:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 25h8a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h14"/><circle cx="26" cy="9" r="1.5" fill="currentColor"/></svg>',
pong:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 8v10M26 14v10"/><circle cx="16" cy="16" r="2" fill="currentColor" stroke="none"/></svg>',
breakout:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 7h6M14 7h6M23 7h4M5 12h4M12 12h8M23 12h4"/><circle cx="16" cy="19" r="1.8" fill="currentColor" stroke="none"/><path d="M11 26h10"/></svg>',
tetris:'<svg viewBox="0 0 32 32" fill="currentColor"><rect x="11" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/><rect x="18" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="21" width="7" height="7" rx="1.5" opacity=".5"/></svg>',
flappy:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="13" cy="16" r="4"/><path d="M24 4v7M24 21v7"/></svg>'};
var GAMES=[
{k:'snake',n:'Snake',d:'Eat the dots. Don’t hit a wall or yourself.',a:['Solo',0],b:['2 players','snake2'],tip:'Swipe inside the box, or tap the arrows, to steer.'},
{k:'pong',n:'Pong',d:'Bounce the ball past your opponent.',a:['Vs CPU',0,1],b:['2 players',0],tip:'Hold UP or DOWN to slide your paddle.'},
{k:'breakout',n:'Breakout',d:'Clear the bricks with the ball.',a:['Solo',0],b:['Duo','breakout2'],tip:'Hold LEFT or RIGHT to move your paddle.'},
{k:'tetris',n:'Tetris',d:'Stack the pieces to clear rows.',a:['Solo',0],b:['2 players','tetris2'],tip:'Move with LEFT and RIGHT, ROTATE the piece, DROP to slam it down.'},
{k:'flappy',n:'Flappy',d:'Tap to fly through the gaps.',a:['Solo',0],b:['2 players','flappy2'],tip:'Tap FLAP to keep the bird in the air.'}];
var NAMES=['','snake','pong','breakout','tetris','flappy','snake2','tetris2','breakout2','flappy2'];
var ID;try{ID=+localStorage.getItem('hbnfg')||0}catch(e){}if(!ID){ID=1+Math.floor(Math.random()*2147483000);try{localStorage.setItem('hbnfg',ID)}catch(e){}}
var S={s:0,g:0,n:1,a:0,b:0,me:-1,p1:0,p2:0,w:0,cd:0},V=document.getElementById('v'),ST=document.getElementById('st'),STEPS=document.getElementById('steps'),HINT=document.getElementById('hint'),mode='',fails=0,sig='';
function q(o,x){return EL+'/hbnf/g?o='+o+'&i='+ID+(x?'&'+x:'')+'&_='+(Date.now()%100000)}
function send(o,x){try{fetch(q(o,x),{mode:'no-cors',cache:'no-store',keepalive:true}).catch(function(){})}catch(e){}}
function link(on){ST.className='pill st '+(on?'good':'bad');ST.textContent=on?'Live':'Offline';if(!on&&!pend&&S.s===0)hint('Can’t reach the cart. Join the Cart Wi-Fi and keep this page open.');else if(on&&HINT.textContent.indexOf('Can’t reach')===0)hint('')}
function poll(){var c=new AbortController(),t=setTimeout(function(){c.abort()},1500);fetch(q('st'),{signal:c.signal,cache:'no-store'}).then(function(r){return r.json()}).then(function(j){clearTimeout(t);fails=0;link(1);S=j;draw()}).catch(function(){clearTimeout(t);if(++fails>2)link(0)})}
function h(t){V.innerHTML=t}
function gname(){var n=NAMES[S.g]||'';return n.replace('2','')}
function ginfo(){var k=gname();for(var i=0;i<GAMES.length;i++)if(GAMES[i].k===k)return GAMES[i];return null}
function title(){var g=ginfo();return g?g.n:''}
var pend=0,pendT=0;
function open(k,solo){send('open','g='+k+(solo?'&s=1':''));var nm=k.replace('2','');for(var i=0;i<GAMES.length;i++)if(GAMES[i].k===nm){nm=GAMES[i].n;break}
 pend=Date.now();steps(2);hint('Starting '+nm+'…');mode='x';sig='';
 h('<div class="center"><p class="lead">Starting '+nm+'</p><div class="spin"></div></div>');
 clearTimeout(pendT);pendT=setTimeout(function(){if(pend&&S.s===0){pend=0;mode='';sig='';draw();hint('Couldn’t start that game. Tap a game to try again.')}},4000)}
function steps(n,done){
 var L=['Pick a game','Get ready','Play'],s='';
 for(var i=0;i<3;i++){var c=(i+1===n&&!done)?'on':(i+1<n||(done&&i<3))?'done':'';s+='<li class="'+c+'"><b>'+(c==='done'?'✓':(i+1))+'</b>'+L[i]+'</li>'}
 STEPS.innerHTML=s}
function hint(t){HINT.textContent=t}
function menu(){
 steps(1);hint('');
 var s='';
 if(S.s===1&&S.me<0)s+='<div class="ban"><span><span class="dot d1 f"></span>'+title()+': Player 1 is waiting</span><button class="btn primary" id="jn">Join</button></div>';
 if(S.s>=2&&S.me<0)s+='<div class="ban"><span>'+title()+' in progress</span><span>'+S.p1+(S.n>1?' : '+S.p2:'')+'</span></div>';
 s+='<div class="games">';
 GAMES.forEach(function(g){s+='<div class="card game tap" data-card="'+(g.a[1]||g.k)+'" data-s="'+(g.a[2]?1:0)+'" role="button" tabindex="0"><div class="gh"><div class="gi">'+ICON[g.k]+'</div><div><div class="gt">'+g.n+'</div><div class="gd">'+g.d+'</div></div></div><div class="duo"><button class="btn m" data-m="'+(g.a[1]||g.k)+'" data-s="'+(g.a[2]?1:0)+'">'+g.a[0]+'</button><button class="btn primary m" data-m="'+(g.b[1]||g.k)+'">'+g.b[0]+'</button></div></div>'});
 s+='</div>';h('<div class="pick">'+s+'</div>');
 var j=document.getElementById('jn');if(j)j.onclick=function(){send('join')};
 [].forEach.call(V.querySelectorAll('.m'),function(b){b.onclick=function(e){if(e&&e.stopPropagation)e.stopPropagation();open(b.getAttribute('data-m'),b.getAttribute('data-s')==='1')}});
 [].forEach.call(V.querySelectorAll('.tap'),function(c){c.onclick=function(){open(c.getAttribute('data-card'),c.getAttribute('data-s')==='1')}})}
function lobby(){
 steps(2);hint('Two-player game: the second player joins by scanning the code below.');
 h('<div class="center"><div><h2 style="margin:0 0 6px;font-size:20px;color:var(--text)">'+title()+': waiting for Player 2</h2><p class="lead">Player 2 scans this code with a phone camera, or taps Join on another device.</p></div><div class="slots"><span class="slot d1"><span class="dot d1 f"></span>Player 1 ready</span><span class="slot d2"><span class="dot d2'+(S.b?' f':'')+'"></span>Player 2 '+(S.b?'ready':'waiting')+'</span></div><div class="qrf" id="qr"></div><button class="btn wide" id="x">Cancel</button></div>');
 try{var o=qrcode(0,'M');o.addData(location.href.split('?')[0].split('#')[0]);o.make();document.getElementById('qr').innerHTML=o.createSvgTag({cellSize:4,margin:0,scalable:true})}catch(e){}
 document.getElementById('x').onclick=function(){send('stop')}}
function cd(){steps(2);hint('Get your thumbs ready.');h('<div class="center"><p class="lead">'+title()+' starts in</p><div class="big">'+Math.max(1,Math.ceil(S.cd/1000))+'</div></div>')}
function hold(el,start,stop,rep){
 var iv=0;function on(e){e.preventDefault();if(iv)return;start();if(rep)iv=setInterval(start,rep);el.classList.add('h')}
 function off(e){if(e)e.preventDefault();if(iv){clearInterval(iv);iv=0}else if(!el.classList.contains('h'))return;el.classList.remove('h');if(stop)stop()}
 el.addEventListener('touchstart',on,{passive:false});el.addEventListener('touchend',off,{passive:false});el.addEventListener('touchcancel',off,{passive:false});
 el.addEventListener('mousedown',on);el.addEventListener('mouseup',off);el.addEventListener('mouseleave',off)}
var AR={u:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',d:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',r:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'};
function pad(){
 var g=NAMES[S.g],gi=ginfo();steps(3);hint(gi?gi.tip:'');
 var sc='<div class="sc"><span>'+S.p1+'</span><i>'+title()+(S.n>1?' · 2 players':'')+'</i><span>'+(S.n>1?S.p2:'')+'</span></div>',b='',lay='';
 function K(t,v,x,cls,r){return '<div class="k '+(cls||'')+'" data-t="'+t+'" data-v="'+v+'"'+(r?' data-r="'+r+'"':'')+'>'+x+'</div>'}
 if(g==='pong'){lay='grid-template-rows:1fr 1fr';b=K('a',-1,AR.u+'Up')+K('a',1,AR.d+'Down')}
 else if(g==='breakout'||g==='breakout2'){lay='grid-template-columns:1fr 1fr';b=K('a',-1,AR.l+'Left')+K('a',1,AR.r+'Right')}
 else if(g==='flappy'||g==='flappy2'){lay='grid-template-columns:1fr';b=K('d','u','Flap','hot')}
 else if(g==='tetris'||g==='tetris2'){lay='grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr';b=K('d','l',AR.l+'Left','',140)+K('d','r',AR.r+'Right','',140)+K('d','u','Rotate','hot')+K('d','d',AR.d+'Drop','',90)}
 else{lay='grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr 1fr';b='<div></div>'+K('d','u',AR.u)+'<div></div>'+K('d','l',AR.l)+'<div class="k note">Swipe here or tap arrows</div>'+K('d','r',AR.r)+'<div></div>'+K('d','d',AR.d)+'<div></div>'}
 h(sc+'<div class="pad" id="pd" style="'+lay+'">'+b+'</div>');
 [].forEach.call(V.querySelectorAll('.k[data-t]'),function(k){var t=k.getAttribute('data-t'),v=k.getAttribute('data-v'),r=+k.getAttribute('data-r')||0;
  if(t==='a'){hold(k,function(){send('in','p='+v)},function(){send('in','p=0')},400)}else{hold(k,function(){send('in','d='+v)},null,r)}});
 var pd=document.getElementById('pd');if(pd&&(g==='snake'||g==='snake2')){var sx=0,sy=0;pd.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});pd.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)+Math.abs(dy)<24)return;send('in','d='+(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u')))},{passive:true})}}
function over(){
 steps(3,true);hint(S.n>1?'Rematch with the same players, or go back to the games.':'Beat your score on the next run.');
 var t=S.n>1?(S.w===1?'<span class="d1">Player 1 wins</span>':S.w===2?'<span class="d2">Player 2 wins</span>':'Draw'):'Score '+S.p1;
 h('<div class="center"><p class="lead">'+title()+' over</p><div class="res">'+t+'</div><div class="duo wide"><button class="btn primary" id="ag">Play again</button><button class="btn" id="mn">All games</button></div></div>');
 document.getElementById('ag').onclick=function(){send('again')};document.getElementById('mn').onclick=function(){send('stop')}}
function draw(){
 if(pend){if(S.s===0&&Date.now()-pend<4000)return;pend=0}
 var m=S.s===0||S.me<0?'m':S.s===1?'l':S.s===2?'c':S.s===3?'p':'o';
 var k=m+(m==='m'?S.s+':'+S.g+':'+S.me:m==='l'?S.b:m==='c'?Math.ceil(S.cd/1000):m==='p'?S.g:S.w+':'+S.p1);
 if(m==='p'&&mode==='p'){var e=V.querySelectorAll('.sc span');if(e.length>1){e[0].textContent=S.p1;e[1].textContent=S.n>1?S.p2:''}if(sig===k)return}
 if(sig===k&&m!=='m')return;if(sig===k&&m==='m'&&mode==='m')return;
 sig=k;mode=m;({m:menu,l:lobby,c:cd,p:pad,o:over})[m]()}
window.__arcadeStart=function(){setInterval(function(){if(!document.hidden&&window.__arcadeActive!==false)poll()},500);poll();draw()};
document.addEventListener('contextmenu',function(e){e.preventDefault()});
})();

window.__arcadeStart();
