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
/* Owner devices are left out of site analytics: the page-view beacon is not sent from a device marked with ?me=owner. */
var OWN='hbme_own';
function ownGet(){return ls(OWN)==='1'||(';'+String(document.cookie||'').replace(/ /g,'')).indexOf(';hbo=1')>=0}
function ownSet(){ls(OWN,'1');try{document.cookie='hbo=1; '+(web?'Domain=hbnightflyers.com; ':'')+'Path=/; Max-Age=63072000; Secure; SameSite=Lax'}catch(e){}}
function ownClear(){ls(OWN,null);try{document.cookie='hbo=; '+(web?'Domain=hbnightflyers.com; ':'')+'Path=/; Max-Age=0'}catch(e){}}
(function(){
 var m=/[?&]me=(owner|everyone)(&|$)/.exec(location.search);
 if(m&&m[1]==='owner')ownSet(); else if(m)ownClear();
 if(m){
  var rest=location.search.replace(/([?&])me=(owner|everyone)(&|$)/,'$1').replace(/[?&]$/,'');
  if(m[1]==='owner'&&location.hostname.indexOf('localrootsdg.com')>=0){location.replace('https://hbnightflyers.com/?me=owner');return}
  try{history.replaceState(null,'',location.pathname+(rest==='?'?'':rest)+location.hash)}catch(e){}
 }
 if(!ownGet())return;
 var rum=function(u){u=String(u||'');return u.indexOf('/cdn-cgi/rum')>=0||u.indexOf('cloudflareinsights.com/cdn-cgi')>=0};
 try{var sb=navigator.sendBeacon&&navigator.sendBeacon.bind(navigator);if(sb)navigator.sendBeacon=function(u,d){return rum(u)?true:sb(u,d)}}catch(e){}
 try{var f=window.fetch;if(f)window.fetch=function(u){var s=typeof u==='string'?u:(u&&u.url)||'';return rum(s)?Promise.resolve(new Response(null,{status:204})):f.apply(this,arguments)}}catch(e){}
 try{var xo=XMLHttpRequest.prototype.open,xs=XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open=function(a,u){this.__rum=rum(u);return xo.apply(this,arguments)};
  XMLHttpRequest.prototype.send=function(){if(this.__rum)return;return xs.apply(this,arguments)}}catch(e){}
})();
function rpc(fn,body){return new Promise(function(ok,no){var t=setTimeout(function(){no(Error('t'))},5000);req(fn,body).then(function(v){clearTimeout(t);ok(v)},function(e){clearTimeout(t);no(e)})})}
function req(fn,body){return fetch(SBU+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify(body||{}),cache:'no-store'}).then(function(r){if(!r.ok)throw Error('x');return r.json()})}
function newDev(){return'd'+Math.random().toString(36).slice(2,12)+Date.now().toString(36)}
var DEV=null,waiting=[];
function IDU(){return web&&location.hostname!=='hbnightflyers.com'&&!/^arcade\./.test(location.hostname)?'https://hbnightflyers.com/arcade/id':'/arcade/id'}
function device(cb){if(DEV)return cb(DEV);waiting.push(cb);if(waiting.length>1)return;
 /* An owner device (?me=owner, already used to exclude his own devices from analytics) always
    resolves to the same fixed device id, so his chosen name is the same server record on every
    device he has tagged as his own: pick a name once anywhere, it is remembered everywhere, with
    no extra account or per-device step. */
 if(ownGet()){DEV='hbnf-owner-device';ls('hbnfd',DEV);waiting.splice(0).forEach(function(f){f(DEV)});return}
 var local=ls('hbnfd');if(local&&local.length<8)local=null;
 function done(d){DEV=d||local||newDev();ls('hbnfd',DEV);waiting.splice(0).forEach(function(f){f(DEV)})}
 if(!(web||G))return done();
 var t=setTimeout(function(){t=0;done()},2500);
 fetch(IDU(),{method:'POST',credentials:'include',headers:{'Content-Type':'text/plain'},body:local||newDev()}).then(function(r){return r.json()}).then(function(j){if(t){clearTimeout(t);done(j&&j.d)}}).catch(function(){if(t){clearTimeout(t);done()}})}
var NAME=null,known=false,live=[],el=null,card=null;
function norm(s){return String(s||'').replace(/\s+/g,' ').trim().toLowerCase()}
function xget(){return !!ls('hbme_x')||/(^|;\s*)hbme_x=1/.test(document.cookie||'')}
function xset(){ls('hbme_x','1');if(web)try{document.cookie='hbme_x=1; Domain=hbnightflyers.com; Path=/; Max-Age=34560000; Secure; SameSite=Lax'}catch(e){}}
function featured(){var f=jget('hbme_feat');return f&&f.on?f.on:null}
function shown(){return NAME||(guest?null:featured())}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var CSS='.hbme{display:flex;align-items:center;justify-content:center;gap:.35em .8em;flex-wrap:wrap;box-sizing:border-box;max-width:100%;font:700 13px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif;color:#dccfb6;background:#22160d;border:1px solid #4a301f;border-radius:999px;padding:4px 12px;font-variant-numeric:tabular-nums}.hbme a{color:inherit;text-decoration:none;display:inline-flex;gap:.35em .8em;flex-wrap:wrap;justify-content:center;align-items:center;min-height:40px;min-width:0}.hbme i{font-style:normal;color:#b8a488;font-weight:600;white-space:nowrap}.hbme button{border:0;background:none;color:#b8a488;font:inherit;font-size:16px;min-width:44px;min-height:44px;padding:0;margin-left:4px;cursor:pointer}.hbme-sub.hbme-sub{display:flex!important;gap:0 .85em!important;align-items:center;white-space:nowrap;overflow:hidden;min-width:0;text-transform:none!important;letter-spacing:0!important;font-size:14px!important;font-variant-numeric:tabular-nums}.hbme-sub b,.hbme-sub i{margin-right:.1em}.hbme-sub b{font:inherit;font-size:16px;font-weight:800;color:#f4e9d6;flex:none;max-width:100%;overflow:hidden;text-overflow:ellipsis}.hbme-sub i{font-style:normal;color:#b8a488}.hbme-sub button{border:0;background:none;color:#b8a488;font:inherit;font-size:16px;line-height:1;padding:12px;margin:-12px -6px;cursor:pointer;flex:none}.hbme-ask{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:100000;width:max-content;max-width:calc(100% - 24px)}.hbme-ask button{min-height:44px;min-width:56px;color:#dccfb6;border:1px solid #4a301f;border-radius:999px;font-size:14px}.hbp-n.hbme-own{text-decoration:underline;text-decoration-color:#8e9b6c;text-decoration-thickness:2px;text-underline-offset:3px}';
function style(){if(document.getElementById('hbme-css'))return;var s=document.createElement('style');s.id='hbme-css';s.textContent=CSS;document.head.appendChild(s)}
function sign(n){return n===0?'E':n>0?'+'+n:String(n)}
/* HBNF home: the header logo carries the chosen player's tag number, drawn exactly like their profile icon */
function logo(tries){if(location.hostname!=='hbnightflyers.com'||location.pathname!=='/')return;var im=document.querySelector('header.top .brand img');if(!im)return;
 if(!im.getAttribute('data-orig'))im.setAttribute('data-orig',im.getAttribute('src'));
 var who=NAME&&card?norm(NAME):null,tag=who&&card.tag!=null?card.tag:null;im.__who=who+'|'+tag;
 if(!who){if(im.getAttribute('src')!==im.getAttribute('data-orig'))im.setAttribute('src',im.getAttribute('data-orig'));return}
 if(!(window.HBProfile&&window.HBProfile.tagIcon)){if((tries||0)<40)setTimeout(function(){logo((tries||0)+1)},300);return}
 var key=im.__who;window.HBProfile.tagIcon(tag,function(u){if(im.__who===key)im.setAttribute('src',u)})}
