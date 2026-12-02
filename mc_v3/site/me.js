/* The one profile for every site and the arcade (SPEC_20261201). Grants nothing: it chooses which public data to show and who a game score is saved to.
   States: named, guest, unknown. Identity = the device record; hbnightflyers.com hosts share it by cookie, other domains hand it over on links.
   A featured player (never chosen) is local only and never used for scoring. */
(function(){
if(window.HBMe||document.documentElement.classList.contains('is-embedded'))return;
var SBU='https://hbnightflyers.com/_sb',SBK='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC';
var web=/(^|\.)hbnightflyers\.com$/.test(location.hostname),G=window.HBMeTest;
/* the name line is drawn on HBNF and cart pages only; other family sites get the picker and nudge */
var HB=web||!/(localrootsdg|dyedandunattached)\.com$|\.pages\.dev$/.test(location.hostname);
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function jget(k){try{return JSON.parse(ls(k)||'null')}catch(e){return null}}
function rpc(fn,body){return new Promise(function(ok,no){var t=setTimeout(function(){no(Error('t'))},5000);req(fn,body).then(function(v){clearTimeout(t);ok(v)},function(e){clearTimeout(t);no(e)})})}
function req(fn,body){return fetch(SBU+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify(body||{}),cache:'no-store'}).then(function(r){if(!r.ok)throw Error('x');return r.json()})}
function newDev(){return'd'+Math.random().toString(36).slice(2,12)+Date.now().toString(36)}
var DEV=null,waiting=[];
function IDU(){return web&&location.hostname!=='hbnightflyers.com'&&!/^arcade\./.test(location.hostname)?'https://hbnightflyers.com/arcade/id':'/arcade/id'}
function device(cb){if(DEV)return cb(DEV);waiting.push(cb);if(waiting.length>1)return;
 var local=ls('hbnfd');if(local&&local.length<8)local=null;
 function done(d){DEV=d||local||newDev();ls('hbnfd',DEV);waiting.splice(0).forEach(function(f){f(DEV)})}
 if(!(web||G))return done();
 var t=setTimeout(function(){t=0;done()},2500);
 fetch(IDU(),{method:'POST',credentials:'include',headers:{'Content-Type':'text/plain'},body:local||newDev()}).then(function(r){return r.json()}).then(function(j){if(t){clearTimeout(t);done(j&&j.d)}}).catch(function(){if(t){clearTimeout(t);done()}})}
var NAME=null,known=false,live=[],el=null,card=null;
function norm(s){return String(s||'').replace(/\s+/g,' ').trim().toLowerCase()}
function featured(){var f=jget('hbme_feat');return f&&f.on?f.on:null}
function shown(){return NAME||(guest?null:featured())}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var CSS='.hbme{display:flex;align-items:center;justify-content:center;gap:.2em .8em;flex-wrap:wrap;box-sizing:border-box;max-width:100%;font:700 13px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif;color:#dccfb6;background:#22160d;border:1px solid #4a301f;border-radius:999px;padding:4px 12px;font-variant-numeric:tabular-nums}.hbme a{color:inherit;text-decoration:none;display:inline-flex;gap:.2em .8em;flex-wrap:wrap;justify-content:center;align-items:center;min-height:40px;min-width:0}.hbme i{font-style:normal;color:#b8a488;font-weight:600;white-space:nowrap}.hbme button{border:0;background:none;color:#b8a488;font:inherit;font-size:16px;min-width:44px;min-height:44px;padding:0;margin-left:4px;cursor:pointer}.hbme-sub.hbme-sub{display:flex!important;gap:0 .7em;align-items:center;white-space:nowrap;overflow:hidden;min-width:0;text-transform:none!important;letter-spacing:0!important;font-size:12px!important;font-variant-numeric:tabular-nums}.hbme-sub b{font:inherit;font-weight:800;color:#dccfb6;min-width:0;overflow:hidden;text-overflow:ellipsis}.hbme-sub i{font-style:normal;color:#b8a488}.hbme-sub button{border:0;background:none;color:#b8a488;font:inherit;font-size:16px;line-height:1;padding:12px;margin:-12px -6px;cursor:pointer;flex:none}.hbme-ask{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:100000;width:max-content;max-width:calc(100% - 24px)}.hbme-ask button{min-height:44px;min-width:56px;color:#dccfb6;border:1px solid #4a301f;border-radius:999px;font-size:14px}.hbp-n.hbme-own{text-decoration:underline;text-decoration-color:#8e9b6c;text-decoration-thickness:2px;text-underline-offset:3px}';
function style(){if(document.getElementById('hbme-css'))return;var s=document.createElement('style');s.id='hbme-css';s.textContent=CSS;document.head.appendChild(s)}
function sign(n){return n===0?'E':n>0?'+'+n:String(n)}
function paint(){
 if(!HB)return;var n=shown(),slot=document.getElementById('hbme-slot'),sub=slot?null:document.querySelector('header.top .brand span');
 if(!n||!card){if(sub&&sub.getAttribute('data-hbme-orig')!==null){sub.textContent=sub.getAttribute('data-hbme-orig');sub.removeAttribute('data-hbme-orig');sub.classList.remove('hbme-sub')}if(el&&el!==sub&&el.parentNode)el.parentNode.removeChild(el);el=null;return mark()}
 if(!slot&&!sub)return mark();style();
 var p=[];if(card.rank)p.push('<i>Rank '+(+card.rank)+'</i>');if(card.tag!=null)p.push('<i>Tag '+(+card.tag)+'</i>');
 if(card.best!=null)p.push('<i>Best '+sign(+card.best)+'</i>');else if(card.arcade)p.push('<i>'+esc(card.arcade.game.charAt(0).toUpperCase()+card.arcade.game.slice(1))+' '+(+card.arcade.score)+'</i>');
 var x=NAME?'<button type="button" data-sw="1" aria-label="Change player">⇄</button>':'<button type="button" aria-label="Clear">×</button>';
 if(sub){ /* replaces the header subtitle, so nothing moves down */
  if(sub.getAttribute('data-hbme-orig')===null)sub.setAttribute('data-hbme-orig',sub.textContent);sub.classList.add('hbme-sub');
  sub.innerHTML='<b data-hbme="1" data-hbp-name="'+esc(card.name)+'">'+esc(card.name)+'</b>'+p.join('')+x;el=sub}
 else{if(!el){el=document.createElement('div');el.className='hbme';slot.appendChild(el)}
  var href=web||G?(/^arcade\./.test(location.hostname)?'https://hbnightflyers.com':'')+'/?player='+encodeURIComponent(card.name):(/\/(round|play)\//.test(location.pathname)?'../':'')+'stats/index.html#p/'+encodeURIComponent(card.name);
  el.innerHTML='<a href="'+href+'" data-hbme="1"><b>'+esc(card.name)+'</b>'+p.join('')+'</a>'+x}
 if(slot&&/hbme-line/.test(slot.className)){el.style.display='';var l=el.querySelector('a'),it;while(l.scrollWidth>l.clientWidth&&(it=l.querySelectorAll('i')).length)l.removeChild(it[it.length-1]);if(l.scrollWidth>l.clientWidth)el.style.display='none'} /* keep only what fits */
 if(sub){var si;while(el.scrollWidth>el.clientWidth+6&&(si=el.querySelectorAll('i')).length)el.removeChild(si[si.length-1])}
 var k=el.querySelector('button');if(k)k.onclick=function(e){e.preventDefault();e.stopPropagation();if(k.getAttribute('data-sw'))return pick();var f=jget('hbme_feat')||{};f.off=1;f.on=null;ls('hbme_feat',JSON.stringify(f));card=null;paint()};mark()}
function mark(){var n=norm(shown()),a=document.querySelectorAll('[data-hbp-name]'),i;for(i=0;i<a.length;i++){var on=!!n&&norm(a[i].getAttribute('data-hbp-name'))===n;if(a[i].classList.contains('hbme-own')!==on)a[i].classList.toggle('hbme-own')}}
function load(){var n=shown();if(!n){card=null;return paint()}var c=jget('hbme_card');if(c&&norm(c.q)===norm(n)){card=c.c;paint()}
 rpc('arcade_card',{p_name:n}).then(function(j){if(norm(shown())!==norm(n))return;card=j;ls('hbme_card',JSON.stringify({q:n,c:j}));paint()}).catch(function(){})}
/* ---------- profile state ---------- */
var guest=false,resolved=false,readyQ=[],subs=[],handoff=null;
(function(){var m=/[#&]hbme=([A-Za-z0-9_-]{8,40})/.exec(location.hash||'');if(!m)return;handoff=m[1];
 try{history.replaceState(history.state,'',location.pathname+location.search+location.hash.replace(/[#&]hbme=[A-Za-z0-9_-]+/,''))}catch(e){}})();
function state(){return{name:NAME,guest:guest,known:!!(NAME||guest)}}
function keep(){ls('hbme_name',NAME);ls('hbme_guest',guest?'1':null);if(NAME)ls('hbnfname',NAME);else ls('hbnfname',null)}
function emit(){var st=state();subs.forEach(function(f){f(st)});nudge()}
function apply(n,g,at){NAME=n||null;guest=!n&&!!g;if(at!==undefined)ls('hbme_at',String(at));keep();if(!NAME)card=null;load();emit()}
function done(){resolved=true;readyQ.splice(0).forEach(function(f){f(state())});emit()}
/* choose a name: shown at once, saved to the server now or at the next visit with signal */
function set(n,cb){n=String(n||'').replace(/\s+/g,' ').trim();if(!n)return;ls('hbme_pend',n);ls('hbme_x','1');apply(n,false,Date.now());
 device(function(d){rpc('arcade_set_profile',{p_device:d,p_name:n}).then(function(r){if(ls('hbme_pend')===n)ls('hbme_pend',null);var p=r&&r.player;
  if(p){var c=p.hbnf_name||p.name;if(NAME===n&&c!==n)apply(c,false)}else if(r&&r.error==='name'&&NAME===n)apply(null,false);if(cb)cb(r)}).catch(function(){if(cb)cb(null)})})}
function setGuest(cb){ls('hbme_pend',null);ls('hbme_x','1');apply(null,true,Date.now());
 device(function(d){rpc('arcade_set_guest',{p_device:d}).then(function(){if(cb)cb()}).catch(function(){ls('hbme_pend','*guest');if(cb)cb()})})}
function refresh(){device(function(d){
 var pend=ls('hbme_pend');
 if(pend){NAME=pend==='*guest'?null:pend;guest=pend==='*guest';known=true;load();done();
  rpc(pend==='*guest'?'arcade_set_guest':'arcade_set_profile',pend==='*guest'?{p_device:d}:{p_device:d,p_name:pend}).then(function(){if(ls('hbme_pend')===pend)ls('hbme_pend',null)}).catch(function(){});return}
 var other=handoff&&handoff!==d?rpc('arcade_profile',{p_device:handoff}).catch(function(){return null}):Promise.resolve(null);
 handoff=null;
 Promise.all([rpc('arcade_profile',{p_device:d}),other]).then(function(a){known=true;var r=a[0]||{},o=a[1],p=r.player;
  var mine=Math.max(+r.at||0,+(ls('hbme_at')||0));
  /* arriving from another family site: the most recent choice wins */
  if(o&&(o.player||o.guest)&&((!p&&!r.guest)||(+o.at||0)>mine)){done();if(o.player)set(o.player.hbnf_name||o.player.name);else setGuest();return}
  var local=ls('hbme_name')||ls('hbnfname');
  if(p){NAME=p.hbnf_name||p.name;guest=false}
  else if(r.guest){NAME=null;guest=true}
  else if(local){done();set(local);return} /* chosen before this site shared one profile */
  else{NAME=null;guest=!!ls('hbme_guest')}
  if(r.at)ls('hbme_at',String(r.at));keep();load();done()}).catch(function(){NAME=ls('hbme_name')||ls('hbnfname');guest=!NAME&&!!ls('hbme_guest');load();done()})})}
/* ---------- picker: one popup for every site and the arcade ---------- */
var NAMES_=null,pop=null;
function names(cb){var c=jget('hbme_names');if(c)cb(c);rpc('arcade_known_names',{}).then(function(n){if(n&&n.length){ls('hbme_names',JSON.stringify(n));cb(n)}}).catch(function(){if(!c)cb([])})}
var PCSS='.hbmp{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:rgba(10,6,3,.82);display:flex;justify-content:center;align-items:flex-start;padding:12px;padding-top:calc(12px + env(safe-area-inset-top,0px));box-sizing:border-box;font:700 16px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif;text-align:left}.hbmp *{box-sizing:border-box;font-family:inherit}.hbmp-box{width:100%;max-width:440px;max-height:100%;display:flex;flex-direction:column;background:#22160d;color:#f6edde;border:1px solid #4a301f;border-radius:16px;padding:12px}.hbmp-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:18px}.hbmp input{width:100%;min-width:0;height:48px;flex:none;margin:0 0 8px;padding:0 12px;border-radius:10px;border:1px solid #6a4a30;background:#150d07;color:#f6edde;font-size:17px;font-weight:700;-webkit-appearance:none}.hbmp button{min-height:44px;min-width:44px;margin:0;padding:6px 8px;border-radius:10px;border:1px solid #4a301f;background:#2e1e12;color:#f6edde;font-size:15px;font-weight:700;cursor:pointer;overflow-wrap:anywhere;line-height:1.2;-webkit-appearance:none}.hbmp button.on{border-color:#8e9b6c;box-shadow:inset 0 0 0 2px #8e9b6c}.hbmp-list{flex:1 1 auto;min-height:96px;overflow:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));grid-auto-rows:minmax(44px,auto);grid-gap:6px;align-content:start}.hbmp .hbmp-list button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}.hbmp button.hbmp-add{background:#8e9b6c;border-color:#8e9b6c;color:#150d07;grid-column:1/-1}.hbmp button.hbmp-g{margin-top:8px;flex:none}.hbmp-err{color:#e0a080;font-size:14px}.hbme-nudge{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147482000;display:flex;white-space:nowrap;background:#22160d;border:1px solid #8e9b6c;border-radius:999px;box-shadow:0 4px 18px rgba(0,0,0,.45);font:700 15px/1.2 Cabin,"Avenir Next",Avenir,Arial,sans-serif}.hbme-nudge button{min-height:44px;min-width:44px;border:0;background:none;color:#f6edde;font:inherit;padding:0 16px;cursor:pointer}.hbme-nudge button+button{color:#b8a488;padding:0 12px;border-left:1px solid #4a301f}';
function pstyle(){if(document.getElementById('hbmp-css'))return;var s=document.createElement('style');s.id='hbmp-css';s.textContent=PCSS+SCSS+GCSS;document.head.appendChild(s)}
/* pick({keep:true}) returns the choice without changing the profile (one score on a guest device) */
function pick(opt){opt=opt||{};if(pop)pop.close();pstyle();
 var o=document.createElement('div');o.className='hbmp';o.setAttribute('role','dialog');o.setAttribute('aria-label','Player');
 o.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Player</span><button type="button" class="hbmp-x" aria-label="Close">×</button></div><input type="text" maxlength="16" placeholder="Name" aria-label="Name" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false"><div class="hbmp-err" role="alert"></div><div class="hbmp-list"></div><button type="button" class="hbmp-g">Guest</button></div>';
 document.body.appendChild(o);
 var i=o.querySelector('input'),l=o.querySelector('.hbmp-list'),err=o.querySelector('.hbmp-err'),all=[],valid=/^[A-Za-z0-9][A-Za-z0-9 .'-]{1,15}$/;
 function close(){if(o.parentNode)o.parentNode.removeChild(o);pop=null;nudge()}
 pop={close:close};
 function choose(n){close();if(!opt.keep)set(n);if(opt.done)opt.done(n)}
 function clean(){return i.value.replace(/\s+/g,' ').trim()}
 function paint(){var v=clean(),k=v.toLowerCase(),m=all.filter(function(n){return n.toLowerCase().indexOf(k)>=0}),exact=all.filter(function(n){return n.toLowerCase()===k})[0];
  if(NAME&&!k)m=[NAME].concat(m.filter(function(n){return norm(n)!==norm(NAME)}));
  l.innerHTML=(!exact&&valid.test(v)?'<button type="button" class="hbmp-add" data-n="'+esc(v)+'">Add '+esc(v)+'</button>':'')+m.map(function(n){return '<button type="button" data-n="'+esc(n)+'"'+(norm(n)===norm(NAME)?' class="on"':'')+'>'+esc(n)+'</button>'}).join('');
  err.textContent=v.length>1&&!exact&&!valid.test(v)?'Letters, numbers, spaces . - \' only':''}
 i.oninput=paint;
 i.onkeydown=function(e){if(e.key!=='Enter')return;e.preventDefault();var v=clean(),k=v.toLowerCase(),exact=all.filter(function(n){return n.toLowerCase()===k})[0];if(exact)choose(exact);else if(valid.test(v))choose(v)};
 l.onclick=function(e){var b=e.target.closest?e.target.closest('button'):e.target;if(b&&b.getAttribute('data-n'))choose(b.getAttribute('data-n'))};
 o.querySelector('.hbmp-x').onclick=function(){close();if(opt.cancel)opt.cancel()};
 o.querySelector('.hbmp-g').onclick=function(){close();if(!opt.keep)setGuest();if(opt.done)opt.done(null)};
 o.onclick=function(e){e.stopPropagation()};
 ['keydown','keyup','touchstart','mousedown'].forEach(function(t){o.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
 o.addEventListener('keydown',function(e){e.stopPropagation()});
 names(function(n){all=n;if(o.parentNode)paint()})}
/* first visit: one small pill, no wall. Gone for good after a choice or the ×. */
var pill=null;
function nudge(){var want=resolved&&!NAME&&!guest&&!ls('hbme_x')&&!pop&&!document.documentElement.classList.contains('playing')&&!document.querySelector('[data-hbme-nudge]'); /* a page with its own prompt needs no pill */
 if(!want){if(pill){if(pill.parentNode)pill.parentNode.removeChild(pill);document.body.style.paddingBottom=''}pill=null;return}
 if(pill)return;pstyle();
 var bar=document.querySelector('header.bar .nav');if(bar){ /* app screens (Cart, Round): a header button, never over a control */
  pill=document.createElement('button');pill.type='button';pill.className='pill';pill.textContent='Player';pill.setAttribute('aria-label','Pick your name');pill.style.boxShadow='inset 0 0 0 2px #8e9b6c';pill.onclick=function(e){e.preventDefault();e.stopPropagation();pick()};bar.appendChild(pill);return}
 pill=document.createElement('div');pill.className='hbme-nudge';pill.setAttribute('data-lg-joined','');pill.innerHTML='<button type="button">Pick your name</button><button type="button" aria-label="Dismiss">×</button>';
 document.body.appendChild(pill);document.body.style.paddingBottom='calc(66px + env(safe-area-inset-bottom,0px))'; /* the last control can always scroll clear of the pill */
 var k=pill.querySelectorAll('button');
 k[0].onclick=function(e){e.stopPropagation();pick()};k[1].onclick=function(e){e.stopPropagation();ls('hbme_x','1');nudge()}}
/* carry the profile to family sites on other domains (and the cart) */
function carry(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a||!DEV||!(NAME||guest))return;var u;try{u=new URL(a.href,location.href)}catch(_){return}
 var fam=function(h){return /(^|\.)hbnightflyers\.com$/.test(h)?'hb':/(^|\.)(localrootsdg|dyedandunattached)\.com$/.test(h)?'lr':h==='192.168.77.1'?'cart':''};
 var to=fam(u.hostname);if(!to||to===fam(location.hostname)||u.hash)return;a.href=u.href+'#hbme='+DEV}
window.addEventListener('click',carry,true);
/* live round: tapping your own name among the active players sets it. One yes/no, asked once per name. */
function ask(n){var no=jget('hbme_no')||[];if(no.indexOf(norm(n))>=0||document.querySelector('.hbme-ask'))return;style();
 var b=document.createElement('div');b.className='hbme hbme-ask';b.innerHTML='<b>Playing as '+esc(n)+'?</b><button type="button">Yes</button><button type="button">No</button>';document.body.appendChild(b);
 var k=b.querySelectorAll('button');function off(){if(b.parentNode)b.parentNode.removeChild(b)}
 k[0].onclick=function(e){e.stopPropagation();off();set(n)};k[1].onclick=function(e){e.stopPropagation();off();no.push(norm(n));ls('hbme_no',JSON.stringify(no.slice(-30)))};setTimeout(off,15000)}
/* never played: repeated opens of one profile quietly feature that player */
function opened(n){if(!known||NAME||guest||!n)return;
 if(live.some(function(x){return norm(x)===norm(n)}))ask(n);
 var f=jget('hbme_feat')||{};if(f.off)return;f.c=f.c||{};var k=norm(n),day=new Date().toDateString(),r=f.c[k]||{n:0,d:[]};r.n++;if(r.d.indexOf(day)<0)r.d.push(day);r.d=r.d.slice(-3);f.c[k]=r;
 var others=0,x;for(x in f.c)if(x!==k)others=Math.max(others,f.c[x].n);
 if(((r.n>=3&&r.d.length>=2)||r.n>=6)&&r.n>others&&f.on!==n){f.on=n;ls('hbme_feat',JSON.stringify(f));load()}else ls('hbme_feat',JSON.stringify(f))}
var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){if(card)paint()},200)});
window.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-hbp-name],a[href*="#p/"]');if(!t||t.closest('[data-hbme]'))return;
 var n=t.getAttribute('data-hbp-name');if(!n){var m=/#p\/([^/?]+)/.exec(t.getAttribute('href')||'');if(m)try{n=decodeURIComponent(m[1])}catch(_){}}opened(n)},true);
/* ---------- Sites: the same button, names, order and popup on every page of every site ---------- */
var cartLan=location.hostname==='192.168.77.1';
var SITES=[['HB Night Flyers','https://hbnightflyers.com/'],['Stats','https://hbnightflyers.com/#stats'],['Round','https://round.hbnightflyers.com/'],
 ['Arcade',cartLan?'/mission-control-local/play/index.html':'https://arcade.hbnightflyers.com/'],['Layout Builder','https://layout.hbnightflyers.com/'],
 ['Local Roots','https://localrootsdg.com/'],['Weather','https://localrootsdg.com/weather/'],['Dyed & Unattached','https://localrootsdg.com/dyed-and-unattached/']];
/* HBNF and cart hosts: two families, parent link over its pages. Other domains keep the flat list above. */
var GROUPS=[[SITES[0],[SITES[1],['Tags','https://hbnightflyers.com/#tags'],SITES[4],SITES[3]]],
 [SITES[5],[['Events','https://localrootsdg.com/'],SITES[6],SITES[7]]]];
function link(x,c){return '<a'+(c?' class="'+c+'"':'')+' href="'+x[1]+'"'+(here(x[1])?' aria-current="page"':'')+'>'+esc(x[0])+'</a>'}
function menu(){if(!HB)return '<nav class="hbms-list">'+SITES.map(function(x){return link(x)}).join('')+'</nav>';
 return '<nav class="hbms-groups">'+GROUPS.map(function(g){return '<div class="hbms-g">'+link(g[0],'hbms-p')+'<div class="hbms-k">'+g[1].map(function(x){return link(x)}).join('')+'</div></div>'}).join('')+'</nav>'}
/* #tags and #stats open that tab on the home page */
function tab(){if(location.hostname!=='hbnightflyers.com'||location.hash!=='#tags')return;var n=0;(function go(){var b=[].filter.call(document.querySelectorAll('button,[role=tab],a'),function(e){return !e.closest('.hbmp')&&e.textContent.trim()==='Tags'})[0];if(b)b.click();else if(++n<20)setTimeout(go,250)})()}
var GCSS='.hbms-groups{overflow:auto;-webkit-overflow-scrolling:touch;min-height:0}.hbms-g{border:1px solid #4a301f;border-radius:14px;padding:6px;background:#1a110a}.hbms-g+.hbms-g{margin-top:10px}.hbms-k{display:flex;flex-wrap:wrap;margin:0 -3px -3px}.hbmp .hbms-groups a{display:flex;align-items:center;justify-content:center;text-align:center;min-height:44px;padding:6px 8px;border-radius:999px;border:1px solid #4a301f;color:#f6edde;text-decoration:none;line-height:1.2}.hbmp .hbms-groups a.hbms-p{min-height:52px;font-size:19px;font-weight:800;background:#2e1e12;border-radius:10px;margin-bottom:6px}.hbmp .hbms-k a{flex:1 1 28%;margin:3px;font-size:14px;color:#dccfb6}.hbmp .hbms-groups a[aria-current]{border-color:#8e9b6c;box-shadow:inset 0 0 0 2px #8e9b6c}';
var SCSS='.hbms-list{overflow:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-gap:6px;min-height:0}.hbmp .hbms-list a{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:6px 8px;border-radius:10px;border:1px solid #4a301f;background:#2e1e12;color:#f6edde;font-size:16px;font-weight:700;text-decoration:none;line-height:1.2}.hbmp .hbms-list a[aria-current]{border-color:#8e9b6c;box-shadow:inset 0 0 0 2px #8e9b6c}.hbms-b{white-space:nowrap;cursor:pointer;flex:none}.hbms-own{font:700 14px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;min-height:44px;min-width:56px;padding:0 14px;margin-left:8px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit}.hbms-float{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147481000;background:#22160d;color:#f6edde;border-color:#4a301f}';
function here(u){var a=document.createElement('a');a.href=u;if(a.hostname!==location.hostname)return false;var p=function(x){return x.replace(/index\.html$/,'').replace(/\/+$/,'')};
 return p(a.pathname)===p(location.pathname)&&(/^#(stats|tags)$/.test(a.hash)?a.hash:'')===(/^#(stats|tags)$/.test(location.hash)?location.hash:'')}
function sites(){pstyle();var o=document.createElement('div');o.className='hbmp';o.setAttribute('role','dialog');o.setAttribute('aria-label','Sites');
 o.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Sites</span><button type="button" class="hbmp-x" aria-label="Close">×</button></div>'+menu()+'</div>';
 function close(){if(o.parentNode)o.parentNode.removeChild(o)}
 o.onclick=function(e){if(e.target===o||(e.target.closest&&e.target.closest('.hbmp-x,a')))setTimeout(close,0)};
 document.body.appendChild(o)}
function sitesButton(){var b=document.querySelector('.hbms-b');
 var host=null;['[data-hbms-host]','header.bar .nav','header.top .nav','.hbnf-studio>.bar','.hbnf-live .nav','.lr-head-in','.site-header .tools-menu-panel','.site-header .top-tools','.site-header nav','.site-header','body>header nav','body>header'].some(function(q){return host=document.querySelector(q)});
 if(b){if(!host||b.parentNode===host||!b.classList.contains('hbms-float'))return;b.parentNode.removeChild(b)}
 pstyle();b=document.createElement('button');b.type='button';b.textContent='Sites';b.setAttribute('aria-haspopup','dialog');
 var cls=host&&host.matches('.tools-menu-panel,.top-tools')?'btn':host&&host.matches('header.bar .nav')?'pill':host&&host.matches('header.top .nav')?'mbtn':host?'hbms-own':'hbms-own hbms-float';b.className='hbms-b '+cls;
 b.onclick=function(e){e.preventDefault();e.stopPropagation();sites()};(host||document.body).appendChild(b);
 /* the HBNF menu keeps its own pages; other sites live in Sites only */
 var cl=document.querySelector('.hbnf-mq-launch');if(cl&&cl.textContent==='Cart Control')cl.textContent='Cart';
 [].forEach.call(document.querySelectorAll('#msheet a[href*="localrootsdg"],#msheet a[href*="hbnf-cart"],.site-header .top-tools a[href*="localrootsdg"]'),function(a){a.parentNode.removeChild(a)})}
/* ---------- Cart: one tray that pulls out over the current screen; the screen stays visible and usable ---------- */
var CARTURL=cartLan?'/mission-control-local/index.html':'https://control.hbnightflyers.com/';
var DCSS='.hbct{position:fixed;z-index:2147483200;background:#150d07;border:0 solid #6b4a30;-webkit-transition:-webkit-transform .34s cubic-bezier(.22,.8,.24,1);transition:transform .34s cubic-bezier(.22,.8,.24,1);font-family:Cabin,"Avenir Next",Avenir,Arial,sans-serif}.hbct.drag{-webkit-transition:none;transition:none}.hbct-b{position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden;visibility:hidden}.hbct.show .hbct-b{visibility:visible}.hbct iframe{display:block;width:100%;height:100%;border:0}.hbct.drag iframe{pointer-events:none}.hbct-h{position:absolute;display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:1px solid #6b4a30;background:#22160d;color:#f6edde;font:700 16px/1 inherit;font-family:inherit;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;box-shadow:0 0 18px rgba(0,0,0,.45)}.hbct-h i{display:block;border-radius:2px;background:#b4c58f}'
+'.hbct.up{left:0;right:0;bottom:0;height:80vh;max-height:760px;border-top-width:1px;border-radius:18px 18px 0 0;-webkit-transform:translate3d(0,100%,0);transform:translate3d(0,100%,0)}.hbct.up .hbct-b{border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}.hbct.up .hbct-h{left:50%;margin-left:-64px;top:-34px;width:128px;height:34px;border-bottom:0;border-radius:14px 14px 0 0}.hbct.up .hbct-h i{width:28px;height:4px;margin-right:10px}'
+'.hbct.side{top:0;right:0;bottom:0;width:400px;max-width:86vw;border-left-width:1px;-webkit-transform:translate3d(100%,0,0);transform:translate3d(100%,0,0)}.hbct.side .hbct-h{left:-36px;top:50%;margin-top:-56px;width:36px;height:112px;flex-direction:column;border-right:0;border-radius:14px 0 0 14px}.hbct.side .hbct-h i{width:4px;height:24px;margin-bottom:10px}.hbct.side .hbct-h span{-webkit-writing-mode:vertical-rl;writing-mode:vertical-rl}'
+'.hbct.on{-webkit-transform:translate3d(0,0,0);transform:translate3d(0,0,0);box-shadow:0 0 40px rgba(0,0,0,.55)}body.hbct-pad{padding-bottom:34px!important}body.hbct-pad .hbme-nudge{bottom:calc(42px + env(safe-area-inset-bottom,0px))}@media (prefers-reduced-motion:reduce){.hbct{-webkit-transition:none;transition:none}}@media print{.hbct{display:none}}';
function cartTab(){var h=location.hostname;
 if(window.top!==window||!(cartLan||/(^|\.)hbnightflyers\.com$/.test(h))||h==='control.hbnightflyers.com'||/^\/mission-control-local\/(index\.html)?$/.test(location.pathname)||document.querySelector('.hbct'))return;
 var st=document.createElement('style');st.textContent=DCSS;document.head.appendChild(st);
 var d=document.createElement('div'),b=document.createElement('div'),t=document.createElement('button'),open=false,drag=null,hideT=0,moved=false;
 d.className='hbct';b.className='hbct-b';t.type='button';t.className='hbct-h';t.setAttribute('aria-label','Cart');t.setAttribute('aria-expanded','false');t.innerHTML='<i></i><span>Cart</span>';d.appendChild(t);d.appendChild(b);document.body.appendChild(d);
 function side(){return window.innerWidth>=700&&window.innerWidth>window.innerHeight*.9||window.innerHeight<480}
 function shape(){var s=side();d.classList.toggle('side',s);d.classList.toggle('up',!s);document.body.classList.toggle('hbct-pad',!s);document.body.classList.toggle('hbct-edge',s)}
 shape();window.addEventListener('resize',shape);
 function load(){if(!b.firstChild){var f=document.createElement('iframe');f.title='Cart';f.src=CARTURL+(DEV?'#hbme='+DEV:'');b.appendChild(f)}clearTimeout(hideT);d.classList.add('show')}
 function set(v){open=v;d.style.transform=d.style.webkitTransform='';d.classList.toggle('on',v);t.setAttribute('aria-expanded',v?'true':'false');
  if(v)load();else hideT=setTimeout(function(){d.classList.remove('show')},360)}
 function pt(e){var p=e.touches?e.touches[0]||e.changedTouches[0]:e;return{x:p.clientX,y:p.clientY}}
 function down(e){if(e.type==='mousedown'&&e.button)return;var p=pt(e),s=d.classList.contains('side'),size=s?d.offsetWidth:d.offsetHeight;drag={s:s,from:s?p.x:p.y,base:open?0:size,size:size,at:open?0:size,t:Date.now()};moved=false;
  if(e.type==='mousedown'){window.addEventListener('mousemove',move);window.addEventListener('mouseup',up)}}
 function move(e){if(!drag)return;var p=pt(e),delta=(drag.s?p.x:p.y)-drag.from;if(!moved&&Math.abs(delta)<6)return;if(!moved){moved=true;load();d.classList.add('drag')}
  drag.at=Math.max(0,Math.min(drag.size,drag.base+delta));d.style.transform=d.style.webkitTransform=drag.s?'translate3d('+drag.at+'px,0,0)':'translate3d(0,'+drag.at+'px,0)';if(e.cancelable)e.preventDefault()}
 function up(){window.removeEventListener('mousemove',move);window.removeEventListener('mouseup',up);if(!drag)return;var g=drag;drag=null;if(!moved)return;d.classList.remove('drag');d.offsetWidth;
  var travel=g.at-g.base,quick=Date.now()-g.t<300&&Math.abs(travel)>30;set(quick?travel<0:g.at<g.size*.55)}
 t.addEventListener('mousedown',down);t.addEventListener('touchstart',down,{passive:true});t.addEventListener('touchmove',move,{passive:false});t.addEventListener('touchend',up);t.addEventListener('touchcancel',up);
 t.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(moved){moved=false;return}set(!open)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&open)set(false)});}
/* ---------- HBNF home: one night-course screen (map, winner, live leaderboard). Views are reached from Sites. ---------- */
function home(){if(location.hostname!=='hbnightflyers.com'||location.pathname!=='/'||!document.getElementById('tabs'))return;
 var P='html body:not(#_a):not(#_b)',css=[
 '|{background:#17110b!important;font-size:16px}','html{background:#17110b!important}',
 'html body.hbct-edge:not(#_a):not(#_b) main.wrap{padding-right:46px!important}',
 '| #tabs{display:none!important}',
 '| .top,html:not(.is-embedded) body:not(#_a):not(#_b) .top{margin:0!important;border:0!important;border-radius:0!important;background:#17110b!important}',
 '| .top .wrap,| main.wrap{max-width:1440px!important;padding-left:16px!important;padding-right:16px!important}',
 '| .top .wrap{padding-top:8px!important;padding-bottom:8px!important}',
 '| .top .brand img{height:40px!important;width:40px!important;margin-right:10px!important}',
 '| .top .brand b{font-size:20px!important}',
 '| .top .brand span{font-size:14px!important;letter-spacing:0!important;text-transform:none!important}',
 '| .top .mbtn,| .top .hbms-b{min-height:44px!important;font-size:16px!important;border-color:#4a3826!important}',
 '| main.wrap{display:block!important}',
 '| main.wrap>#status{display:flex!important;flex-wrap:wrap!important;align-items:baseline!important;justify-content:space-between!important;gap:2px 16px;margin:0 0 10px!important;padding:8px 0!important;background:none!important;border:0!important;border-top:1px solid #3a2c1e!important;border-bottom:1px solid #3a2c1e!important;border-radius:0!important}',
 '| #status .dot{display:none!important}| #status.live .dot{display:inline-block!important;align-self:center;margin:0!important}',
 '| #status>div:not(.acechip){flex:1 1 auto!important}',
 '| #status #stT{font-size:16px!important;white-space:normal!important}| #status #stS{display:none!important}',
 '| #status .acechip{display:flex;align-items:baseline;gap:12px;font-size:14px!important;margin:0 0 0 auto}| #status .acechip b{font-size:20px!important}| #status .acechip i{font-size:14px!important}',
 '| main.wrap>#cols{margin:0!important;padding:0!important}| main.wrap>#foot{display:none!important}',
 '| #main .card{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding-left:0!important;padding-right:0!important}',
 '| #main .card h3{text-transform:none!important;letter-spacing:0!important;font-size:20px!important;color:#f4e9d6!important}',
 '| #main.rd>.hero{display:flex!important;flex-wrap:wrap!important;align-items:baseline!important;margin:0!important;padding:0 0 10px!important;border-bottom:2px solid #b4c58f!important}',
 '| #main.rd>.hero h3{flex:0 0 100%;font-size:14px!important;color:#b4c58f!important;margin:0!important}',
 '| #main.rd>.hero .big{flex:0 0 100%;margin:0!important;font-size:34px!important;font-weight:700;line-height:1.15!important}',
 '| #main.rd>.hero .meta{flex:1 1 auto;margin:0 12px 0 0!important;font-size:15px!important;text-align:left!important;color:#d9cebb!important}',
 '| #main.rd>.hero .pill{display:inline!important;border:0!important;padding:0!important;margin:0 0 0 12px!important;min-height:0!important;font-size:15px!important;color:#b8ab95!important}',
 '| #main .sel label,| #main.rd>.card:not(.hero)>h3{display:none!important}',
 '| #main .sel select{background-color:transparent!important;border:0!important;padding-left:0!important;font-size:18px!important;font-weight:700;min-height:44px!important;height:44px!important;width:auto!important}',
 '| #main .row{border-top:1px solid #33271b!important;border-radius:0!important}| #main .row .nm,| #main .row .nm b{font-size:17px!important}| #main .row .sc{font-size:22px!important;font-weight:700}| #main .row .sc2{font-size:15px!important;color:#b8ab95}| #main .row .rk{font-size:17px!important}| #main .head,| #main .head span{font-size:14px!important;text-transform:none!important;letter-spacing:0!important}',
 '| #main .hmp:not(.full){background:#1d1812!important;border:0!important;border-radius:10px!important}',
 '| #main .hmp:not(.full) .hmp-cg{display:flex!important;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch}',
 '| #main .hmp:not(.full) .hmp-cg .hmp-c{flex:1 0 36px!important;min-height:44px!important;font-size:15px!important;border-color:transparent!important}| #main .hmp:not(.full) .hmp-cg .hmp-c.sel{background:#dccfb6!important;color:#1d1812!important}',
 '| #main .hmp:not(.full) .hmp-ex{font-size:15px!important;min-height:40px!important}',
 '| #main .hmp:not(.full) .hmp-dt{display:flex!important;flex-wrap:wrap;justify-content:flex-start;padding:4px 10px 8px;border-top:1px solid #33271b}',
 '| #main .hmp:not(.full) .hmp-dt .hmp-nm{order:-1;flex:0 0 100%;justify-content:flex-start!important;text-align:left!important;border:0!important;padding:4px 0 2px!important;font-size:16px!important}',
 '| #main .hmp:not(.full) .hmp-dt .hmp-k{display:flex!important;flex-direction:row!important;align-items:baseline!important;gap:5px;border:0!important;padding:0 18px 0 0!important}',
 '| #main .hmp:not(.full) .hmp-dt .hmp-k span{display:inline!important;font-size:14px!important;text-transform:none!important;letter-spacing:0!important;opacity:.7}| #main .hmp:not(.full) .hmp-dt .hmp-k b{display:inline!important;font-size:16px!important}| #main .hmp:not(.full) .hmp-dt .hmp-k em,| #main .hmp:not(.full) .hmp-dt .hmp-k:first-child{display:none!important}',
 '| #main .hmp:not(.full) .hmp-ch{padding:3px 4px!important}| #main .hmp:not(.full) .hmp-cg{display:grid!important;grid-template-columns:repeat(9,minmax(0,1fr))!important;gap:2px!important;overflow:visible}| #main .hmp:not(.full) .hmp-cg .hmp-c{min-height:32px!important;min-width:0!important;padding:0!important}',
 '| #main .lt i,| #main .lch h4{text-transform:none!important;letter-spacing:0!important;font-size:14px!important}| #main .tg{background:transparent!important;border:0!important;border-bottom:1px solid #33271b!important;border-radius:0!important;padding:8px 4px!important}| #main .tg b{font-size:22px!important}',
 '| #main .hblv-hide{display:none!important}'].join('');
 var wide='| #main.rd.rdm{display:grid!important;grid-template-columns:minmax(0,1.7fr) minmax(320px,1fr)!important;grid-template-rows:auto minmax(0,1fr)!important;grid-column-gap:24px!important;column-gap:24px!important;grid-row-gap:0!important;row-gap:0!important;height:var(--mh,calc(100vh - 150px))!important;min-height:420px!important;padding:0!important;margin:0!important}'
 +'| #main.rd.rdm>.hmp:not(.full){grid-column:1!important;grid-row:1 / 3!important;display:flex!important;flex-direction:column!important;height:100%!important;margin:0!important;min-height:0!important}| #main.rd.rdm .hmp:not(.full) .hmp-map{flex:1 1 0!important;height:0!important;min-height:140px!important}'
 +'| #main.rd.rdm>.hero{grid-column:2!important;grid-row:1!important}| #main.rd.rdm>.card:not(.hero){grid-column:2!important;grid-row:2!important;overflow:auto!important;min-height:0!important;height:auto!important;margin:0!important;padding:4px 0!important;column-count:1!important}| #main.rd.rdm>.card:not(.hero)>.sel{position:static!important;height:44px!important}| #main.rd.rdm>.card:not(.hero)>.head{display:flex!important}';
 var narrow='| .top .wrap,| main.wrap{padding-left:10px!important;padding-right:10px!important}| .top .wrap{padding-top:4px!important;padding-bottom:4px!important}| .top .brand img{height:34px!important;width:34px!important}| .top .brand b{font-size:18px!important}'
 +'| main.wrap>#status{margin:0 0 6px!important;padding:4px 0!important;flex-wrap:nowrap!important}| #status #stT{font-size:14px!important}| #status .acechip span{display:none}| #status .acechip b{font-size:17px!important}'
 +'| #main.rd>.hero{padding:0 0 4px!important;margin:0 0 6px!important}| #main.rd>.hero h3{font-size:13px!important}| #main.rd>.hero .big{flex:1 1 auto!important;font-size:22px!important}| #main.rd>.hero .meta{flex:0 0 auto!important;margin:0!important}| #main.rd>.hero .meta,| #main.rd>.hero .pill{font-size:14px!important}| #main.rd>.hero .pill{display:none!important}'
  +'| #main.rd.rdm{padding-top:0!important}| #main.rd.rdm>.card:not(.hero)>.sel{position:static!important;height:40px!important}| #main.rd.rdm>.hmp:not(.full){flex:1.7 1 0!important}| #main .hmp:not(.full) .hmp-dt{padding:2px 8px 4px!important}| #main .hmp:not(.full) .hmp-dt .hmp-nm{font-size:14px!important;padding:2px 0 0!important}| #main.rd.rdm>.card:not(.hero){flex:1 1 0!important;height:auto!important;padding:0!important}| #main .row .sc{font-size:20px!important}';
 var NQ='(max-width:600px),(max-width:859px) and (orientation:portrait)';
 var s=document.createElement('style');s.id='hbhome';
 s.textContent=(css+'@media (min-width:860px),(min-width:601px) and (orientation:landscape){'+wide+'}@media '+NQ+'{'+narrow+'}').replace(/\|/g,P);document.head.appendChild(s);
 function route(){var id={'#stats':'t-season','#tags':'t-tags'}[location.hash]||(/^#p\//.test(location.hash)?'':'t-round'),b=id&&document.getElementById(id);if(b&&b.getAttribute('aria-selected')!=='true')b.click()}
 window.addEventListener('hashchange',route);if(/^#(stats|tags)$/.test(location.hash))setTimeout(route,0);
 /* the Mission Control live board: today's round shows UDisc positions and holes played */
 var live=null,at=0,busy=false;
 function today(){try{return new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'})}catch(e){return''}}
 function paint(){var w=document.getElementById('wk'),m=document.getElementById('main');if(!w||!m||!window.HBBoard)return;var card=w.closest('.card'),old=card.querySelector('.hblv'),on=live&&live.date===w.value&&live.rows.length&&w.value===today();
  [].forEach.call(card.querySelectorAll(':scope>.row,:scope>.hl,:scope>.head'),function(r){if(r.classList.contains('hblv-hide')!==!!on)r.classList.toggle('hblv-hide',!!on)});
  if(!on){if(old)card.removeChild(old);return}
  var html=live.rows.map(function(r){return HBBoard.row({style:'cursor:default',rank:r.rk||'',tie:r.tie,names:String(r.name).split(/\s*&\s*/),score:r.sc,extra:r.done?'F':r.thru})}).join('');
  if(!old){old=document.createElement('div');old.className='hblv';card.appendChild(old)}
  if(old.__h!==html){old.__h=html;old.innerHTML=html;[].forEach.call(old.querySelectorAll('.nm b'),function(b){b.innerHTML=b.textContent.split(' & ').map(function(n){return'<span class="hbp-n" data-hbp-name="'+esc(n)+'">'+esc(n)+'</span>'}).join(' &amp; ')})}}
 function poll(){var d=today(),ev=window.HBMapEV&&window.HBMapEV[d];paint();if(!ev||busy||document.hidden||Date.now()-at<20000)return;busy=true;at=Date.now();
  var x=new XMLHttpRequest();x.open('GET','https://hbnf-udisc-layout.azworker.workers.dev/?board=1&event='+encodeURIComponent(ev));x.timeout=12000;
  x.onloadend=function(){busy=false;var j=null;try{j=JSON.parse(x.responseText)}catch(e){}if(j&&j.rows){live={date:d,rows:j.rows};paint()}};x.send()}
 setInterval(poll,2000)}
function start(){home();cartTab();refresh();tab();window.addEventListener('hashchange',tab);rpc('arcade_live_names',{}).then(function(a){live=a||[]}).catch(function(){});
 new MutationObserver(function(){nudge()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 sitesButton();var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;mark();sitesButton()},600)}).observe(document.body,{childList:true,subtree:true})}
window.HBMe={sites:sites,device:device,refresh:function(){load()},profile:state,ready:function(f){if(resolved)f(state());else readyQ.push(f)},on:function(f){subs.push(f)},set:set,guest:setGuest,pick:pick,names:names,nudge:nudge};
window.addEventListener('storage',function(e){if(e.key==='hbme_name'||e.key==='hbme_guest'){NAME=ls('hbme_name');guest=!NAME&&!!ls('hbme_guest');load();emit()}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