function paint(){
 if(!HB)return;logo();var n=shown(),slot=document.getElementById('hbme-slot'),sub=slot?null:document.querySelector('header.top .brand span');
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
function done(){resolved=true;readyQ.splice(0).forEach(function(f){f(state())});emit();liveNudge()}
/* choose a name: shown at once, saved to the server now or at the next visit with signal */
function set(n,cb){n=String(n||'').replace(/\s+/g,' ').trim();if(!n)return;ls('hbme_pend',n);xset();apply(n,false,Date.now());
 device(function(d){rpc('arcade_set_profile',{p_device:d,p_name:n}).then(function(r){if(ls('hbme_pend')===n)ls('hbme_pend',null);var p=r&&r.player;
  if(p){var c=p.hbnf_name||p.name;if(NAME===n&&c!==n)apply(c,false)}else if(r&&r.error==='name'&&NAME===n)apply(null,false);if(cb)cb(r)}).catch(function(){if(cb)cb(null)})})}
function setGuest(cb){ls('hbme_pend',null);xset();apply(null,true,Date.now());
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
function recent(cb){var c=jget('hbme_recent');if(c)cb(c);rpc('arcade_recent_names',{}).then(function(n){if(n&&n.length){ls('hbme_recent',JSON.stringify(n));cb(n)}}).catch(function(){})}
function names(cb){var c=jget('hbme_names');if(c)cb(c);rpc('arcade_known_names',{}).then(function(n){if(n&&n.length){ls('hbme_names',JSON.stringify(n));cb(n)}}).catch(function(){if(c)return; /* database slow or down: the saved league copy still lists the players */
 fetch('https://hbnightflyers.com/api/public-league').then(function(r){return r.json()}).then(function(d){d=Array.isArray(d)?d[0]:d;cb(((d&&d.tags&&d.tags.players)||[]).map(function(p){return p.name}).sort())}).catch(function(){cb([])})})}
var PCSS='.hbmp{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:rgba(10,6,3,.82);display:flex;justify-content:center;align-items:flex-start;padding:12px;padding-top:calc(12px + env(safe-area-inset-top,0px));box-sizing:border-box;font:700 16px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif;text-align:left}.hbmp *{box-sizing:border-box;font-family:inherit}.hbmp-box{width:100%;max-width:440px;max-height:100%;display:flex;flex-direction:column;background:#22160d;color:#f6edde;border:1px solid #4a301f;border-radius:16px;padding:12px}.hbmp-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:18px}.hbmp input{width:100%;min-width:0;height:48px;flex:none;margin:0 0 8px;padding:0 12px;border-radius:10px;border:1px solid #6a4a30;background:#150d07;color:#f6edde;font-size:17px;font-weight:700;-webkit-appearance:none}.hbmp button{min-height:44px;min-width:44px;margin:0;padding:6px 8px;border-radius:10px;border:1px solid #4a301f;background:#2e1e12;color:#f6edde;font-size:15px;font-weight:700;cursor:pointer;overflow-wrap:anywhere;line-height:1.2;-webkit-appearance:none}.hbmp button.on{border-color:#8e9b6c;box-shadow:inset 0 0 0 2px #8e9b6c}.hbmp-list{flex:none;min-height:0;overflow:hidden;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(44px,auto);grid-gap:6px;align-content:start}.hbmp .hbmp-list button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}.hbmp button.hbmp-add{background:#8e9b6c;border-color:#8e9b6c;color:#150d07;grid-column:1/-1}.hbmp button.hbmp-g{margin-top:8px;flex:none}.hbmp-err{color:#e0a080;font-size:14px}.hbme-nudge{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147482000;display:flex;white-space:nowrap;background:#22160d;border:1px solid #8e9b6c;border-radius:999px;box-shadow:0 4px 18px rgba(0,0,0,.45);font:700 15px/1.2 Cabin,"Avenir Next",Avenir,Arial,sans-serif}.hbme-nudge button{min-height:44px;min-width:44px;border:0;background:none;color:#f6edde;font:inherit;padding:0 16px;cursor:pointer}.hbme-nudge button+button{color:#b8a488;padding:0 12px;border-left:1px solid #4a301f}';
function pstyle(){if(document.getElementById('hbmp-css'))return;var s=document.createElement('style');s.id='hbmp-css';s.textContent=PCSS+SCSS+GCSS;document.head.appendChild(s)}
/* pick({keep:true}) returns the choice without changing the profile (one score on a guest device) */
function pick(opt){opt=opt||{};if(pop)pop.close();pstyle();
 var o=document.createElement('div');o.className='hbmp';o.setAttribute('role','dialog');o.setAttribute('aria-label','Player');
 o.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Player</span><button type="button" class="hbmp-x" aria-label="Close">×</button></div><input type="text" maxlength="16" placeholder="Name" aria-label="Name" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false"><div class="hbmp-err" role="alert"></div><div class="hbmp-list"></div><button type="button" class="hbmp-g">Guest</button></div>';
 document.body.appendChild(o);
 var i=o.querySelector('input'),l=o.querySelector('.hbmp-list'),err=o.querySelector('.hbmp-err'),all=[],rec=[],MAX=8,valid=/^[A-Za-z0-9][A-Za-z0-9 .'-]{1,15}$/;
 function close(){if(o.parentNode)o.parentNode.removeChild(o);pop=null;nudge()}
 pop={close:close};
 function choose(n){close();if(!opt.keep){set(n);tagIfKnown(n)}if(opt.done)opt.done(n)}
 function clean(){return i.value.replace(/\s+/g,' ').trim()}
 function rank(k){var a=[],b=[],c=[];all.forEach(function(n){var x=n.toLowerCase();if(x.indexOf(k)===0)a.push(n);else if((' '+x).indexOf(' '+k)>=0)b.push(n);else if(x.indexOf(k)>=0)c.push(n)});return a.concat(b,c)}
 function paint(){var v=clean(),k=v.toLowerCase(),exact=all.filter(function(n){return n.toLowerCase()===k})[0],m;
  if(k)m=rank(k);else{m=opt.live&&opt.live.length?opt.live.slice():rec.length?rec.slice():[];if(NAME)m=[NAME].concat(m.filter(function(n){return norm(n)!==norm(NAME)}))}
  m=m.slice(0,MAX);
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
 names(function(n){all=n;if(o.parentNode)paint()});recent(function(n){rec=n;if(o.parentNode&&!clean())paint()});
 if(!('ontouchstart' in window)||(window.matchMedia&&matchMedia('(pointer:fine)').matches))setTimeout(function(){try{i.focus()}catch(e){}},30)}
/* first visit: one small pill, no wall. Gone for good after a choice or the ×. */
var pill=null;
var nudgeAt=Date.now()+20000;
function nudge(){if(resolved&&Date.now()<nudgeAt){setTimeout(nudge,nudgeAt-Date.now()+50);return}var want=HB&&resolved&&!NAME&&!guest&&!xget()&&!pop&&!document.documentElement.classList.contains('playing')&&!document.querySelector('[data-hbme-nudge]'); /* a page with its own prompt needs no pill */
 if(!want){if(pill){if(pill.parentNode)pill.parentNode.removeChild(pill);document.body.style.paddingBottom=''}pill=null;return}
 if(pill)return;pstyle();
 var bar=document.querySelector('header.bar .nav');if(bar){ /* app screens (Cart, Round): a header button, never over a control */
  pill=document.createElement('button');pill.type='button';pill.className='pill';pill.textContent='Player';pill.setAttribute('aria-label','Pick your name');pill.style.boxShadow='inset 0 0 0 2px #8e9b6c';pill.onclick=function(e){e.preventDefault();e.stopPropagation();pick()};bar.appendChild(pill);return}
 pill=document.createElement('div');pill.className='hbme-nudge';pill.setAttribute('data-lg-joined','');pill.innerHTML='<button type="button">Pick your name</button><button type="button" aria-label="Dismiss">×</button>';
 document.body.appendChild(pill);document.body.style.paddingBottom='calc(66px + env(safe-area-inset-bottom,0px))'; /* the last control can always scroll clear of the pill */
 var k=pill.querySelectorAll('button');
 k[0].onclick=function(e){e.stopPropagation();pick()};k[1].onclick=function(e){e.stopPropagation();xset();nudge()}}
/* carry the profile to family sites on other domains (and the cart) */
function carry(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a||!DEV||!(NAME||guest))return;var u;try{u=new URL(a.href,location.href)}catch(_){return}
 var fam=function(h){return /(^|\.)hbnightflyers\.com$/.test(h)?'hb':/(^|\.)(localrootsdg|dyedandunattached)\.com$/.test(h)?'lr':h==='192.168.77.1'?'cart':''};
 var to=fam(u.hostname);if(!to||to===fam(location.hostname)||u.hash)return;a.href=u.href+'#hbme='+DEV}
window.addEventListener('click',carry,true);
/* live round: tapping your own name among the active players sets it. One yes/no, asked once per name. */
function ask(n){var no=jget('hbme_no')||[];if(no.indexOf(norm(n))>=0||document.querySelector('.hbme-ask'))return;style();
 var b=document.createElement('div');b.className='hbme hbme-ask';b.innerHTML='<b>Playing as '+esc(n)+'?</b><button type="button">Yes</button><button type="button">No</button>';document.body.appendChild(b);
 var k=b.querySelectorAll('button');function off(){if(b.parentNode)b.parentNode.removeChild(b)}
 k[0].onclick=function(e){e.stopPropagation();off();set(n);tagIfKnown(n)};k[1].onclick=function(e){e.stopPropagation();off();no.push(norm(n));ls('hbme_no',JSON.stringify(no.slice(-30)))};setTimeout(off,15000)}
/* a player on tonight's live scorecard who has no verified tag yet: after they pick their name, ask for their tag number once, right here.
   round-tags.js (if loaded on this page) exposes window.HBNFRoundTags with isTagUnknown()/setDraftTag(); this is the one existing bridge to it. */
function tagIfKnown(n){var RT=window.HBNFRoundTags;if(!RT||typeof RT.setDraftTag!=='function')return;
 /* every player in a live round is asked for their tag number -- not only ones flagged "unknown" -- so a tag that
    changed hands gets caught instead of quietly carrying over last week's holder. Pre-filled with whatever is on
    file (round draft first, else the current official holder) so re-entering the same number is one tap.
    setDraftTag() writes it as this round's incoming/starting tag however late in the round it's entered -- it does
    not read as a mid-round change; that's the one existing write path and we reuse it unchanged. */
 var cur=null;
 try{var dm=typeof RT.getDraftMap==='function'?RT.getDraftMap():null;if(dm&&dm[n])cur=Number(dm[n])}catch(e){}
 if(!cur){try{var cm=typeof RT.getCurrentMap==='function'?RT.getCurrentMap():null;if(cm&&cm[n])cur=Number(cm[n])}catch(e){}}
 style();pstyle();
 var b=document.createElement('div');b.className='hbmp';b.setAttribute('role','dialog');b.setAttribute('aria-label','Tag number');
 b.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Your tag #, '+esc(n)+'</span><button type="button" class="hbmp-x" aria-label="Skip">×</button></div><input type="number" inputmode="numeric" min="1" step="1" placeholder="Tag number" aria-label="Tag number"'+(cur?' value="'+cur+'"':'')+'><div class="hbmp-err" role="alert"></div><button type="button" class="hbmp-g" data-save="1">Save</button></div>';
 document.body.appendChild(b);var i=b.querySelector('input'),err=b.querySelector('.hbmp-err');
 function close(){if(b.parentNode)b.parentNode.removeChild(b)}
 function save(){var t=Number(i.value)||0;if(!(t>0)){err.textContent='Enter the number on your tag.';return}RT.setDraftTag(n,t);close()} /* writes immediately; round-tags.js shows its own toast on failure */
 b.querySelector('.hbmp-x').onclick=close;b.querySelector('[data-save]').onclick=save;
 i.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();save()}};
 if(cur)setTimeout(function(){try{i.select()}catch(e){}},30);else if(!('ontouchstart' in window))setTimeout(function(){try{i.focus()}catch(e){}},30)}
/* proactive: a known device shows up during a live round and hasn't picked a name yet -- ask once, don't wait for them to tap a link */
var livePrompted=false;
function liveHost(){return /(^|\.)hbnightflyers\.com$/.test(location.hostname)||location.hostname==='192.168.77.1'}
function liveNudge(){
 if(!HB||!resolved||guest||!live.length||pop||!liveHost())return;
 if(!NAME){if(livePrompted)return;livePrompted=true;pick({live:live});return}
 /* already named on this device from an earlier visit -- still ask for THIS round's tag number once,
    every live round, since "already picked a name before" does not mean "already entered tonight's tag". */
 roundTagNudge()}
function roundTagNudge(){var RT=window.HBNFRoundTags;if(!RT||!NAME)return;
 var d;try{d=typeof RT.getLoadedDate==='function'?RT.getLoadedDate():''}catch(e){d=''}
 if(!d)return; /* round not loaded on this page yet -- round-tags.js will fire hbnf:incoming-tags-changed when it is, see listener below */
 var key='hbme_tagasked_'+d+'_'+norm(NAME);if(ls(key))return;ls(key,'1');tagIfKnown(NAME)}
document.addEventListener('hbnf:incoming-tags-changed',function(){roundTagNudge()});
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
 ['Arcade','http://arcade.hbnightflyers.com/'],['Layout Builder','https://layout.hbnightflyers.com/'],
 ['Local Roots','https://localrootsdg.com/'],['Weather','https://localrootsdg.com/weather/'],['Dyed & Unattached','https://localrootsdg.com/dyed-and-unattached/']];
/* HBNF and cart hosts: two families, parent link over its pages. Other domains keep the flat list above. */
var GROUPS=[[SITES[0],[SITES[1],['Tags','https://hbnightflyers.com/#tags'],SITES[4],SITES[3]]],
 [SITES[5],[['Events','https://localrootsdg.com/'],SITES[6],SITES[7]]]];
function link(x,c){return '<a'+(c?' class="'+c+'"':'')+' href="'+x[1]+'"'+(here(x[1])?' aria-current="page"':'')+'>'+esc(x[0])+'</a>'}
function ico(k){var d={menu:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
 stats:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',tags:'<path d="M4 4h7.5L20 12.5 12.5 20 4 11.5z"/><circle cx="8.6" cy="8.6" r="1.4"/>',
 layout:'<circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="6" r="2.4"/><path d="M8.4 18H15a3 3 0 000-6H9a3 3 0 010-6h6.6"/>',
 arcade:'<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M15.5 12h.1M17.5 14h.1"/>',
 events:'<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
 weather:'<path d="M7.5 18.5a4 4 0 01-.5-8 5.5 5.5 0 0110.600 1.500 3.300 3.300 0 01-.6 6.500z"/>',
 dye:'<path d="M12 3.5c3.6 4.4 6 7.600 6 10.700a6 6 0 01-12 0c0-3.1 2.400-6.300 6-10.700z"/>'}[k];
 return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>'}
var IK=[['stats','tags','layout','arcade'],['events','weather','dye']];
/* one compact menu on every site: each family is a name row over a strip of its places */
function menu(){return '<nav class="hbms-groups">'+GROUPS.map(function(g,i){return '<div class="hbms-g"><div class="hbms-h">'+link(g[0],'hbms-p')+(i?'':'<button type="button" class="hbmp-x" aria-label="Close">×</button>')+'</div><div class="hbms-k">'+g[1].map(function(x,j){return '<a href="'+x[1]+'"'+(here(x[1])?' aria-current="page"':'')+'>'+ico(IK[i][j])+'<span>'+esc(x[0])+'</span></a>'}).join('')+'</div></div>'}).join('')+'</nav>'}
/* #tags and #stats open that tab on the home page */
function tab(){if(location.hostname!=='hbnightflyers.com'||location.hash!=='#tags')return;var n=0;(function go(){var b=document.getElementById('t-tags'); /* by id: the header's own Tags button also reads "Tags" and toggles the view back off */
 if(b){if(b.getAttribute('aria-selected')!=='true')b.click()}else if(++n<20)setTimeout(go,250)})()}
var GCSS='.hbmp.hbms-m{z-index:2147483646;display:block;padding:0;background:rgba(18,13,9,.45)}.hbmp.hbms-m .hbmp-box{position:absolute;width:320px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);overflow:auto;padding:0;background:#292119;color:#f4e9d6;border:1px solid rgba(140,149,106,.34);border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.5)}.hbmp.hbms-m .hbms-g+.hbms-g{border-top:1px solid rgba(140,149,106,.34)}.hbmp.hbms-m .hbms-h{display:flex;align-items:center;justify-content:space-between;background:#3a2f23}.hbmp.hbms-m a{color:#f4e9d6;text-decoration:none}.hbmp.hbms-m a.hbms-p{flex:1;display:flex;align-items:center;min-height:40px;padding:0 14px;font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#b4c58f}.hbmp.hbms-m button.hbmp-x{margin:0 0 0 6px;min-height:40px;min-width:44px;border:0;border-radius:0;background:transparent;color:#b8ab95;font-size:20px}.hbmp.hbms-m .hbms-k{display:flex;background:#1d1812;padding:5px}.hbmp.hbms-m .hbms-k a{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:62px;padding:9px 2px 7px;border-radius:10px;font-size:12px;font-weight:700;line-height:1.15;text-align:center}.hbmp.hbms-m .hbms-k a+a{margin-left:5px}.hbmp.hbms-m .hbms-k svg{color:#b4c58f;flex:none}.hbmp.hbms-m .hbms-k a[aria-current]{background:#4a4a31}.hbmp.hbms-m a.hbms-p[aria-current]{background:#4a4a31;color:#f4e9d6}.hbms-b.hbms-b,.hbnv-b.hbnv-b{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:48px;min-width:48px!important;height:46px;min-height:46px!important;padding:0!important;border-radius:13px!important;line-height:1;flex:none}.hbnv-row{display:flex;flex-wrap:nowrap;align-items:center;gap:6px;margin-left:auto;flex:none}html body header.top .wrap{flex-wrap:nowrap!important}html body header.top .brand{min-width:0!important;flex:1 1 0!important;overflow:hidden}html body header.top .brand>*:not(img){min-width:0}@media (max-width:430px){.hbnv-row{gap:4px}.hbms-b.hbms-b,.hbnv-b.hbnv-b{width:44px;min-width:44px!important}}.hbnv-b{border:1px solid rgba(140,149,106,.34);background:transparent;color:#f4e9d6;font:700 11px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;cursor:pointer;-webkit-appearance:none}.hbnv-b svg{color:#b4c58f}.hbnv-b[aria-pressed=true]{background:#4a4a31;border-color:#b4c58f}';
var SCSS='.hbms-list{overflow:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-gap:6px;min-height:0}.hbmp .hbms-list a{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:6px 8px;border-radius:10px;border:1px solid #4a301f;background:#2e1e12;color:#f6edde;font-size:16px;font-weight:700;text-decoration:none;line-height:1.2}.hbmp .hbms-list a[aria-current]{border-color:#8e9b6c;box-shadow:inset 0 0 0 2px #8e9b6c}.hbms-b{white-space:nowrap;cursor:pointer;flex:none}.hbms-own{font:700 14px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;min-height:44px;min-width:56px;padding:0 14px;margin-left:8px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit}.hbms-float{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147481000;background:#22160d;color:#f6edde;border-color:#4a301f}';
function here(u){var a=document.createElement('a');a.href=u;if(a.hostname!==location.hostname)return false;var p=function(x){return x.replace(/index\.html$/,'').replace(/\/+$/,'')};
 return p(a.pathname)===p(location.pathname)&&(/^#(stats|tags)$/.test(a.hash)?a.hash:'')===(/^#(stats|tags)$/.test(location.hash)?location.hash:'')}
function sites(from){pstyle();var o=document.createElement('div');o.id='hb-site-menu';o.className='hbmp hbms-m';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Menu');
 o.innerHTML='<div class="hbmp-box">'+menu()+'</div>';
 function key(e){if(e.key==='Escape'){e.preventDefault();close();return}if(e.key!=='Tab')return;var f=Array.prototype.slice.call(o.querySelectorAll('a,button,[tabindex]:not([tabindex="-1"])')).filter(function(x){return !x.disabled&&x.offsetParent!==null});if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 function close(){document.removeEventListener('keydown',key);if(o.parentNode)o.parentNode.removeChild(o);if(from){from.setAttribute('aria-expanded','false');if(from.focus)from.focus()}}
 o.onclick=function(e){if(e.target===o||(e.target.closest&&e.target.closest('.hbmp-x,a')))setTimeout(close,0)};
 document.addEventListener('keydown',key);document.body.appendChild(o);if(from)from.setAttribute('aria-expanded','true');var initial=o.querySelector('a,button');if(initial)initial.focus();
 /* drops from the button that opened it */
 var box=o.firstChild,at=from&&from.getBoundingClientRect?from:document.querySelector('.hbms-b'),r=at&&at.getBoundingClientRect(),W=o.clientWidth,H=o.clientHeight,w=box.offsetWidth,h=box.offsetHeight;
 var left=r&&r.width?Math.min(W-w-8,Math.max(8,r.right-w)):W-w-8,top=r&&r.width?(r.bottom+6+h<=H-8?r.bottom+6:Math.max(8,r.top-6-h)):8;
 box.style.left=left+'px';box.style.top=top+'px'}
function sitesButton(){var b=document.querySelector('.hbms-b');
 var host=null;['[data-hbms-host]','header.bar .nav','header.top .nav','.hbnf-studio>.bar','.hbnf-live .nav','.lr-head-in','.site-header .tools-menu-panel','.site-header .top-tools','.site-header nav','.site-header','body>header nav','body>header'].some(function(q){return host=document.querySelector(q)});
 if(b){if(!host||b.parentNode===host||!b.classList.contains('hbms-float'))return;b.parentNode.removeChild(b)}
 pstyle();b=document.createElement('button');b.type='button';b.innerHTML=ico('menu');b.setAttribute('aria-label','Menu');b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','hb-site-menu');b.setAttribute('aria-expanded','false');
 var cls=host&&host.matches('.tools-menu-panel,.top-tools')?'btn':host&&host.matches('header.bar .nav')?'pill':host&&host.matches('header.top .nav')?'mbtn':host?'hbms-own':'hbms-own hbms-float';b.className='hbms-b '+cls;
 b.onclick=function(e){e.preventDefault();e.stopPropagation();var openTray=document.getElementById('hbqr-tray');if(openTray&&openTray.classList.contains('open'))qrTrayClose();sites(b)};(host||document.body).appendChild(b);views(b);
 /* the HBNF menu keeps its own pages; other sites live in Sites only */
 var cl=document.querySelector('.hbnf-mq-launch');if(cl&&cl.textContent==='Cart Control')cl.textContent='Cart';
 [].forEach.call(document.querySelectorAll('#msheet a[href*="localrootsdg"],#msheet a[href*="hbnf-cart"],.site-header .top-tools a[href*="localrootsdg"]'),function(a){a.parentNode.removeChild(a)})}
/* ---------- Cart: one tray that pulls out over the current screen; the screen stays visible and usable ---------- */
/* HBNF home: Stats and Tags sit beside the menu; tapping the lit one returns to the round */
function views(menuBtn){if(location.hostname!=='hbnightflyers.com'||location.pathname!=='/'||document.querySelector('.hbnv-b'))return;
 var row=document.createElement('div');row.className='hbnv-row';menuBtn.parentNode.insertBefore(row,menuBtn);
 var all=[['#stats','Stats','stats'],['#tags','Tags','tags']].map(function(v){var x=document.createElement('button');x.type='button';x.className='hbnv-b';x.innerHTML=ico(v[2])+'<span>'+v[1]+'</span>';
  x.onclick=function(){location.hash=location.hash===v[0]?'':v[0]};row.appendChild(x);return[x,v[0]]});
 row.appendChild(menuBtn);setTimeout(function(){window.dispatchEvent(new Event('resize'))},50);
 function lit(){all.forEach(function(a){a[0].setAttribute('aria-pressed',location.hash===a[1]?'true':'false')})}
 window.addEventListener('hashchange',lit);lit()}
/* On the Cart Wi-Fi, the Arcade host routes /index.html to the local Cart app.
   Keep the tray same-origin so iPad Safari uses the local session, not the public app. */
var CARTURL=cartLan?'/mission-control-local/index.html':location.hostname==='arcade.hbnightflyers.com'&&location.protocol==='http:'?'/index.html':'https://control.hbnightflyers.com/';
var DCSS='.hbct{position:fixed;z-index:2147483200;background:#150d07;border:0 solid #6b4a30;-webkit-transition:-webkit-transform .34s cubic-bezier(.22,.8,.24,1);transition:transform .34s cubic-bezier(.22,.8,.24,1);font-family:Cabin,"Avenir Next",Avenir,Arial,sans-serif}.hbct.drag{-webkit-transition:none;transition:none}.hbct-b{position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden;visibility:hidden}.hbct.show .hbct-b{visibility:visible}.hbct iframe{display:block;width:100%;height:100%;border:0}.hbct.drag iframe{pointer-events:none}.hbct-h{position:absolute;display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:1px solid #6b4a30;background:#22160d;color:#f6edde;font:700 16px/1 inherit;font-family:inherit;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;box-shadow:0 0 18px rgba(0,0,0,.45)}.hbct-h i{display:block;border-radius:2px;background:#b4c58f}'
+'.hbct.up{left:0;right:0;bottom:0;height:80vh;max-height:760px;border-top-width:1px;border-radius:18px 18px 0 0;-webkit-transform:translate3d(0,100%,0);transform:translate3d(0,100%,0)}.hbct.up .hbct-b{border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}.hbct.up .hbct-h{left:50%;margin-left:-64px;top:-34px;width:128px;height:34px;border-bottom:0;border-radius:14px 14px 0 0}.hbct.up .hbct-h i{width:28px;height:4px;margin-right:10px}'
+'.hbct.side{top:0;right:0;bottom:0;width:400px;max-width:86vw;border-left-width:1px;-webkit-transform:translate3d(100%,0,0);transform:translate3d(100%,0,0)}.hbct.side .hbct-h{left:-36px;top:50%;margin-top:-56px;width:36px;height:112px;flex-direction:column;border-right:0;border-radius:14px 0 0 14px}.hbct.side .hbct-h i{width:4px;height:24px;margin-bottom:10px}.hbct.side .hbct-h span{-webkit-writing-mode:vertical-rl;writing-mode:vertical-rl}'
+'.hbct.on{-webkit-transform:translate3d(0,0,0);transform:translate3d(0,0,0);box-shadow:0 0 40px rgba(0,0,0,.55)}body.hbct-pad{padding-bottom:34px!important}body.hbct-pad .hbme-nudge{bottom:calc(42px + env(safe-area-inset-bottom,0px))}@media (prefers-reduced-motion:reduce){.hbct{-webkit-transition:none;transition:none}}@media print{.hbct{display:none}}html[style*="overflow: hidden"] .hbct:not(.on),html[style*="overflow: hidden"] .hbme-nudge{display:none!important}';
/* the tray reserves no page space: a slim handle sits over the page margin */
DCSS+='.hbct.side .hbct-h{left:-20px;width:20px;margin-top:-48px;height:96px;font-size:12px}.hbct.side .hbct-h:before{content:"";position:absolute;top:0;bottom:0;left:-8px;right:0}.hbct.side .hbct-h i{width:3px;height:18px;margin-bottom:8px}';
function cartTab(){var h=location.hostname;
 if(window.top!==window||!(cartLan||/(^|\.)hbnightflyers\.com$/.test(h))||h==='control.hbnightflyers.com'||/^\/mission-control-local\/(index\.html)?$/.test(location.pathname)||document.querySelector('.hbct'))return;
 var st=document.createElement('style');st.textContent=DCSS;document.head.appendChild(st);
 var d=document.createElement('div'),b=document.createElement('div'),t=document.createElement('button'),open=false,drag=null,hideT=0,moved=false;
 d.className='hbct';b.className='hbct-b';t.type='button';t.className='hbct-h';t.setAttribute('aria-label','Cart');t.setAttribute('aria-expanded','false');t.innerHTML='<i></i><span>Cart</span>';d.appendChild(t);d.appendChild(b);document.body.appendChild(d);
 /* while the tray is out, a tap anywhere else puts it away (a clear layer, so the tap does nothing else; iOS 12 needs the cursor) */
 var out=document.createElement('div');out.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;display:none;cursor:pointer;background:transparent;-webkit-tap-highlight-color:transparent;touch-action:none';
 document.body.insertBefore(out,d);out.style.zIndex=(parseInt(getComputedStyle(d).zIndex,10)||2147482000)-1;
 out.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();set(false)});
 /* always a right-edge tray: phones and iPads use the bottom edge for system swipes */
 function side(){return true}
 function shape(){var s=side();d.classList.toggle('side',s);d.classList.toggle('up',!s);document.body.classList.toggle('hbct-pad',!s);document.body.classList.toggle('hbct-edge',s)}
 shape();window.addEventListener('resize',shape);
 function load(){if(!b.firstChild){var f=document.createElement('iframe');f.title='Cart';f.src=CARTURL+(DEV?'#hbme='+DEV:'');b.appendChild(f)}clearTimeout(hideT);d.classList.add('show')}
 function set(v){open=v;out.style.display=v?'block':'none';d.style.transform=d.style.webkitTransform='';d.classList.toggle('on',v);t.setAttribute('aria-expanded',v?'true':'false');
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
 /* The established home design stays as it is: this only hides the banner tabs (they live in Sites),
    makes room for the Cart side tray, and swaps rows for the live board. */
 var s=document.createElement('style');s.id='hbhome';
 s.textContent=['| #tabs{display:none!important}','| main.wrap>#status{grid-column:1 / -1!important;margin-right:8px!important;width:auto!important;justify-self:stretch!important;flex-basis:100%!important}','| .hmp .hmp-ed{display:none!important}'].join('').replace(/\|/g,'html body:not(#_a):not(#_b)');document.head.appendChild(s);
 function route(){var id={'#stats':'t-season','#tags':'t-tags'}[location.hash]||(/^#p\//.test(location.hash)?'':'t-round'),b=id&&document.getElementById(id);if(b&&b.getAttribute('aria-selected')!=='true')b.click()}
 window.addEventListener('hashchange',route);if(/^#(stats|tags)$/.test(location.hash))setTimeout(route,0);
 liveTab()}
/* ---------- Live: while a round is being scored (Start on Cart, or league night) the home page gets a Live tab, opened by default.
   Same parts as the home page and Mission Control: the one hole map (HoleMap), the one leaderboard row (HBBoard). No cart controls: those are in the tray. ---------- */
var LCSS='#hbltabs{display:grid;grid-template-columns:1fr 1fr;grid-gap:4px;margin:8px 8px 0;padding:4px;border:1px solid rgba(140,149,106,.34);border-radius:14px;background:#292119}'
 +'#hbltabs button{display:flex;align-items:center;justify-content:center;min-height:38px;margin:0;border:1px solid transparent;border-radius:10px;background:transparent;color:#cbbf9f;font:700 15px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;cursor:pointer}'
 +'#hbltabs button[aria-selected="true"]{background:#484c34;border-color:#aebb8b;color:#f4e9d6}'
 +'#hbltabs i{width:8px;height:8px;margin-right:7px;border-radius:50%;background:#b9d08f}'
 +'html body.hbl-on #cols{display:none!important}#hbl{display:none;margin:8px 8px 0}body.hbl-on #hbl{display:block}'
 +'#hbl .card{width:auto;margin:0 0 8px}#hbl .hbl-tags{margin:0 4px 8px;color:#cbbf9f;font-size:14px}'
 +'#hbltabs,#hbl{grid-column:1 / -1;flex-basis:100%;align-self:start}'
 +'#hbl .hbl-actions{margin:8px 4px 0}.hbl-edit{display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #aebb8b;border-radius:12px;background:#484c34;color:#f4e9d6;text-decoration:none;font:700 16px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif}'
 +'#hbqr-tray{position:fixed;inset:0;z-index:140;display:none;background:rgba(10,6,3,.58)}#hbqr-tray.open{display:flex;justify-content:flex-end}#hbqr-tray .hbqr-panel{width:min(100%,520px);height:100%;background:#292119;border-left:1px solid rgba(174,187,139,.5);box-shadow:-12px 0 40px #0009;display:flex;flex-direction:column}#hbqr-tray .hbqr-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid rgba(174,187,139,.35);color:#f4e9d6;font:700 19px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif}#hbqr-tray .hbqr-head>div{min-width:0}#hbqr-tray .hbqr-head small{display:block;margin-top:4px;color:#cbbf9f;font:400 12px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif}#hbqr-tray .hbqr-close{flex:0 0 44px;min-width:44px;min-height:44px;border:1px solid rgba(174,187,139,.45);border-radius:10px;background:transparent;color:#f4e9d6;font-size:24px}#hbqr-tray iframe{flex:1;width:100%;border:0;background:#150d07}'
 +'#hbqr-tray{position:fixed;inset:0;z-index:140;display:none;background:rgba(10,6,3,.58);overscroll-behavior:contain}#hbqr-tray.open{display:flex;justify-content:flex-end}body.hbqr-lock{overflow:hidden;overscroll-behavior:none}#hbqr-tray .hbqr-panel{width:min(100%,520px);height:100%;padding-bottom:env(safe-area-inset-bottom,0px);background:#292119;border-left:1px solid rgba(174,187,139,.5);box-shadow:-12px 0 40px #0009;display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain}#hbqr-tray .qrn-body{padding:14px;color:#f4e9d6;font:14px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif}.qrn-top{display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid #6d7650}.qrn-top b{display:block;font-size:20px}.qrn-top small{display:block;color:#cbbf9f;margin-top:4px}.qrn-top button,.qrn-players button,.qrn-hole button,.qrn-add,.qrn-finish{min-height:38px;border:1px solid #78835b;border-radius:9px;background:#292119;color:#f4e9d6;padding:6px 10px}.qrn-players{display:flex;align-items:end;gap:6px;padding:12px 0;border-bottom:1px solid #514b3d}.qrn-players label{flex:1;color:#cbbf9f}.qrn-players input,.qrn-hole select,.qrn-scores input{display:block;width:100%;box-sizing:border-box;min-height:38px;margin-top:4px;border:1px solid #78835b;border-radius:8px;background:#1c1710;color:#f4e9d6;padding:4px 7px;font:inherit}.qrn-players span{display:block;color:#cbbf9f;padding:8px 0}.qrn-hole{position:relative;margin:10px 0;padding:12px 10px 10px 40px;border:1px solid #697451;border-radius:11px;background:#33291f}.qrn-dots{position:absolute!important;left:5px;top:12px;border:0!important;background:transparent!important;font-size:22px!important;padding:0!important}.qrn-pair{display:grid;grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr) auto;gap:5px;align-items:end;margin-top:8px}.qrn-pair label{color:#cbbf9f;min-width:0}.qrn-pair span{padding-bottom:10px;text-align:center}.qrn-pair button{font-size:12px;padding:4px;white-space:nowrap}.qrn-meta{margin-top:8px;color:#ddc98b}.qrn-par{display:flex;gap:5px;flex-wrap:wrap;margin-top:9px}.qrn-par button[aria-pressed=true]{background:#58633e;border-color:#c2d08b}.qrn-par button:last-child{margin-left:auto;color:#f0ad73;border-color:#c77c45}.qrn-add{width:100%;margin:4px 0 12px;background:#4d5936}.qrn-finish{width:100%;margin:0 0 12px;background:#58633e;border-color:#c2d08b;font-weight:700}.qrn-scores{overflow:auto}.qrn-scores table{width:100%;border-collapse:separate;border-spacing:4px}.qrn-scores th{text-align:left;color:#cbbf9f}.qrn-scores input{width:52px}@media(max-width:380px){.qrn-pair{grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr) auto;gap:3px}.qrn-pair span{font-size:11px}.qrn-pair button{padding:3px 5px;font-size:11px}.qrn-scores input{width:44px}}'
 +'html:root:root:root:root:root:root body #hblmap .hmp:not(.full) .hmp-map{flex:none!important;height:clamp(260px,42vh,420px)!important;min-height:260px!important}'
 +'@media(min-width:860px){html:root:root:root:root:root:root body #hblmap .hmp:not(.full) .hmp-map{height:clamp(320px,60vh,640px)!important}body.hbl-on #hbl{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);grid-gap:12px;align-items:start}}';
/* One inline Quick Round start form shared by the home Live tab and /round/. */
function qrStartMount(host,opts){opts=opts||{};var el=document.createElement('section'),styleId='hbqr-start-style';el.className='hbqr-start';
 if(!document.getElementById(styleId)){var st=document.createElement('style');st.id=styleId;st.textContent='.hbqr-start{margin:8px}.hbqr-start button{display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid rgba(140,149,106,.4);border-radius:12px;background:#292119;color:#cbbf9f;font:700 16px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;cursor:pointer}.hbqr-start .qr-toggle{width:100%}.hbqr-start .qr-fields{display:flex;gap:6px;margin-top:6px}.hbqr-start input{flex:1;min-width:0;min-height:44px;padding:0 10px;border:1px solid rgba(140,149,106,.4);border-radius:10px;background:#1c1710;color:#f4e9d6;font:400 16px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif}.hbqr-start .qr-go{padding:0 14px;border-color:#aebb8b;background:#484c34;color:#f4e9d6}.hbqr-start .qr-go:disabled{opacity:.55}.hbqr-start .qr-error{margin:5px 2px;color:#efb3a7;font:14px/1.2 Cabin,"Avenir Next",Avenir,Arial,sans-serif}@supports not (inset:0){.hbqr-start .qr-fields>*+*{margin-left:6px}}';document.head.appendChild(st)}
 el.innerHTML='<button class="qr-toggle" type="button" aria-haspopup="dialog">Open Quick Round</button>';
 var toggle=el.querySelector('.qr-toggle');
 toggle.onclick=function(){qrTrayOpen();if(opts.onCreated)opts.onCreated()};
 host.appendChild(el);return{element:el,show:function(){el.hidden=false},hide:function(){el.hidden=true}}}
window.HBQuickRoundStart={mount:qrStartMount};
function qrNative(t){if(t.__qr)return t.__qr;var SBU='https://hbnightflyers.com/_sb',SBK='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC',key='hbnf_quickround_native_v1',st={players:[],holes:[],scores:{},status:'live',mode:'build'},refs=[];
 try{var old=JSON.parse(localStorage.getItem(key)||'null');if(old&&old.status==='live')st=Object.assign(st,old)}catch(e){}
 function save(){try{localStorage.setItem(key,JSON.stringify(st))}catch(e){};clearTimeout(save.t);save.t=setTimeout(push,600)}
 function push(){fetch(SBU+'/rest/v1/rpc/hbnf_quick_round_upsert',{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify({p_id:st.id||null,p_players:st.players,p_holes:st.holes,p_scores:st.scores,p_status:st.status||'live'})}).then(function(r){return r.json().catch(function(){return null})}).then(function(id){if(id)st.id=id}).catch(function(){})}
 function mergeStudioRefs(d){var np=d&&d.mg&&d.mg.np||{},aliasMap=d&&d.mg&&d.mg.m||{},seen={};refs.forEach(function(r){seen[r.id]=1});Object.keys(np).forEach(function(pair){var ids=pair.split('|'),a=np[pair]||[];ids.forEach(function(id,j){if(!id||!a[j])return;var cid=aliasMap[id]||id;if(seen[cid])return;var k=cid.indexOf('pad:')===0?'tee':cid.indexOf('bsk:')===0?'basket':null;if(!k)return;var raw=cid.replace(/^(pad|bsk):/,'').replace(/-/g,' '),name=raw.replace(/\b\w/g,function(c){return c.toUpperCase()});refs.push({id:cid,hole_n:null,kind:k,label:name,lat:a[j][0],lon:a[j][1],active:true,custom:true});seen[cid]=1})})}
 function load(){fetch(SBU+'/rest/v1/hbnf_course_reference_points?select=id,hole_n,kind,label,lat,lon,active&order=hole_n.asc,active.desc',{headers:{apikey:SBK,Authorization:'Bearer '+SBK}}).then(function(r){return r.json()}).then(function(x){refs=Array.isArray(x)?x:[];return fetch('https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/hbnf_studio_state?select=data&id=eq.layout-builder',{headers:{apikey:SBK,Authorization:'Bearer '+SBK}})}).then(function(r){return r.json()}).then(function(x){if(Array.isArray(x)&&x[0])mergeStudioRefs(x[0].data);st.holes.forEach(function(h,i){var n=i+1,a=normal(n,'tee'),b=normal(n,'basket');if(h&&!h.tee&&a)h.tee=a.id;if(h&&!h.bsk&&b)h.bsk=b.id});save();draw()}).catch(function(){draw()})}
 function normal(n,k){return refs.filter(function(r){return r.kind===k&&r.active&&+r.hole_n===+n})[0]}
 function label(r,k){if(!r)return k==='tee'?'Pick tee':'Pick basket';if(r.custom)return r.label||'Custom '+k;if(k==='tee')return (r.label||'Main')+' '+(r.hole_n||'?');var n='Basket '+(r.hole_n||'?'),custom=String(r.label||'').trim();return custom&&!/^[A-Z]$/.test(custom)?n+' · '+custom:n}
 function escq(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function opts(k,sel,hn){return refs.filter(function(r){return r.kind===k&&(k==='tee'||r.active)}).map(function(r){return '<option value="'+escq(r.id)+'" '+(sel===r.id?'selected':'')+'>'+escq(label(r,k))+'</option>'}).join('')}
 function draw(){if(st.mode==='score'&&(!st.holes.length||!st.players.length))st.mode='build';var body=t.querySelector('.qrn-body');body.className='qrn-body '+(st.mode==='score'?'mode-score':'mode-build');var h='<div class="qrn-top"><div><b id="hbqr-title">Quick Round</b><small>Build holes and enter scores here.</small></div><button type="button" data-qrn-close>Close</button></div><div class="qrn-mode" role="group" aria-label="Quick Round mode"><button type="button" data-qrn-mode="build" aria-pressed="'+(st.mode!=='score')+'">Build holes</button><button type="button" data-qrn-mode="score" aria-pressed="'+(st.mode==='score')+'" '+(st.holes.length&&st.players.length?'':'disabled')+'>Enter scores</button></div><div class="qrn-map-wrap"><div class="qrn-map" data-qrn-map aria-label="Quick Round course map"></div><small>Course map · select holes below</small></div><div class="qrn-players"><label>Players<input data-qrn-player placeholder="Add player" value=""></label><button type="button" data-qrn-addp>Add</button>'+(st.players.length?'<span>'+st.players.map(escq).join(' · ')+'</span>':'')+'</div><div class="qrn-holes">';
 st.holes.forEach(function(x,i){var hn=x.hole_n||i+1,tn=x.tee?refs.filter(function(r){return r.id===x.tee})[0]:null,bn=x.bsk?refs.filter(function(r){return r.id===x.bsk})[0]:null;h+='<article class="qrn-hole" draggable="true" data-qrn-hole="'+i+'"><button class="qrn-dots" aria-label="Drag to reorder" data-qrn-drag>⠿</button><b>Hole '+(i+1)+'</b><div class="qrn-pair"><label>Tee<select data-qrn-tee="'+i+'"><option value="">Pick tee</option>'+opts('tee',x.tee,hn)+'</select></label><button type="button" data-qrn-clear="'+i+'|tee">Clear</button><span>to</span><label>Basket<select data-qrn-bsk="'+i+'"><option value="">Pick basket</option>'+opts('basket',x.bsk,hn)+'</select></label><button type="button" data-qrn-clear="'+i+'|bsk">Clear</button></div><div class="qrn-meta">'+(tn?escq(label(tn,'tee')):'Pick tee')+' to '+(bn?escq(label(bn,'basket')):'Pick basket')+' · Par '+x.par+'</div><div class="qrn-par">'+[3,4,5].map(function(p){return '<button type="button" data-qrn-par="'+i+'|'+p+'" '+(x.par===p?'aria-pressed="true"':'')+'>Par '+p+'</button>'}).join('')+'<button type="button" data-qrn-remove="'+i+'">Remove</button></div></article>'});
 h+='</div><button class="qrn-add" type="button" data-qrn-add>+ Add hole</button>';if(st.holes.length&&st.players.length){h+='<button class="qrn-finish" type="button" data-qrn-finish>Finish round</button><section class="qrn-scores"><b>Scores</b><table><thead><tr><th scope="col">Hole</th>'+st.players.map(function(p){return '<th scope="col">'+escq(p)+'</th>'}).join('')+'</tr></thead><tbody>'+st.holes.map(function(x,i){return '<tr><th scope="row">'+(i+1)+'</th>'+st.players.map(function(p){var v=st.scores[i]&&st.scores[i][p]||'';return '<td><input aria-label="'+escq(p)+' score for hole '+(i+1)+'" inputmode="numeric" type="number" min="1" max="20" data-qrn-score="'+i+'|'+escq(p)+'" value="'+escq(v)+'"></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></section>'}t.querySelector('.qrn-body').innerHTML=h;qrMapDraw()}
 function add(){var used={};st.holes.forEach(function(h){if(h&&h.hole_n)used[+h.hole_n]=true});var n=1;while(used[n]&&n<100)n++;st.holes.push({hole_n:n,tee:null,bsk:null,par:3,feet:null});var i=st.holes.length-1;if(n){var a=normal(n,'tee'),b=normal(n,'basket');if(a)st.holes[i].tee=a.id;if(b)st.holes[i].bsk=b.id}save();draw()}
 function removeAt(i){st.holes.splice(i,1);var next={};Object.keys(st.scores).forEach(function(k){var n=+k;if(n<i)next[n]=st.scores[k];else if(n>i)next[n-1]=st.scores[k]});st.scores=next}
 function move(from,to){if(from===to)return;var rows=st.holes.map(function(_,i){return st.scores[i]||{}}),q=st.holes.splice(from,1)[0];st.holes.splice(to,0,q);rows.splice(to,0,rows.splice(from,1)[0]);var next={};rows.forEach(function(row,i){if(Object.keys(row).length)next[i]=row});st.scores=next}
 function qrMapDraw(){var el=p&&p.querySelector('[data-qrn-map]');if(!el||!refs.length||!window.HoleMap||!window.L)return;if(!qmap){qmap=HoleMap.base(el,{attributionControl:false,zoomControl:false});qg=L.layerGroup().addTo(qmap)}qg.clearLayers();var bounds=[];refs.filter(function(r){return r.active}).forEach(function(r){var c=r.kind==='tee'?'#8fcf8f':'#d9b48a';L.circleMarker([r.lat,r.lon],{radius:6,color:'#1d1812',weight:2,fillColor:c,fillOpacity:1}).bindTooltip((r.kind==='tee'?(r.label||'Main'):'Basket '+r.hole_n),{direction:'top'}).addTo(qg);bounds.push([r.lat,r.lon])});if(bounds.length)qmap.fitBounds(bounds,{padding:[12,12]});setTimeout(function(){qmap.invalidateSize()},0)}
 function wire(){t.addEventListener('click',function(e){var x=e.target;if(x.matches('[data-qrn-close]'))qrTrayClose();if(x.matches('[data-qrn-mode]')){st.mode=x.dataset.qrnMode;save();draw()}if(x.matches('[data-qrn-add]'))add();if(x.matches('[data-qrn-addp]')){var i=t.querySelector('[data-qrn-player]');if(i&&i.value.trim()&&st.players.indexOf(i.value.trim())<0)st.players.push(i.value.trim());save();draw()}if(x.matches('[data-qrn-clear]')){var p=x.dataset.qrnClear.split('|');st.holes[+p[0]][p[1]]=null;save();draw()}if(x.matches('[data-qrn-remove]')){removeAt(+x.dataset.qrnRemove);save();draw()}if(x.matches('[data-qrn-par]')){var p=x.dataset.qrnPar.split('|');st.holes[+p[0]].par=+p[1];save();draw()}});t.addEventListener('change',function(e){var x=e.target,layoutChanged=false;if(x.matches('[data-qrn-tee]')){st.holes[+x.dataset.qrnTee].tee=x.value||null;layoutChanged=true}if(x.matches('[data-qrn-bsk]')){st.holes[+x.dataset.qrnBsk].bsk=x.value||null;layoutChanged=true}if(x.matches('[data-qrn-score]')){var p=x.dataset.qrnScore.split('|');(st.scores[p[0]]||(st.scores[p[0]]={}))[p.slice(1).join('|')]=x.value}save();if(layoutChanged)draw()});t.addEventListener('keydown',function(e){if(e.key!=='Enter'||!e.target.matches('[data-qrn-score]'))return;e.preventDefault();var fields=Array.from(t.querySelectorAll('[data-qrn-score]')),i=fields.indexOf(e.target);if(i>=0&&fields[i+1])fields[i+1].focus()});t.addEventListener('dragstart',function(e){var x=e.target.closest('[data-qrn-hole]');if(x)e.dataTransfer.setData('text/plain',x.dataset.qrnHole)});t.addEventListener('dragover',function(e){if(e.target.closest('[data-qrn-hole]'))e.preventDefault()});t.addEventListener('drop',function(e){var x=e.target.closest('[data-qrn-hole]');if(!x)return;e.preventDefault();move(+e.dataTransfer.getData('text/plain'),+x.dataset.qrnHole);save();draw()})}
 var qmap=null,qg=null,p=document.createElement('section');p.className='hbqr-panel';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-labelledby','hbqr-title');p.innerHTML='<div class="qrn-body"></div>';t.querySelector('.hbqr-panel').replaceWith(p);t.__qr=p;wire();
 t.addEventListener('click',function(e){if(!e.target.matches('[data-qrn-finish]'))return;st.status='finished';save();push();qrTrayClose();window.dispatchEvent(new CustomEvent('hbqr:finished',{detail:st}))});
 var touchFrom=null;t.addEventListener('pointerdown',function(e){var h=e.target.closest('[data-qrn-hole]');if(!h||!e.target.closest('[data-qrn-drag]'))return;touchFrom=+h.dataset.qrnHole;e.preventDefault()});t.addEventListener('pointerup',function(e){if(touchFrom===null)return;var h=e.target.closest('[data-qrn-hole]');if(h){move(touchFrom,+h.dataset.qrnHole);save();draw()}touchFrom=null});draw();load();setTimeout(function(){if(!p.querySelector('.qrn-top'))draw()},1500);return p}
function qrModeWire(t){var st=document.createElement('style');st.textContent='.qrn-mode{display:flex;gap:6px;margin:10px 0}.qrn-mode button{flex:1;min-height:40px;border:1px solid #78835b;border-radius:9px;background:#292119;color:#f4e9d6}.qrn-mode button[aria-pressed=true]{background:#58633e;border-color:#c2d08b}.qrn-map-wrap{margin:8px 0 12px}.qrn-map{height:190px;border:1px solid #78835b;border-radius:10px;overflow:hidden;background:#1d1812}.qrn-map-wrap small{display:block;color:#cbbf9f;margin-top:4px}.qrn-pair{grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr) auto}.qrn-pair label{min-width:0}.qrn-pair select{min-width:0;max-width:100%;text-overflow:ellipsis}.qrn-pair button{white-space:nowrap}.qrn-body.mode-score .qrn-hole,.qrn-body.mode-score .qrn-add{display:none}.qrn-body.mode-score .qrn-scores{display:block}.qrn-body.mode-build .qrn-scores{display:none}@media(max-width:380px){.qrn-pair{grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr) auto!important;gap:3px}.qrn-pair span{font-size:11px}.qrn-pair button{padding:3px 5px;font-size:11px}}';document.head.appendChild(st)}
function qrTray(){var t=document.getElementById('hbqr-tray');if(t)return t;t=document.createElement('div');t.id='hbqr-tray';t.innerHTML='<section class="hbqr-panel" role="dialog" aria-modal="true" aria-labelledby="hbqr-title"><div class="qrn-body"></div></section>';document.body.appendChild(t);qrNative(t);qrModeWire(t);t.addEventListener('click',function(e){if(e.target===t)qrTrayClose()});t.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();qrTrayClose();return}if(e.key!=='Tab')return;var f=Array.from(t.querySelectorAll('button,select,input,[tabindex]:not([tabindex="-1"])')).filter(function(x){return !x.disabled&&x.offsetParent!==null});if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});return t}
function qrTrayClose(){var t=document.getElementById('hbqr-tray');if(!t)return;t.classList.remove('open');document.body.classList.remove('hbqr-lock');[].forEach.call(document.querySelectorAll('.hbct,#hbqr-side'),function(x){x.style.visibility='';x.style.pointerEvents=''}) ;var b=t.__qrLastFocus;if(b&&b.focus)b.focus()}
function qrTrayOpen(){var menu=document.querySelector('.hbmp');if(menu){var opener=document.querySelector('[aria-controls="hb-site-menu"]');if(opener)opener.setAttribute('aria-expanded','false');menu.remove()}var t=qrTray();t.__qrLastFocus=document.activeElement;[].forEach.call(document.querySelectorAll('.hbct,#hbqr-side'),function(x){x.style.visibility='hidden';x.style.pointerEvents='none'});t.classList.add('open');document.body.classList.add('hbqr-lock');setTimeout(function(){var f=t.querySelector('[data-qrn-player], [data-qrn-score], [data-qrn-add], button,select,input');if(f)f.focus()},0)}
function liveTab(){var info=null,tab='live',key='',busy=false,at=0,lastMap='',tabs,box,mapbox,card,mirrored=false,startEl=null,startWidget=null;
 var st=document.createElement('style');st.textContent=LCSS+'#hbqr-side{position:fixed;right:0;top:calc(50% - 120px);z-index:139;transform:translateY(-50%);writing-mode:vertical-rl;border:1px solid rgba(174,187,139,.55);border-right:0;border-radius:14px 0 0 14px;background:#292119;color:#f4e9d6;padding:14px 9px;font:700 15px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;box-shadow:-5px 0 18px #0005;cursor:pointer}@media(max-height:600px){#hbqr-side{top:16%}}';document.head.appendChild(st);var side=document.createElement('button');side.id='hbqr-side';side.type='button';side.textContent='Quick Round';side.setAttribute('aria-label','Open Quick Round');side.onclick=qrTrayOpen;document.body.appendChild(side);
 function today(){try{return new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'})}catch(e){return''}}
 function rpc(fn,cb){var x=new XMLHttpRequest();x.open('POST',SBU+'/rest/v1/rpc/'+fn);x.timeout=10000;x.setRequestHeader('apikey',SBK);x.setRequestHeader('Authorization','Bearer '+SBK);x.setRequestHeader('Content-Type','application/json');
  x.onloadend=function(){var j=null;try{if(x.status===200)j=JSON.parse(x.responseText)}catch(e){}cb(j)};x.send('{}')}
function startBar(){var m=document.querySelector('main.wrap'),sta=document.getElementById('status');if(!m||!sta||!window.HBQuickRoundStart)return;if(!startEl){startEl=document.createElement('div');startEl.id='hblstart';sta.parentNode.insertBefore(startEl,sta.nextSibling)}if(!startWidget)startWidget=window.HBQuickRoundStart.mount(startEl,{onCreated:function(){at=0;poll()}});startWidget.show()}
 function startBarOff(){if(startWidget)startWidget.hide()}
 function board(ev,cb){if(/^scorecard_/.test(ev)||/^quick:/.test(ev))return cb(null);var x=new XMLHttpRequest();x.open('GET','https://hbnf-udisc-layout.azworker.workers.dev/?board=1&event='+encodeURIComponent(ev));x.timeout=12000;
  x.onloadend=function(){var j=null;try{j=JSON.parse(x.responseText)}catch(e){}cb(j&&j.rows&&j.rows.length?j.rows:null)};x.send()}
 function parse(f){var o={hole:0,rows:[]};((f&&f.entries)||[]).forEach(function(e){var h=/^HOLE (\d+)$/.exec(e),r=/^(.*) (\+\d+|-\d+|0|E)$/.exec(e);if(h)o.hole=+h[1];else if(r)o.rows.push({name:r[1],sc:r[2]==='E'?0:+r[2]})});
  o.rows.sort(function(a,b){return a.sc-b.sc});o.rows.forEach(function(p){var n=0,first=-1;o.rows.forEach(function(q,i){if(q.sc===p.sc){if(first<0)first=i;n++}});p.rk=first+1;p.tie=n>1});return o}
 /* what is live right now; null means nothing, undefined means the request failed (keep what is shown) */
 function nextHole(s){var me='';try{me=String(localStorage.getItem('hbme_name')||'').toLowerCase()}catch(e){}var p=s.players||[],q=p.filter(function(x){return(x.names||[]).some(function(n){return String(n).toLowerCase()===me})&&x.next})[0]||p.filter(function(x){return x.next})[0];return q?{cur:Math.min(17,q.next-1),fin:q.completed>=18}:{cur:Math.min(17,s.min_holes|0),fin:(s.min_holes|0)>=18}}
 function fetchLive(done){rpc('hbnf_oneoff_status',function(s){if(!s)return done();rpc('hbnf_matrix_feed_v2',function(f){if(!f)return done();
   var one=!!(s.active&&s.event_id),glow=!one&&f.active&&f.label==='GLOW'&&!/^oneoff-/.test(f.revision||''),quick=!one&&!glow&&f.active&&/^quickround-/.test(f.revision||''),
    ev=one?s.event_id:glow?window.HBMapEV&&window.HBMapEV[today()]:quick?'quick:live:'+(f.holes||0):'';
   if(!ev)return done(null);
   var p=parse(one&&!/^oneoff-/.test(f.revision||'')?null:f);
   board(ev,function(rows){var list=rows||p.rows.map(function(r){r.thru=one?s.min_holes|0:0;return r});
    var nh=one?nextHole(s):null,cur=one?nh.cur:p.hole?p.hole-1:-1,fin=one?nh.fin:!p.hole;
    var o={key:ev+(one?':'+s.id:''),ev:ev,quick:quick,glow:/glow/i.test(ev),cur:fin?-1:cur,fin:fin,rows:list,fetched:one?s.last_fetch_at:null,err:one&&s.last_error,
     cards:rows&&/glow/i.test(ev)?rows.map(function(r){return r.thru==='F'?18:+r.thru||0}):null,tags:info&&info.key===ev+':'+s.id?info.tags:''};
    if(one&&s.tag_round)return rpc('hbnf_oneoff_tag_projection',function(t){if(t&&t.length)o.tags='Tags: '+t.map(function(x){return x.name+' '+x.from+' to '+x.to}).join(', ');done(o)});
    done(o)})})})}
 /* the map gets the same rules as on the home page */
 function mirror(){if(mirrored)return;var add=[];function walk(rules,media){[].forEach.call(rules,function(r){if(r.cssRules&&r.media)return walk(r.cssRules,r.media.mediaText);
   if(r.selectorText&&r.selectorText.indexOf('#main')>=0&&r.selectorText.indexOf('.hmp')>=0){var sel=r.selectorText.split(',').filter(function(q){return q.indexOf('#main')>=0&&q.indexOf('.hmp')>=0}).join(',').replace(/#main(\.[\w-]+)*/g,'#hblmap');var t=sel+'{'+r.style.cssText+'}';add.push(media?'@media '+media+'{'+t+'}':t)}})}
  [].forEach.call(document.styleSheets,function(h){try{walk(h.cssRules)}catch(e){}});if(!add.length)return;mirrored=true;var m=document.createElement('style');m.textContent=add.join('\n');document.head.appendChild(m)}
 function build(){var m=document.querySelector('main.wrap'),sta=document.getElementById('status');if(!m||!sta)return false;if(tabs&&tabs.isConnected)return true;
  tabs=document.createElement('div');tabs.id='hbltabs';tabs.setAttribute('role','tablist');
  [['live','<i></i>Live'],['home','Home']].forEach(function(t){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('data-t',t[0]);b.innerHTML=t[1];b.onclick=function(){tab=t[0];draw();window.dispatchEvent(new Event('resize'))};tabs.appendChild(b)});
  box=document.createElement('div');box.id='hbl';mapbox=document.createElement('div');mapbox.id='hblmap';card=document.createElement('div');card.className='card';box.appendChild(mapbox);box.appendChild(card);
  sta.parentNode.insertBefore(tabs,sta.nextSibling);sta.parentNode.insertBefore(box,tabs.nextSibling);return true}
 /* The home page puts any removed .hmp back into #main; only the map in use may stay (a dead copy squeezes the real one), so drop its class before removing it. */
 function sweep(){var M=window.HoleMap;if(!M||!M.P)return;var a=document.querySelectorAll('.hmp');for(var i=a.length-1;i>=0;i--)if(a[i]!==M.P.w&&a[i].parentNode){a[i].className='hmp-dead';a[i].parentNode.removeChild(a[i])}}
 new MutationObserver(sweep).observe(document.body,{childList:true,subtree:true});
 function own(){var M=window.HoleMap;return !!(M&&M.P&&M.P.card===mapbox)}
 function mapOff(){lastMap='';if(!own())return;if(HoleMap.exp&&HoleMap.full)HoleMap.full(false);if(window.HBMapRelease)HBMapRelease()}
 function mapOn(){var M=window.HoleMap;if(!M||!M.attach||!window.HBMapRelease)return;mirror();
  if(!own()){if(document.querySelector('.hbp'))return;window.HBMapLock=1;if(M.P){try{M.P.w.remove()}catch(e){}M.P=null}M.ev='';M.L=null;M.sel=-1;M.exp=false;M.man=false;M.attach(mapbox,null);lastMap=''}
  window.HBMapLock=1;var k=[info.ev,info.cur,info.fin,info.cards].join('|');if(k===lastMap)return;lastMap=k;M.sync({active:true,done:info.fin,event:info.ev,glow:info.glow,cur:info.cur,live:!!info.cards,cards:info.cards})}
 function ago(t){var s=Math.max(0,Math.round((Date.now()-Date.parse(t))/1000));return s<90?'':Math.round(s/60)+' min ago'}
 function list(){var head=info.err?'UDisc problem':info.fin?'Final':info.cur>=0?'Live, hole '+(info.cur+1):'Live';if(info.fetched&&ago(info.fetched))head+=', '+ago(info.fetched);
  var h='<div class="hblv">'+HBBoard.head(head,'Par','')+(info.rows.length?info.rows.map(function(r){return HBBoard.row({style:'cursor:default',rank:r.rk||'',tie:r.tie,names:String(r.name).split(/\s*[&\/]\s*/),sub:r.thru==='F'||+r.thru>=18?'Final':'thru '+(r.thru||0),score:r.sc})}).join(''):HBBoard.row({style:'cursor:default',rank:'',names:['Waiting for scores'],text:''}))+'</div>'+(info.tags?'<p class="hbl-tags">'+esc(info.tags)+'</p>':'');
  if(info.quick)h+='<p class="hbl-actions"><button class="hbl-edit" type="button" data-hbqr-open>Open Quick Round</button></p>';
  if(card.__h===h)return;card.__h=h;card.innerHTML=h;if(info.rows.length)[].forEach.call(card.querySelectorAll('.nm b'),function(b){b.innerHTML=b.textContent.split(' & ').map(function(n){return'<span class="hbp-n" data-hbp-name="'+esc(n)+'">'+esc(n)+'</span>'}).join(' &amp; ')});var qb=card.querySelector('[data-hbqr-open]');if(qb)qb.onclick=qrTrayOpen}
 function draw(){var away=/^#(stats|tags|p\/)/.test(location.hash);
  if(!window.HBBoard){return}
  if(!info){if(tabs&&tabs.isConnected){mapOff();tabs.style.display='none';document.body.classList.remove('hbl-on')}return}
  if(!build())return;var show=!away&&tab==='live';tabs.style.display=away?'none':'';
  [].forEach.call(tabs.children,function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-t')===tab))});
  if(document.body.classList.contains('hbl-on')!==show)document.body.classList.toggle('hbl-on',show);
  if(show){list();mapOn()}else mapOff()}
 function poll(){draw();if(busy||document.hidden||Date.now()-at<(info?10000:30000))return;busy=true;at=Date.now();
  fetchLive(function(o){busy=false;if(o===undefined)return;if(o&&o.key!==key){key=o.key;tab='live'}info=o;draw()})}
 window.addEventListener('hashchange',draw);window.addEventListener('hbqr:finished',function(){at=0;poll()});document.addEventListener('visibilitychange',function(){if(!document.hidden){at=0;poll()}});poll();setInterval(poll,2000)}
function start(){home();cartTab();refresh();tab();window.addEventListener('hashchange',tab);rpc('arcade_live_names',{}).then(function(a){live=a||[];liveNudge()}).catch(function(){});
 new MutationObserver(function(){nudge()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 sitesButton();var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;mark();sitesButton()},600)}).observe(document.body,{childList:true,subtree:true})}
window.HBMe={sites:sites,device:device,refresh:function(){load()},profile:state,ready:function(f){if(resolved)f(state());else readyQ.push(f)},on:function(f){subs.push(f)},set:set,guest:setGuest,pick:pick,names:names,nudge:nudge};
window.addEventListener('storage',function(e){if(e.key==='hbme_name'||e.key==='hbme_guest'){NAME=ls('hbme_name');guest=!NAME&&!!ls('hbme_guest');load();emit()}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
