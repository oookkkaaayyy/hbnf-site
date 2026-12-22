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
/* Tonight's round date, exactly as every live-feed caller on this site already computes it
   (liveTab()'s own today(), hbnf_glow_live_slots_v1's own server-side default): a Glow round
   is keyed by the PT calendar date, so a save after midnight still lands on tonight's round. */
function todayPT(){try{return new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'})}catch(e){return''}}
/* A fresh id per tag write, so a doubled tap or a retried request is a no-op server-side
   (hbnf_verify_round_tag_v1 / hbnf_mark_round_untagged_v1 are both idempotent on this id)
   instead of a second, confusing write. Not a device id -- a new one every save. */
function editId(){if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();
 return'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})}
var DEV=null,waiting=[];
/* Device memory also lives in a site-wide cookie (hbnightflyers.com subdomains), so it survives per-site storage loss. */
function devCookie(){var m=/(?:^|;\s*)hbnfd=([^;]+)/.exec(document.cookie||'');return m?decodeURIComponent(m[1]):null}
function setDevCookie(d){if(!web||!d)return;try{document.cookie='hbnfd='+encodeURIComponent(d)+'; Domain=hbnightflyers.com; Path=/; Max-Age=31536000; Secure; SameSite=Lax'}catch(e){}}
function IDU(){return /(^|\.)(localrootsdg|dyedandunattached)\.com$/.test(location.hostname)?'/arcade/id':web&&location.hostname!=='hbnightflyers.com'&&!/^arcade\./.test(location.hostname)?'https://hbnightflyers.com/arcade/id':'/arcade/id'}function IDL(){return 'https://hbnightflyers.com/arcade/id'}
function device(cb){if(DEV)return cb(DEV);waiting.push(cb);if(waiting.length>1)return;
 /* An owner device (?me=owner, already used to exclude his own devices from analytics) always
    resolves to the same fixed device id, so his chosen name is the same server record on every
    device he has tagged as his own: pick a name once anywhere, it is remembered everywhere, with
    no extra account or per-device step. */
 if(ownGet()){DEV='hbnf-owner-device';ls('hbnfd',DEV);waiting.splice(0).forEach(function(f){f(DEV)});return}
 var local=ls('hbnfd')||devCookie();if(local&&local.length<8)local=null;
 function done(d){DEV=d||local||newDev();ls('hbnfd',DEV);setDevCookie(DEV);waiting.splice(0).forEach(function(f){f(DEV)})}
 if(!(web||G))return done();
 var t=setTimeout(function(){t=0;done()},2500);
 (function(b){var o={method:'POST',credentials:'include',headers:{'Content-Type':'text/plain'},body:b};return fetch(IDU(),o).then(function(r){if(!r.ok)throw 0;return r}).catch(function(){if(IDU()===IDL())throw 0;return fetch(IDL(),o)})})(local||newDev()).then(function(r){return r.json()}).then(function(j){if(t){clearTimeout(t);done(j&&j.d)}}).catch(function(){if(t){clearTimeout(t);done()}})}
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
(function(){var m=/[#&]hblink=([A-Za-z0-9_-]{20,512})/.exec(location.hash||'');if(!m)return;handoff=m[1];
 try{history.replaceState(history.state,'',location.pathname+location.search+location.hash.replace(/[#&]hblink=[A-Za-z0-9_-]+/,''))}catch(e){}})();
function state(){return{name:NAME,guest:guest,known:!!(NAME||guest)}}
function keep(){ls('hbme_name',NAME);ls('hbme_guest',guest?'1':null);if(NAME)ls('hbnfname',NAME);else ls('hbnfname',null)}
function emit(){var st=state();subs.forEach(function(f){f(st)});if(!NAME&&!guest){NAME=ls('hbme_name')||ls('hbnfname')||null}var mb=document.querySelector('.hbms-b');if(mb)siteButtonState(mb);nudge()}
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
 var token=handoff;handoff=null;
 var other=token?fetch('https://hbnightflyers.com/arcade/handoff?t='+encodeURIComponent(token),{method:'GET',credentials:'omit',cache:'no-store'}).then(function(r){if(!r.ok)throw Error('x');return r.json()}).then(function(j){return j&&j.d?rpc('arcade_profile',{p_device:j.d}):null}).catch(function(){return null}):Promise.resolve(null);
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
var PCSS='.hbmp{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:rgba(10,6,3,.82);display:flex;justify-content:center;align-items:flex-start;padding:12px;padding-top:calc(12px + env(safe-area-inset-top,0px));box-sizing:border-box;font:700 16px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif;text-align:left}.hbmp *{box-sizing:border-box;font-family:inherit}.hbmp-box{width:100%;max-width:440px;max-height:100%;display:flex;flex-direction:column;background:#22160d;color:#f6edde;border:1px solid #4a301f;border-radius:16px;padding:12px}.hbmp-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:18px}.hbmp input{width:100%;min-width:0;height:48px;flex:none;margin:0 0 8px;padding:0 12px;border-radius:10px;border:1px solid #6a4a30;background:#150d07;color:#f6edde;font-size:17px;font-weight:700;-webkit-appearance:none}.hbmp button{min-height:44px;min-width:44px;margin:0;padding:6px 8px;border-radius:10px;border:1px solid #4a301f;background:#2e1e12;color:#f6edde;font-size:15px;font-weight:700;cursor:pointer;overflow-wrap:anywhere;line-height:1.2;-webkit-appearance:none}.hbmp button.on{border-color:#8e9b6c;box-shadow:inset 0 0 0 2px #8e9b6c}.hbmp-list{flex:none;min-height:0;overflow:hidden;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(44px,auto);grid-gap:6px;align-content:start}.hbmp .hbmp-list button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}.hbmp button.hbmp-add{background:#8e9b6c;border-color:#8e9b6c;color:#150d07;grid-column:1/-1}.hbmp button.hbmp-g{margin-top:8px;flex:none}.hbmp button.hbmp-nt{margin-top:6px;flex:none;background:transparent;border-color:transparent;color:#b8a488;font-weight:600}.hbmp-err{color:#e0a080;font-size:14px}.hbme-nudge{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147482000;display:flex;white-space:nowrap;background:#22160d;border:1px solid #8e9b6c;border-radius:999px;box-shadow:0 4px 18px rgba(0,0,0,.45);font:700 15px/1.2 Cabin,"Avenir Next",Avenir,Arial,sans-serif}.hbme-nudge button{min-height:44px;min-width:44px;border:0;background:none;color:#f6edde;font:inherit;padding:0 16px;cursor:pointer}.hbme-nudge button+button{color:#b8a488;padding:0 12px;border-left:1px solid #4a301f}';
function skin(){return HB?'':(/\/dyed-and-unattached/.test(location.pathname)?' hbmp-lr hbmp-du':' hbmp-lr')}
function pstyle(){if(document.getElementById('hbmp-css'))return;var s=document.createElement('style');s.id='hbmp-css';s.textContent=PCSS+SCSS+GCSS+LCSS;document.head.appendChild(s)}
/* pick({keep:true}) returns the choice without changing the profile (one score on a guest device) */
function pick(opt){opt=opt||{};if(pop)pop.close();pstyle();
 var o=document.createElement('div');o.className='hbmp'+skin();o.setAttribute('role','dialog');o.setAttribute('aria-label','Player');
 o.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Player</span><button type="button" class="hbmp-x" aria-label="Close">×</button></div><input type="text" maxlength="16" placeholder="Name" aria-label="Name" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false"><div class="hbmp-err" role="alert"></div><div class="hbmp-list"></div><button type="button" class="hbmp-g">Guest</button><div class="hbmp-prof"><div class="hbmp-pl">My profile</div><div class="hbmp-pl">Name</div><input type="text" maxlength="40" class="hbmp-disp" placeholder="Display name" aria-label="Display name" autocomplete="off"><div class="hbmp-pl">Tag number</div><input type="number" min="1" max="999" inputmode="numeric" class="hbmp-tag" placeholder="Tag number" aria-label="Tag number"><div class="hbmp-pl">UDisc username</div><input type="text" maxlength="40" class="hbmp-udisc" placeholder="UDisc username" aria-label="UDisc username" autocomplete="off" autocapitalize="none" spellcheck="false"><button type="button" class="hbmp-save">Save profile</button><div class="hbmp-perr" role="status"></div></div></div>';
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
 var pd=o.querySelector('.hbmp-disp'),pt=o.querySelector('.hbmp-tag'),pu=o.querySelector('.hbmp-udisc'),ps=o.querySelector('.hbmp-save'),pe=o.querySelector('.hbmp-perr');
 pd.value=(NAME||'');if(opt.profile){o.querySelector('.hbmp-box').classList.add('hbmp-pf');var tt=o.querySelector('.hbmp-top>span');if(tt)tt.textContent='Profile';device(function(d){rpc('arcade_profile',{p_device:d}).then(function(r){var q=r&&r.player;if(q){if(!pu.value)pu.value=q.udisc_name||'';if(!pt.value)pt.value=q.tag_number||(card&&card.tag)||''}else if(card&&card.tag&&!pt.value)pt.value=card.tag;if(!pt.value&&NAME)rpc('arcade_card',{p_name:NAME}).then(function(j){if(j&&j.tag&&!pt.value)pt.value=j.tag},function(){})}).catch(function(){if(card&&card.tag&&!pt.value)pt.value=card.tag})})}
 ps.onclick=function(){pe.textContent='Saving...';device(function(d){rpc('arcade_update_profile',{p_device:d,p_display:pd.value,p_udisc:pu.value,p_tag:Number(pt.value)||null}).then(function(r){if(r&&r.ok){pe.textContent='Saved';pu.value=r.udisc_name||'';pt.value=r.tag_number||'';pd.value=r.display_name||pd.value}else{pe.textContent='Could not save: '+((r&&r.error)||'try again')}}).catch(function(){pe.textContent='Could not save: check connection'})})};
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
function profile(){if(pop)pop.close();pick({profile:!!NAME});return;if(!NAME&&!guest){pick();return}pstyle();
 var o=document.createElement('div');o.className='hbmp hbpr'+skin();o.setAttribute('role','dialog');o.setAttribute('aria-label','Player profile');
 var who=NAME||'Guest',m=[];if(NAME&&card){if(card.tag!=null)m.push('Tag #'+(+card.tag));if(card.rank)m.push('Rank '+(+card.rank));if(card.best!=null)m.push('Best '+sign(+card.best))}
 o.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Player profile</span><button type="button" class="hbmp-x" aria-label="Close">×</button></div><div class="hbpr-card"><b>'+esc(who)+'</b>'+(m.length?'<div class="hbpr-meta">'+m.map(function(x){return'<span>'+esc(x)+'</span>'}).join('')+'</div>':'')+'</div><button type="button" class="hbmp-g" data-change="1">Change player</button>'+(guest?'':'<button type="button" class="hbmp-nt" data-guest="1">Use Guest</button>')+'</div>';
 document.body.appendChild(o);function close(){if(o.parentNode)o.parentNode.removeChild(o);pop=null;nudge()}pop={close:close};
 o.querySelector('.hbmp-x').onclick=close;o.querySelector('[data-change]').onclick=function(){close();pick()};var g=o.querySelector('[data-guest]');if(g)g.onclick=function(){setGuest(function(){close()})};
 o.onclick=function(e){e.stopPropagation()};['keydown','keyup','touchstart','mousedown'].forEach(function(t){o.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
}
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
/* Carry the profile between unrelated family domains with an opaque, short-lived handoff.
   The permanent device id stays in local storage/cookies and is never placed in a URL. */
function carry(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a||!DEV||!(NAME||guest)||e.defaultPrevented||(e.button&&e.button!==0)||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var u;try{u=new URL(a.href,location.href)}catch(_){return}
 var fam=function(h){return /(^|\.)hbnightflyers\.com$/.test(h)?'hb':/(^|\.)(localrootsdg|dyedandunattached)\.com$/.test(h)?'lr':h==='192.168.77.1'?'cart':''};
 var to=fam(u.hostname);if(!to||to===fam(location.hostname)||u.hash||u.protocol!=='https:')return;
 e.preventDefault();var go=function(x){location.href=x};
 fetch('https://hbnightflyers.com/arcade/handoff',{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({origin:u.origin,device:DEV})}).then(function(r){if(!r.ok)throw Error('x');return r.json()}).then(function(j){go(j&&j.t?u.href+'#hblink='+encodeURIComponent(j.t):u.href)}).catch(function(){go(u.href)})}
window.addEventListener('click',carry,true);
/* live round: tapping your own name among the active players sets it. One yes/no, asked once per name. */
function ask(n){var no=jget('hbme_no')||[];if(no.indexOf(norm(n))>=0||document.querySelector('.hbme-ask'))return;style();
 var b=document.createElement('div');b.className='hbme hbme-ask';b.innerHTML='<b>Playing as '+esc(n)+'?</b><button type="button">Yes</button><button type="button">No</button>';document.body.appendChild(b);
 var k=b.querySelectorAll('button');function off(){if(b.parentNode)b.parentNode.removeChild(b)}
 k[0].onclick=function(e){e.stopPropagation();off();set(n);tagIfKnown(n)};k[1].onclick=function(e){e.stopPropagation();off();no.push(norm(n));ls('hbme_no',JSON.stringify(no.slice(-30)))};setTimeout(off,15000)}
/* a player on tonight's live scorecard who has no verified tag yet: after they pick their name, ask for
   their tag number once, right here. Calls the tag-confirm RPCs directly (hbnf_round_tag_status_v1 to
   read, hbnf_verify_round_tag_v1 / hbnf_mark_round_untagged_v1 to write) -- these are the same tables
   the organizer tool uses, so a number saved here is the same confirmed record either side sees. */
function tagIfKnown(n){if(document.querySelector('[data-hb-round-tag]'))return;style();pstyle();
 var d=todayPT();if(!d)return;
 var b=document.createElement('div');b.className='hbmp';b.setAttribute('role','dialog');b.setAttribute('aria-label','Tag number');b.setAttribute('data-hb-round-tag','1');
 b.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Your tag #, '+esc(n)+'</span><button type="button" class="hbmp-x" aria-label="Skip">×</button></div><input type="number" inputmode="numeric" min="1" step="1" placeholder="Tag number" aria-label="Tag number"><div class="hbmp-err" role="alert"></div><button type="button" class="hbmp-g" data-save="1">Save</button><button type="button" class="hbmp-nt" data-notag="1">I don\u2019t have my tag tonight</button></div>';
 document.body.appendChild(b);var i=b.querySelector('input'),err=b.querySelector('.hbmp-err'),busy=false;
 function close(){if(b.parentNode)b.parentNode.removeChild(b)}
 /* prefill with whatever is already on file for tonight, so re-entering the same number is one tap */
 rpc('hbnf_round_tag_status_v1',{p_round_date:d,p_event_type:'glow'}).then(function(st){
  if(!st||!st.active||busy||!b.isConnected)return;
  var row=(st.rows||[]).filter(function(r){return norm(r.player)===norm(n)})[0];
  if(row&&row.tag_number){i.value=row.tag_number;try{i.select()}catch(e){}}
  else{if(!i.value)rpc('arcade_card',{p_name:n}).then(function(j){if(j&&j.tag&&!i.value&&b.isConnected){i.value=j.tag;try{i.select()}catch(e){}}},function(){});if(!('ontouchstart' in window))try{i.focus()}catch(e){}}
 },function(){});
 function save(){var t=Number(i.value)||0;if(!(t>0)){err.textContent='Enter the number on your tag.';return}
  if(busy)return;busy=true;err.textContent='';
  rpc('hbnf_verify_round_tag_v1',{p_round_date:d,p_event_type:'glow',p_player_name:n,p_tag_number:t,p_expected_authority_revision:null,p_expected_entry_revision:null,p_client_edit_id:editId()}).then(function(r){busy=false;
   if(r&&r.status==='conflict'){err.textContent='Tonight\u2019s tags are already locked in -- find your organizer.';return}
   if(!r||r.status!=='saved'){err.textContent='Tag not saved. Try again.';return}
   close()
  },function(){busy=false;err.textContent='Couldn\u2019t save -- check your connection and try again.'})}
 function notag(){if(busy)return;busy=true;err.textContent='';
  rpc('hbnf_mark_round_untagged_v1',{p_round_date:d,p_event_type:'glow',p_player_name:n,p_client_edit_id:editId()}).then(function(r){busy=false;
   if(r&&r.status==='conflict'){err.textContent='Tonight\u2019s tags are already locked in -- find your organizer.';return}
   if(!r||r.status!=='saved'){err.textContent='Tag not saved. Try again.';return}
   close()
  },function(){busy=false;err.textContent='Couldn\u2019t save -- check your connection and try again.'})}
 b.querySelector('.hbmp-x').onclick=close;b.querySelector('[data-save]').onclick=save;b.querySelector('[data-notag]').onclick=notag;
 i.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();save()}}}
/* proactive: a known device shows up during a live round and hasn't picked a name yet -- ask once, don't wait for them to tap a link */
var livePrompted=false;
function liveHost(){return /(^|\.)hbnightflyers\.com$/.test(location.hostname)||location.hostname==='192.168.77.1'}
function liveNudge(){
 if(!HB||!resolved||guest||!live.length||pop||!liveHost())return;
 if(!NAME){if(livePrompted)return;livePrompted=true;pick({live:live});return}
 /* already named on this device from an earlier visit -- still ask for THIS round's tag number once,
    every live round, since "already picked a name before" does not mean "already entered tonight's tag". */
 roundTagNudge()}
function roundTagNudge(){if(!NAME)return;var d=todayPT();if(!d)return;
 var n=NAME;if(roundTagNudge.pending||document.querySelector('[data-hb-round-tag]'))return;
 roundTagNudge.pending=true;
 rpc('hbnf_round_tag_status_v1',{p_round_date:d,p_event_type:'glow'}).then(function(st){
  roundTagNudge.pending=false;
  if(NAME!==n||todayPT()!==d||!st||!st.active||st.finalized)return;
  var row=(st.rows||[]).find(function(r){return norm(r.player)===norm(n)});
  if(!row||(row.status!=='confirmed'&&row.status!=='untagged'))tagIfKnown(n);
 },function(){roundTagNudge.pending=false})}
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
var GROUPS=[[SITES[0],[SITES[1],['Tags','https://hbnightflyers.com/#tags'],SITES[4],SITES[3],['Player Profile','profile:']]],
 [SITES[5],[['Events','https://localrootsdg.com/'],SITES[6],SITES[7]]]];
function link(x,c){return '<a'+(c?' class="'+c+'"':'')+' href="'+x[1]+'"'+(here(x[1])?' aria-current="page"':'')+'>'+esc(x[0])+'</a>'}
function ico(k){var d={menu:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
 stats:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',tags:'<path d="M4 4h7.5L20 12.5 12.5 20 4 11.5z"/><circle cx="8.6" cy="8.6" r="1.4"/>',
 layout:'<circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="6" r="2.4"/><path d="M8.4 18H15a3 3 0 000-6H9a3 3 0 010-6h6.6"/>',
 arcade:'<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M15.5 12h.1M17.5 14h.1"/>',
 events:'<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
 weather:'<path d="M7.5 18.5a4 4 0 01-.5-8 5.5 5.5 0 0110.600 1.500 3.300 3.300 0 01-.6 6.500z"/>',
 profile:'<circle cx="12" cy="8" r="3.2"/><path d="M5 20c.5-3.7 2.8-5.8 7-5.8s6.5 2.1 7 5.8"/>',
 dye:'<path d="M12 3.5c3.6 4.4 6 7.600 6 10.700a6 6 0 01-12 0c0-3.1 2.400-6.300 6-10.700z"/>'}[k];
 return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>'}
var IK=[['stats','tags','layout','arcade','profile'],['events','weather','dye']];
function siteButtonState(b){if(!b)return;var who=NAME?String(NAME).trim().split(/\s+/)[0]:(guest?'Guest':'Player');b.classList.add('hbms-id');b.innerHTML='<span class="hbms-who">'+esc(who)+'</span>'+ico('menu');b.setAttribute('aria-label',(NAME?'Profile: '+NAME:guest?'Profile: Guest':'Choose player')+'; sites menu')}
/* one compact menu on every site: each family is a name row over a strip of its places */
function menu(){return '<nav class="hbms-groups">'+GROUPS.map(function(g,i){return '<div class="hbms-g"><div class="hbms-h">'+link(g[0],'hbms-p')+(i?'':'<button type="button" class="hbmp-x" aria-label="Close">×</button>')+'</div><div class="hbms-k">'+g[1].map(function(x,j){var isProfile=x[1]==='profile:',label=isProfile?(NAME?'Profile: '+NAME:guest?'Profile: Guest':'Player profile'):x[0];return isProfile?'<button type="button" data-profile="1">'+ico(IK[i][j])+'<span>'+esc(label)+'</span></button>':'<a href="'+x[1]+'"'+(here(x[1])?' aria-current="page"':'')+'>'+ico(IK[i][j])+'<span>'+esc(label)+'</span></a>'}).join('')+'</div></div>'}).join('')+'</nav>'}
/* Tags: the organizer's in-round fix, reached the same discreet way as any other site -- the existing
   Tags menu link / nav button, nothing new added to the public page. Shows every real participant of
   tonight's round with their confirm status, and a one-tap number or "no tag" fix for whoever is wrong. */
function closeTags(){var t=document.getElementById('hb-tags-tray');if(t&&t.parentNode)t.parentNode.removeChild(t)}
function tagRow(row,d){var num=row.tag_number||'',st=row.status,busy=false;
 var li=document.createElement('div');li.className='hbtg-row';
 li.innerHTML='<b>'+esc(row.player)+'</b><i class="hbtg-st hbtg-'+esc(st)+'">'+(st==='confirmed'?'#'+num:st==='untagged'?'No tag':st==='unconfirmed'?'Unconfirmed':'Unknown')+'</i><input type="number" inputmode="numeric" min="1" step="1" placeholder="#" aria-label="Tag number for '+esc(row.player)+'"'+(num?' value="'+num+'"':'')+'><button type="button" data-fix-save="1">Save</button><button type="button" data-fix-notag="1">No tag</button>';
 var i=li.querySelector('input');
 function lock(v){busy=v;li.classList.toggle('busy',v)}
 li.querySelector('[data-fix-save]').onclick=function(){var t=Number(i.value)||0;if(!(t>0)||busy)return;lock(true);
  rpc('hbnf_verify_round_tag_v1',{p_round_date:d,p_event_type:'glow',p_player_name:row.player,p_tag_number:t,p_expected_authority_revision:null,p_expected_entry_revision:null,p_client_edit_id:editId()}).then(function(r){lock(false);
   if(r&&r.status==='conflict'){li.querySelector('.hbtg-st').textContent='Locked -- handoff done';return}
   li.querySelector('.hbtg-st').className='hbtg-st hbtg-confirmed';li.querySelector('.hbtg-st').textContent='#'+t
  },function(){lock(false)})};
 li.querySelector('[data-fix-notag]').onclick=function(){if(busy)return;lock(true);
  rpc('hbnf_mark_round_untagged_v1',{p_round_date:d,p_event_type:'glow',p_player_name:row.player,p_client_edit_id:editId()}).then(function(r){lock(false);
   if(r&&r.status==='conflict'){li.querySelector('.hbtg-st').textContent='Locked -- handoff done';return}
   i.value='';li.querySelector('.hbtg-st').className='hbtg-st hbtg-untagged';li.querySelector('.hbtg-st').textContent='No tag'
  },function(){lock(false)})};
 return li}
function openTags(){if(document.getElementById('hb-tags-tray'))return;style();pstyle();
 var d=todayPT();
 var t=document.createElement('div');t.id='hb-tags-tray';t.className='hbmp';t.setAttribute('role','dialog');t.setAttribute('aria-label','Tonight\u2019s tags');
 t.innerHTML='<div class="hbmp-box"><div class="hbmp-top"><span>Tonight\u2019s tags</span><button type="button" class="hbmp-x" aria-label="Close">×</button></div><div class="hbtg-list"><p class="hbtg-empty">Loading\u2026</p></div></div>';
 document.body.appendChild(t);
 /* Close the overlay only -- never touch the hash in a way that fires hashchange, which the home
    page's route() listens for and would use to jump the underlying tab back to Round. */
 t.querySelector('.hbmp-x').onclick=function(){closeTags();if(location.hash==='#tags')history.replaceState(null,'',location.pathname+location.search)};
 var list=t.querySelector('.hbtg-list');
 rpc('hbnf_round_tag_status_v1',{p_round_date:d,p_event_type:'glow'}).then(function(st){
  if(!t.isConnected)return;
  if(!st||!st.active||!(st.rows||[]).length){showCurrentRoster(t,list);return}
  list.innerHTML='';
  if(st.finalized){var note=document.createElement('p');note.className='hbtg-empty';note.textContent='Tags for tonight are already handed off; changes here are locked.';list.appendChild(note)}
  st.rows.forEach(function(r){list.appendChild(tagRow(r,d))})
 },function(){if(t.isConnected)list.innerHTML='<p class="hbtg-empty">Couldn\u2019t load -- check your connection.</p>'})}
/* No live round: show who currently holds which tag (read-only) instead of a dead end. */
function currentRow(r){var li=document.createElement('div');li.className='hbtg-row hbtg-ro';
 li.innerHTML='<b>'+esc(r.player_name||'')+'</b><i class="hbtg-st hbtg-'+esc(r.status||'unknown')+'">'+(r.tag_number?'#'+r.tag_number:r.status==='untagged'?'No tag':'Unknown')+'</i>';
 return li}
function showCurrentRoster(t,list){
 list.innerHTML='<p class="hbtg-empty">Loading current tag holders\u2026</p>';
 fetch(SBU+'/rest/v1/hbnf_current_tag_entries?select=player_name,tag_number,status&order=player_name.asc',{headers:{apikey:SBK,Authorization:'Bearer '+SBK},cache:'no-store'}).then(function(r){if(!r.ok)throw Error('x');return r.json()}).then(function(rows){
  if(!t.isConnected)return;
  if(!rows||!rows.length){list.innerHTML='<p class="hbtg-empty">No live round tonight, and no tags on file yet.</p>';return}
  list.innerHTML='';
  var note=document.createElement('p');note.className='hbtg-empty';note.textContent='No live round tonight. Current tag holders:';list.appendChild(note);
  rows.forEach(function(r){list.appendChild(currentRow(r))})
 },function(){if(t.isConnected)list.innerHTML='<p class="hbtg-empty">No live round tonight.</p>'})}
function tab(){if(location.hostname!=='hbnightflyers.com')return;if(location.hash==='#tags')openTags();else closeTags()}
var GCSS='.hbmp.hbms-m{z-index:2147483646;display:block;padding:0;background:rgba(18,13,9,.45)}.hbmp.hbms-m .hbmp-box{position:absolute;width:320px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);overflow:auto;padding:0;background:#292119;color:#f4e9d6;border:1px solid rgba(140,149,106,.34);border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.5)}.hbmp.hbms-m .hbms-g+.hbms-g{border-top:1px solid rgba(140,149,106,.34)}.hbmp.hbms-m .hbms-h{display:flex;align-items:center;justify-content:space-between;background:#3a2f23}.hbmp.hbms-m a{color:#f4e9d6;text-decoration:none}.hbmp.hbms-m a.hbms-p{flex:1;display:flex;align-items:center;min-height:40px;padding:0 14px;font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#b4c58f}.hbmp.hbms-m button.hbmp-x{margin:0 0 0 6px;min-height:40px;min-width:44px;border:0;border-radius:0;background:transparent;color:#b8ab95;font-size:20px}.hbmp.hbms-m .hbms-k{display:flex;background:#1d1812;padding:5px}.hbmp.hbms-m .hbms-k a,.hbmp.hbms-m .hbms-k button{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:62px;padding:9px 2px 7px;border-radius:10px;font-size:12px;font-weight:700;line-height:1.15;text-align:center}.hbmp.hbms-m .hbms-k button{border:0;background:transparent;color:#f4e9d6;cursor:pointer}.hbmp.hbms-m .hbms-k a+a,.hbmp.hbms-m .hbms-k a+button,.hbmp.hbms-m .hbms-k button+a{margin-left:5px}.hbmp.hbms-m .hbms-k svg{color:#b4c58f;flex:none}.hbmp.hbms-m .hbms-k a[aria-current]{background:#4a4a31}.hbmp.hbms-m a.hbms-p[aria-current]{background:#4a4a31;color:#f4e9d6}.hbms-b.hbms-b,.hbnv-b.hbnv-b{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:48px;min-width:48px!important;height:46px;min-height:46px!important;padding:0!important;border-radius:13px!important;line-height:1;flex:none}.hbnv-row{display:flex;flex-wrap:nowrap;align-items:center;gap:6px;margin-left:auto;flex:none}html body header.top .wrap{flex-wrap:nowrap!important}html body header.top .brand{min-width:0!important;flex:1 1 0!important;overflow:hidden}html body header.top .brand>*:not(img){min-width:0}@media (max-width:430px){.hbnv-row{gap:4px}.hbms-b.hbms-b,.hbnv-b.hbnv-b{width:44px;min-width:44px!important}}.hbnv-b{border:1px solid rgba(140,149,106,.34);background:transparent;color:#f4e9d6;font:700 11px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;cursor:pointer;-webkit-appearance:none}.hbnv-b svg{color:#b4c58f}.hbnv-b[aria-pressed=true]{background:#4a4a31;border-color:#b4c58f}'
+'#hb-tags-tray .hbmp-box{max-width:420px}.hbtg-list{overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:6px;min-height:0}.hbtg-empty{color:#b8a488;font-weight:600;margin:0;padding:8px 2px}'
+'.hbtg-row{display:grid;grid-template-columns:minmax(0,1fr) auto 64px auto auto;gap:6px;align-items:center;padding:6px;border:1px solid #4a301f;border-radius:10px;background:#2e1e12}.hbtg-row.busy{opacity:.5;pointer-events:none}'
+'.hbtg-row b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}.hbtg-st{font-size:13px;font-weight:700;color:#b8a488;white-space:nowrap}.hbtg-st.hbtg-confirmed{color:#b9d08f}.hbtg-st.hbtg-untagged{color:#cbbf9f}.hbtg-st.hbtg-unknown,.hbtg-st.hbtg-unconfirmed{color:#e0a080}'
+'.hbtg-row.hbtg-ro{grid-template-columns:minmax(0,1fr) auto}'
+'.hbtg-row input{height:40px;min-height:40px;margin:0;padding:0 8px;font-size:15px;width:64px}.hbtg-row button{min-height:40px;min-width:0;padding:6px;font-size:13px}';
var LCSS='.hbpr-card{padding:14px;border:1px solid #4a301f;border-radius:12px;background:#2e1e12}.hbpr-card>b{display:block;font-size:22px}.hbpr-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}.hbpr-meta span{padding:4px 7px;border-radius:999px;background:#3a291a;color:#dccfb6;font-size:13px}.hbms-b.hbms-id{width:120px!important;max-width:120px!important;padding:0 8px!important;flex-direction:row!important;gap:4px!important}.hbms-who{display:block;line-height:1.3;min-width:0;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:800}.hbms-b.hbms-id .hbms-who,.hbms-b.hbms-b.hbms-id .hbms-who{max-width:100%!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;display:block!important;box-sizing:border-box!important}.hbms-b.hbms-b.hbms-id{width:120px!important;min-width:0!important;max-width:120px!important;box-sizing:border-box!important}.hbms-b.hbms-b.hbms-id .hbms-who{width:auto!important;flex:1 1 0!important;min-width:0!important;max-width:100%!important;text-align:left!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}.hbms-b.hbms-b.hbms-id{width:120px!important;min-width:0!important;max-width:120px!important;padding:0 8px!important;box-sizing:border-box!important}.hbms-b.hbms-b.hbms-id .hbms-who{max-width:100%!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis;white-space:nowrap;display:block!important;box-sizing:border-box}.hbmp.hbmp-lr{background:rgba(41,33,25,.42)}.hbmp.hbmp-lr .hbmp-box{background:#f4e9d6;color:#292119;border-color:rgba(41,33,25,.24);box-shadow:0 12px 32px rgba(41,33,25,.18)}.hbmp.hbmp-lr input{background:#fffdf8;color:#292119;border-color:rgba(112,77,49,.35)}.hbmp.hbmp-lr button{background:#fffaf2;color:#3a2618;border-color:rgba(112,77,49,.28)}.hbmp.hbmp-lr button.hbmp-g{background:var(--clay,#a7623a);border-color:var(--clay,#a7623a);color:white}.hbmp.hbmp-lr button.hbmp-nt{background:transparent;color:#705033;border-color:transparent}.hbmp.hbmp-lr .hbpr-card{background:#fffaf2;border-color:rgba(112,77,49,.22)}.hbmp.hbmp-lr .hbpr-meta span{background:#efe3d2;color:#3a2618}.hbmp.hbms-m.hbmp-lr .hbms-h{background:#efe3d2}.hbmp.hbms-m.hbmp-lr .hbms-k{background:#f8f0e4}.hbmp.hbms-m.hbmp-lr a,.hbmp.hbms-m.hbmp-lr .hbms-k button{color:#292119}.hbmp.hbms-m.hbmp-lr a.hbms-p{color:#465132}.hbmp.hbms-m.hbmp-lr .hbms-k svg{color:#8c956a}.lr-head-in .hbms-b.hbms-id{border-color:rgba(91,58,36,.24)!important;background:transparent!important;color:#3a2618!important;border-radius:7px!important}.lr-head-in .hbms-b.hbms-id svg{color:#8c956a}@media(max-width:430px){.hbms-b.hbms-id{max-width:112px!important;padding:0 4px!important}.hbms-b.hbms-b.hbms-id{width:126px!important;max-width:126px!important;padding:0 6px!important}.hbms-b.hbms-b.hbms-id{width:auto!important;min-width:44px!important;max-width:132px!important;padding:0 4px 0 6px!important;border-color:transparent!important;background:transparent!important;gap:6px!important}.hbms-b.hbms-b.hbms-id .hbms-who{width:auto!important;flex:0 1 auto!important;text-align:right!important;max-width:84px!important}.hbms-who{max-width:94px}}';
var SCSS='.hbms-list{overflow:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-gap:6px;min-height:0}.hbmp .hbms-list a{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:6px 8px;border-radius:10px;border:1px solid #4a301f;background:#2e1e12;color:#f6edde;font-size:16px;font-weight:700;text-decoration:none;line-height:1.2}.hbmp .hbms-list a[aria-current]{border-color:#8e9b6c;box-shadow:inset 0 0 0 2px #8e9b6c}.hbms-b{white-space:nowrap;cursor:pointer;flex:none}.hbms-own{font:700 14px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;min-height:44px;min-width:56px;padding:0 14px;margin-left:8px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit}.hbms-float{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147481000;background:#22160d;color:#f6edde;border-color:#4a301f}.hbmp-box.hbmp-pf .hbmp-top{order:0}.hbmp-box.hbmp-pf .hbmp-prof{order:1}.hbmp-box.hbmp-pf>:not(.hbmp-top):not(.hbmp-prof){order:2}.hbmp-box{max-height:calc(100vh - 72px);max-height:calc(100dvh - 72px);overflow-y:auto;-webkit-overflow-scrolling:touch}.hbmp-prof{flex:none}';
function here(u){var a=document.createElement('a');a.href=u;if(a.hostname!==location.hostname)return false;var p=function(x){return x.replace(/index\.html$/,'').replace(/\/+$/,'')};
 return p(a.pathname)===p(location.pathname)&&(/^#(stats|tags)$/.test(a.hash)?a.hash:'')===(/^#(stats|tags)$/.test(location.hash)?location.hash:'')}
function sites(from){pstyle();var o=document.createElement('div');o.id='hb-site-menu';o.className='hbmp hbms-m'+skin();o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Menu');
 o.innerHTML='<div class="hbmp-box">'+menu()+'</div>';
 function key(e){if(e.key==='Escape'){e.preventDefault();close();return}if(e.key!=='Tab')return;var f=Array.prototype.slice.call(o.querySelectorAll('a,button,[tabindex]:not([tabindex="-1"])')).filter(function(x){return !x.disabled&&x.offsetParent!==null});if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 function close(){document.removeEventListener('keydown',key);if(o.parentNode)o.parentNode.removeChild(o);if(from){from.setAttribute('aria-expanded','false');if(from.focus)from.focus()}}
 o.onclick=function(e){var p=e.target.closest&&e.target.closest('[data-profile]');if(p){e.preventDefault();close();profile();return}if(e.target===o||(e.target.closest&&e.target.closest('.hbmp-x,a')))setTimeout(close,0)};
 document.addEventListener('keydown',key);document.body.appendChild(o);if(from)from.setAttribute('aria-expanded','true');var initial=o.querySelector('a,button');if(initial)initial.focus();
 /* drops from the button that opened it */
 var box=o.firstChild,at=from&&from.getBoundingClientRect?from:document.querySelector('.hbms-b'),r=at&&at.getBoundingClientRect(),W=o.clientWidth,H=o.clientHeight,w=box.offsetWidth,h=box.offsetHeight;
 var left=r&&r.width?Math.min(W-w-8,Math.max(8,r.right-w)):W-w-8,top=r&&r.width?(r.bottom+6+h<=H-8?r.bottom+6:Math.max(8,r.top-6-h)):8;
 box.style.left=left+'px';box.style.top=top+'px'}
function sitesButton(){var b=document.querySelector('.hbms-b');if(/(^|\.)(localrootsdg|dyedandunattached)\.com$/.test(location.hostname)&&!document.getElementById('hbms-nonav')){var ns=document.createElement('style');ns.id='hbms-nonav';ns.textContent='.lr-nav-wrap,.lr-nav-toggle,.mobile-menu-toggle,.site-header nav.primary-nav:not(:has(.hbms-b)){display:none!important}.lr-head-in,.site-header{min-height:0!important}';(document.head||document.documentElement).appendChild(ns)}
 var host=null;['[data-hbms-host]','header.bar .nav','header.top .nav','.hbnf-studio>.bar','.hbnf-live .nav','.lr-head-in','.site-header .tools-menu-panel','.site-header .top-tools','.site-header nav','.site-header','body>header nav','body>header'].some(function(q){return host=document.querySelector(q)});
 if(b){if(!host||b.parentNode===host||!b.classList.contains('hbms-float'))return;b.parentNode.removeChild(b)}
 pstyle();b=document.createElement('button');b.type='button';b.innerHTML=ico('menu');b.setAttribute('aria-label','Menu');b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','hb-site-menu');b.setAttribute('aria-expanded','false');
 var cls=host&&host.matches('.tools-menu-panel,.top-tools')?'btn':host&&host.matches('header.bar .nav')?'pill':host&&host.matches('header.top .nav')?'mbtn':host?'hbms-own':'hbms-own hbms-float';b.className='hbms-b '+cls;siteButtonState(b);
 b.onclick=function(e){e.preventDefault();e.stopPropagation();var openTray=document.getElementById('hbqr-tray');if(openTray&&openTray.classList.contains('open'))qrTrayClose();if(!NAME&&!guest)return pick();sites(b)};(host||document.body).appendChild(b);views(b);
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
LCSS+='#hbltabs{display:grid;grid-template-columns:1fr 1fr;grid-gap:4px;margin:8px 8px 0;padding:4px;border:1px solid rgba(140,149,106,.34);border-radius:14px;background:#292119}'
 +'#hbltabs button{display:flex;align-items:center;justify-content:center;min-height:38px;margin:0;border:1px solid transparent;border-radius:10px;background:transparent;color:#cbbf9f;font:700 15px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;cursor:pointer}'
 +'#hbltabs button[aria-selected="true"]{background:#484c34;border-color:#aebb8b;color:#f4e9d6}'
 +'#hbltabs i{width:8px;height:8px;margin-right:7px;border-radius:50%;background:#b9d08f}'
 +'html body.hbl-on #cols{display:none!important}#hbl{display:none;margin:8px 8px 0}body.hbl-on #hbl{display:block}'
 +'#hbl .card{width:auto;margin:0 0 8px}#hbl .hbl-tags{margin:0 4px 8px;color:#cbbf9f;font-size:14px}#hbl .hbl-payout{margin:0 4px 4px;color:#e9dcae;font-size:14px;font-weight:600}'
 +'#hbltabs,#hbl{grid-column:1 / -1;flex-basis:100%;align-self:start}'
 +'#hbl .hbl-actions{margin:8px 4px 0}.hbl-edit{display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #aebb8b;border-radius:12px;background:#484c34;color:#f4e9d6;text-decoration:none;font:700 16px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif}'
 +'#hbqr-tray{position:fixed;inset:0;z-index:140;display:none;background:rgba(10,6,3,.58)}#hbqr-tray.open{display:flex;justify-content:flex-end}#hbqr-tray .hbqr-panel{width:min(100%,520px);height:100%;background:#292119;border-left:1px solid rgba(174,187,139,.5);box-shadow:-12px 0 40px #0009;display:flex;flex-direction:column}#hbqr-tray .hbqr-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid rgba(174,187,139,.35);color:#f4e9d6;font:700 19px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif}#hbqr-tray .hbqr-head>div{min-width:0}#hbqr-tray .hbqr-head small{display:block;margin-top:4px;color:#cbbf9f;font:400 12px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif}#hbqr-tray .hbqr-close{flex:0 0 44px;min-width:44px;min-height:44px;border:1px solid rgba(174,187,139,.45);border-radius:10px;background:transparent;color:#f4e9d6;font-size:24px}#hbqr-tray iframe{flex:1;width:100%;border:0;background:#150d07}'
 +'#hbqr-tray{position:fixed;inset:0;z-index:140;display:none;background:rgba(10,6,3,.58);overscroll-behavior:contain}#hbqr-tray.open{display:flex;justify-content:flex-end}body.hbqr-lock{overflow:hidden;overscroll-behavior:none}body.hbqr-lock .hbme-nudge{display:none}#hbqr-tray .hbqr-panel{width:min(100%,520px);height:100%;box-sizing:border-box;padding-bottom:env(safe-area-inset-bottom,0px);background:#292119;border-left:1px solid rgba(174,187,139,.5);box-shadow:-12px 0 40px #0009;display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain}#hbqr-tray .qrn-body{padding:12px 14px 18px;color:#f4e9d6;font:16px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif}#hbqr-tray button{min-height:44px;border:1px solid #78835b;border-radius:10px;background:#292119;color:#f4e9d6;padding:6px 12px;font:600 15px/1.1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;cursor:pointer;touch-action:manipulation}#hbqr-tray input,#hbqr-tray select{box-sizing:border-box;width:100%;min-width:0;min-height:44px;border:1px solid #78835b;border-radius:9px;background:#1c1710;color:#f4e9d6;padding:4px 8px;font:16px/1.2 Cabin,"Avenir Next",Avenir,Arial,sans-serif;text-overflow:ellipsis}.qrn-top{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid #6d7650}.qrn-top b{font-size:20px}.qrn-players{padding:10px 0;border-bottom:1px solid #514b3d}.qrn-players>label{display:block;color:#cbbf9f;margin-bottom:5px}.qrn-prow{display:flex;gap:6px}.qrn-prow>button{white-space:nowrap;flex:none;padding:0 12px}.qrn-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#hbqr-tray .qrn-chip{min-height:38px;padding:4px 10px;border-radius:19px;background:#33291f}#hbqr-tray .qrn-chip span{color:#cbbf9f}#hbqr-tray .qrn-chip.armed{border-color:#c77c45;color:#f0ad73}.qrn-map{height:200px;margin:10px 0 4px;border:1px solid #78835b;border-radius:10px;overflow:hidden;background:#1d1812}.qrn-map[hidden]{display:none}.qrn-hn{display:flex!important;align-items:center;justify-content:center;border-radius:50%;background:#292119;border:1px solid #f4e9d6;color:#f4e9d6;font:700 11px/1 Cabin,Arial,sans-serif}.qrn-hole{position:relative;margin:7px 0;padding:8px 8px 8px 40px;border:1px solid #697451;border-radius:11px;background:#33291f}.qrn-hole.moving{outline:2px solid #c2d08b}#hbqr-tray .qrn-dots{position:absolute;left:3px;top:6px;min-height:44px;width:38px;padding:0;border:0;background:transparent;display:flex;align-items:center;justify-content:center;touch-action:none;cursor:grab}#hbqr-tray .qrn-dots i{display:block;width:14px;height:2px;border-radius:1px;background:#cbbf9f;box-shadow:0 5px 0 #cbbf9f,0 -5px 0 #cbbf9f}#hbqr-tray .qrn-hole.moving .qrn-dots i{background:#f4e9d6;box-shadow:0 5px 0 #f4e9d6,0 -5px 0 #f4e9d6}.qrn-hh{display:flex;align-items:baseline;gap:8px}.qrn-hh small{color:#ddc98b;font-size:13px}.qrn-pair{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 6px;align-items:center;margin-top:6px}.qrn-pair label{color:#cbbf9f;font-size:14px}#hbqr-tray .qrn-pair button{padding:4px 9px;font-size:14px}.qrn-par{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}#hbqr-tray .qrn-par button{padding:4px 10px;font-size:14px}#hbqr-tray .qrn-par button[aria-pressed=true]{background:#58633e;border-color:#c2d08b}#hbqr-tray .qrn-par .qrn-rm{margin-left:auto;color:#f0ad73;border-color:#c77c45}#hbqr-tray .qrn-add{width:100%;margin:4px 0 10px;background:#4d5936}#hbqr-tray .qrn-go{width:100%;background:#58633e;border-color:#c2d08b;font-weight:700}#hbqr-tray .qrn-go[hidden]{display:none}.qrn-foot{margin:14px 0 0;text-align:center}#hbqr-tray .qrn-link{min-height:44px;border:0;background:transparent;color:#cbbf9f;font-weight:400;font-size:14px;text-decoration:underline;text-underline-offset:3px}.qrn-hist[hidden],.qrn-setup[hidden]{display:none}.qrn-hrow{margin:8px 0;border:1px solid #697451;border-radius:11px;background:#33291f}#hbqr-tray .qrn-hbtn{display:block;width:100%;border:0;background:transparent;text-align:left;padding:8px 10px;font-weight:400}.qrn-hbtn b{display:block;font-size:15px}.qrn-hbtn small{display:block;color:#cbbf9f;font-size:13px;margin-top:2px}.qrn-hdet{padding:0 10px 10px}.qrn-htot{color:#ddc98b;font-size:14px;margin-bottom:8px}.qrn-hact{display:flex;gap:6px;flex-wrap:wrap}#hbqr-tray .qrn-hact .qrn-rm{margin-left:auto;color:#f0ad73;border-color:#c77c45}#hbqr-tray .qrn-hact .armed{background:#5a2f1b}.qrn-hmsg{color:#cbbf9f;font-size:14px;margin:10px 0}@media(max-width:380px){.qrn-hole{padding-left:38px}#hbqr-tray .qrn-dots{width:34px}.qrn-par{gap:4px}#hbqr-tray .qrn-par button{padding:4px 8px}}'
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
/* qr-model:start  Quick Round course model shared by the tray selectors, the tray map and the round payload. Pure functions; scripts/test-quick-round.mjs runs this block. */
var QRM=(function(){
 var STD=/^(pad:(main|short)-\d+|bsk:\d+)$/;
 function title(id){return String(id).replace(/^(pad|bsk):/,'').replace(/-/g,' ').replace(/\b\w/g,function(c){return c.toUpperCase()})}
 function alias(m,id){var seen={};while(id&&m[id]&&!seen[id]){seen[id]=1;id=m[id]}return id}
 function stdId(r){var n=+r.hole_n,l=String(r.label||'').trim();if(!n)return '';if(r.kind==='tee'&&/^main$/i.test(l))return 'pad:main-'+n;if(r.kind==='tee'&&/^short$/i.test(l))return 'pad:short-'+n;if(r.kind==='basket'&&r.active)return 'bsk:'+n;return ''}
 function rank(o){var m=/^pad:main-(\d+)$/.exec(o.id)||/^bsk:(\d+)$/.exec(o.id);if(m)return[0,+m[1]];m=/^pad:short-(\d+)$/.exec(o.id);if(m)return[1,+m[1]];return o.custom?[3,0]:[2,+o.hole_n||0]}
 function ok(v){return v!==null&&v!==''&&isFinite(+v)}
 /* rows: hbnf_course_reference_points; studio: Layout Builder state data; pins: hbnf_studio_pins points */
 function build(rows,studio,pins){var mg=studio&&studio.mg||{},m=mg.m||{},nm=mg.nm||{},np=mg.np||{},out=[],by={},ids={};
  (rows||[]).filter(function(r){return r&&(r.kind==='tee'||r.kind==='basket')&&ok(r.lat)&&ok(r.lon)}).sort(function(a,b){return (b.active?1:0)-(a.active?1:0)}).forEach(function(r){var s=stdId(r),c=s||String(r.id);ids[r.id]=c;if(by[c])return;var n=r.hole_n==null?null:+r.hole_n,l=String(r.label||'').trim(),lab;
   if(r.kind==='tee')lab=(l||'Tee')+(n?' '+n:'');else lab=s?'Basket '+n:'Basket '+(n||'')+(l?' '+l:'');
   var o={id:c,kind:r.kind,hole_n:n,label:lab,lat:+r.lat,lon:+r.lon,active:!!r.active,custom:false};by[c]=o;out.push(o)});
  var pts=[];(pins||[]).forEach(function(p){if(p&&p.id)pts.push([String(p.id),p.lat,p.lon])});Object.keys(np).forEach(function(pair){var a=np[pair]||[];pair.split('|').forEach(function(id,j){if(id&&a[j])pts.push([id,a[j][0],a[j][1]])})});
  /* a point under its own name wins over one that Layout Builder merged into it */
  [true,false].forEach(function(own){pts.forEach(function(p){var c=alias(m,p[0]);if((c===p[0])!==own)return;if(!/^(pad|bsk):./.test(c)||STD.test(c)||by[c]||!ok(p[1])||!ok(p[2]))return;var o={id:c,kind:c.indexOf('pad:')===0?'tee':'basket',hole_n:null,label:String(nm[c]||title(c)),lat:+p[1],lon:+p[2],active:true,custom:true};by[c]=o;out.push(o)})});
  out.sort(function(a,b){var x=rank(a),y=rank(b);return x[0]-y[0]||x[1]-y[1]||a.label.localeCompare(b.label)||(a.id<b.id?-1:1)});
  return{list:out,by:by,canon:function(id){if(id==null||id==='')return null;id=String(id);var c=ids[id]||alias(m,id);c=ids[c]||c;return by[c]?c:null}}}
 /* the one list both the selectors and the map show: every tee, active baskets and custom points */
 function choices(model,k){return model?model.list.filter(function(r){return r.kind===k&&(k==='tee'||r.active)}):[]}
 function feet(a,b){var R=20902231,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lon-a.lon)*t,h=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)*Math.sin(dn/2);return Math.round(2*R*Math.asin(Math.sqrt(h)))}
 function pt(r){return r?{id:r.id,lat:r.lat,lon:r.lon,label:r.label}:null}
 function score(st,i,p){var v=st.scores&&st.scores[i]&&st.scores[i][p];v=+v;return v>=1&&v<=20&&Math.floor(v)===v?v:null}
 /* what the server stores: hole coordinates for the live map, numeric scores only, players that exist */
 function ref(model,h,k){var id=h&&h[k],s=h&&h[k==='tee'?'ts':'bs'];return id&&(model&&model.by[id]||(s&&s.id===id&&isFinite(s.lat)&&isFinite(s.lon)?s:null))||null}
 function payload(st,model){var holes=(st.holes||[]).map(function(h){var t=ref(model,h,'tee'),b=ref(model,h,'bsk');return{hole_n:h.hole_n||null,par:+h.par||3,feet:t&&b?feet(t,b):null,tee:pt(t),bsk:pt(b)}}),scores={};
  (st.holes||[]).forEach(function(_,i){(st.players||[]).forEach(function(p){var v=score(st,i,p);if(v!=null)(scores[i]||(scores[i]={}))[p]=v})});
  var sig=holes.map(function(h){return h.tee&&h.bsk?[h.tee.lat,h.tee.lon,h.bsk.lat,h.bsk.lon,h.par].join(','):'-'}).join(';');
  return{players:(st.players||[]).slice(),holes:holes,scores:scores,status:st.status||'live',sig:sig}}
 /* running totals against par for every player, then the board order: best total first, more holes played breaks a tie, then name */
 function standings(st){var n=(st.holes||[]).length,rows=(st.players||[]).map(function(p){var rel=0,thru=0,strokes=0;for(var i=0;i<n;i++){var v=score(st,i,p);if(v!=null){rel+=v-(+st.holes[i].par||3);strokes+=v;thru++}}return{name:p,rel:rel,thru:thru,strokes:strokes}});
  rows.sort(function(a,b){return a.rel-b.rel||b.thru-a.thru||a.name.localeCompare(b.name)});rows.forEach(function(r){var f=-1,c=0;rows.forEach(function(q,i){if(q.rel===r.rel&&!!q.thru===!!r.thru){if(f<0)f=i;c++}});r.rank=r.thru?f+1:0;r.tie=c>1&&!!r.thru});return rows}
 function holeDone(st,i){return (st.players||[]).length>0&&(st.players||[]).every(function(p){return score(st,i,p)!=null})}
 function firstOpen(st){var n=(st.holes||[]).length;for(var i=0;i<n;i++)if(!holeDone(st,i))return i;return Math.max(0,n-1)}
 return{build:build,choices:choices,payload:payload,ref:ref,standings:standings,score:score,holeDone:holeDone,firstOpen:firstOpen,feet:feet}})();
/* qr-model:end */
/* One Quick Round on this device: the tray edits it, the home screen scores it, the server mirrors it for the feed and the live map. */
function qrStore(){if(qrStore.s)return qrStore.s;var SBU='https://hbnightflyers.com/_sb',SBD='https://phcpbvuqibyarpfrftgx.supabase.co',SBK='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC',key='hbnf_quickround_native_v1',KK='hbnf_quickround_keys_v1',PK='hbnf_quickround_pending_v1',IDLE=36e5,H={apikey:SBK,Authorization:'Bearer '+SBK};
 function fresh(){return{players:[],holes:[],scores:{},status:'live',cur:0}}
 function jget(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}}
 function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
 function rnd(){var a=new Uint8Array(16),i;if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(a);else for(i=0;i<16;i++)a[i]=Math.random()*256|0;return Array.prototype.map.call(a,function(x){return(x<16?'0':'')+x.toString(16)}).join('')}
 var S={st:fresh(),model:null,pushed:'',busy:false,again:false,hist:null,IDLE:IDLE};qrStore.s=S;
 try{var old=jget(key,null);if(old&&(old.status==='live'||old.edit)){S.st=Object.assign(fresh(),old);delete S.st.mode;if(!Array.isArray(S.st.players))S.st.players=[];if(!Array.isArray(S.st.holes))S.st.holes=[];if(!S.st.scores||typeof S.st.scores!=='object')S.st.scores={}}}catch(e){}
 function keep(){jset(key,S.st)}
 function emit(){try{window.dispatchEvent(new CustomEvent('hbqr:change'))}catch(e){}}
 function post(fn,body){return fetch(SBU+'/rest/v1/rpc/'+fn,{method:'POST',headers:Object.assign({'Content-Type':'application/json'},H),body:JSON.stringify(body)}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
 S.keyOf=function(id){return id&&jget(KK,{})[id]||null};
 function setKey(id,k){var o=jget(KK,{});if(k)o[id]=k;else delete o[id];jset(KK,o)}
 /* a round goes quiet after an hour with no score, edit or hole change; reading, syncing or reloading never counts */
 S.idle=function(st){st=st||S.st;var a=st.act||st.started||0;return !!a&&Date.now()-a>IDLE};
 S.live=function(){var st=S.st;return st.status==='live'&&!st.edit&&st.players.length>0&&st.holes.length>0&&!S.idle(st)};
 S.shown=function(){var st=S.st;return S.live()||!!st.edit&&st.players.length>0&&st.holes.length>0};
 S.used=function(){var st=S.st;return S.shown()||st.players.length>0||st.holes.length>0};
 S.touch=function(){S.st.act=Date.now();S.st.actp=true};
 S.save=function(quiet){var st=S.st;if(!st.started&&(st.players.length||st.holes.length))st.started=Date.now();if(!quiet)S.touch();keep();clearTimeout(S.t);S.t=setTimeout(function(){S.push()},600);emit()};
 /* one request at a time, so a round never gets two server rows; holes wait for the course list so no point is sent without its position */
 S.push=function(done,st){st=st||S.st;if(!st.id&&!st.players.length&&!st.holes.length){if(done)done(false);return}
  if(!S.model&&st.holes.some(function(h){return(h.tee&&!QRM.ref(null,h,'tee'))||(h.bsk&&!QRM.ref(null,h,'bsk'))})){(S.waitM||(S.waitM=[])).push([done,st]);S.load();return}
  if(S.busy){S.again=true;(S.after||(S.after=[])).push([done,st]);return}
  if(!st.key)st.key=S.keyOf(st.id)||rnd();var p=QRM.payload(st,S.model),act=st.act;S.busy=true;
  post('hbnf_quick_round_upsert',{p_id:st.id||null,p_players:p.players,p_holes:p.holes,p_scores:p.scores,p_status:p.status,p_activity:!!st.actp,p_key:st.key,p_cur:st.cur|0}).then(function(id){S.busy=false;var ok=typeof id==='string'&&!!id;
   if(ok){if(!st.id)st.id=id;setKey(st.id,st.key);if(st.act===act)st.actp=false;if(S.st===st){S.pushed=p.sig;keep();emit()}}
   var q=S.after||[];S.after=null;if(S.again){S.again=false;S.push()}if(done)done(ok);q.forEach(function(x){S.push(x[0],x[1])})})};
 /* a round that could not reach the server when it closed is kept here and sent on the next visit */
 S.flush=function(){var a=jget(PK,[]);if(!a.length)return;jset(PK,[]);a.forEach(function(st){S.push(function(ok){if(!ok)jset(PK,jget(PK,[]).concat([st]))},st)})};
 function canon(st){if(!S.model)return;var okB={};QRM.choices(S.model,'basket').forEach(function(o){okB[o.id]=1});st.holes.forEach(function(h){if(!h)return;var t=S.model.canon(h.tee),b=S.model.canon(h.bsk);
   h.tee=t||(h.ts&&h.ts.id===h.tee?h.tee:null);h.bsk=b&&okB[b]?b:(h.bs&&h.bs.id===h.bsk?h.bsk:null)})}
 S.load=function(){if(S.model||S.loading)return;S.loading=true;function get(u){return fetch(u,{headers:H}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
  Promise.all([get(SBU+'/rest/v1/hbnf_course_reference_points?select=id,hole_n,kind,label,lat,lon,active&order=hole_n.asc,active.desc'),get(SBD+'/rest/v1/hbnf_studio_state?select=data&id=eq.layout-builder'),get(SBD+'/rest/v1/hbnf_studio_pins?select=id,lat,lon&kind=eq.point')]).then(function(a){S.loading=false;var w=S.waitM||[];S.waitM=null;
   if(!Array.isArray(a[0])||!a[0].length){w.forEach(function(x){if(x[0])x[0](false)});emit();return}
   S.model=QRM.build(a[0],Array.isArray(a[1])&&a[1][0]?a[1][0].data:null,Array.isArray(a[2])?a[2]:[]);
   canon(S.st);if(S.used())S.save(true);else emit();w.forEach(function(x){S.push(x[0],x[1])});S.flush()})};
 S.std=function(n,k){return S.model&&S.model.by[(k==='tee'?'pad:main-':'bsk:')+n]||null};
 S.ref=function(h,k){return QRM.ref(S.model,h,k)};
 S.addPlayer=function(name){name=String(name||'').replace(/\s+/g,' ').trim().slice(0,40);if(!name||S.st.players.some(function(p){return p.toLowerCase()===name.toLowerCase()}))return false;S.st.players.push(name);S.save();return true};
 S.removePlayer=function(name){var st=S.st,i=st.players.indexOf(name);if(i<0)return;st.players.splice(i,1);Object.keys(st.scores).forEach(function(k){if(st.scores[k])delete st.scores[k][name]});S.save()};
 S.addHole=function(){var used={},n=1;S.st.holes.forEach(function(h){if(h&&h.hole_n)used[+h.hole_n]=true});while(used[n]&&n<99)n++;var a=S.std(n,'tee'),b=S.std(n,'basket');S.st.holes.push({hole_n:n,tee:a?a.id:null,bsk:b?b.id:null,par:3,feet:null});S.save()};
 S.removeHole=function(i){var st=S.st,next={};st.holes.splice(i,1);Object.keys(st.scores).forEach(function(k){var n=+k;if(n<i)next[n]=st.scores[k];else if(n>i)next[n-1]=st.scores[k]});st.scores=next;if(st.cur>i||st.cur>=st.holes.length)st.cur=Math.max(0,st.cur-1);S.save()};
 S.moveHole=function(from,to){var st=S.st;if(from===to||from<0||to<0||from>=st.holes.length||to>=st.holes.length)return;var rows=st.holes.map(function(_,i){return st.scores[i]||{}}),cur=st.holes[st.cur];st.holes.splice(to,0,st.holes.splice(from,1)[0]);rows.splice(to,0,rows.splice(from,1)[0]);var next={};rows.forEach(function(r,i){if(Object.keys(r).length)next[i]=r});st.scores=next;var c=st.holes.indexOf(cur);if(c>=0)st.cur=c;S.save()};
 S.setHole=function(i,k,v){var h=S.st.holes[i];if(!h)return;if(k==='par')h.par=+v||3;else h[k]=v||null;S.save()};
 /* a blank score is no key at all; the server feed casts every stored score to a number */
 S.setScore=function(i,p,v){var st=S.st;v=v==null||v===''?null:Math.max(1,Math.min(20,Math.round(+v)));var row=st.scores[i]||(st.scores[i]={});if(v==null||!isFinite(v))delete row[p];else row[p]=v;if(!Object.keys(row).length)delete st.scores[i];S.save()};
 S.setCur=function(i){var st=S.st;i=Math.max(0,Math.min(st.holes.length-1,i|0));if(st.cur===i)return;st.cur=i;S.save()};
 /* the open round leaves this device: it is sent with its final status, kept for later if offline, and the device starts fresh */
 S.close=function(status,cb,quiet){var st=S.st;clearTimeout(S.t);if(!quiet){st.act=Date.now();st.actp=true}st.status=status;delete st.edit;S.st=fresh();S.pushed='';keep();emit();
  S.push(function(ok){if(!ok&&(st.players.length||st.holes.length))jset(PK,jget(PK,[]).concat([st]));if(cb)cb(ok,st)},st)};
 S.finish=function(cb){S.close('finalized',function(ok,st){try{window.dispatchEvent(new CustomEvent('hbqr:finished',{detail:st}))}catch(e){}if(cb)cb()})};
 S.tick=function(){var st=S.st;if(!S.idle(st))return;if(st.edit)S.close(st.status,null,true);else if(st.status==='live'&&(st.players.length||st.holes.length))S.close('expired',null,true)};
 /* History: every saved round, newest first; changes need the key this device was given when it made the round */
 S.history=function(cb){post('hbnf_quick_round_history',{p_limit:60}).then(function(a){if(Array.isArray(a))S.hist=a;if(cb)cb(Array.isArray(a))})};
 S.mine=function(r){return !r.locked||!!S.keyOf(r.id)};
 S.remove=function(r,cb){post('hbnf_quick_round_delete',{p_id:r.id,p_key:S.keyOf(r.id)}).then(function(ok){if(ok===true){setKey(r.id,null);if(S.hist)S.hist=S.hist.filter(function(x){return x.id!==r.id});if(S.st.id===r.id){S.st=fresh();S.pushed='';keep()}emit()}if(cb)cb(ok===true)})};
 S.open=function(r,mode){var st=fresh();st.id=r.id;st.key=S.keyOf(r.id);st.players=(r.players||[]).slice();
  st.holes=(r.holes||[]).map(function(h){h=h||{};var t=h.tee,b=h.bsk,to=t&&typeof t==='object'?t:null,bo=b&&typeof b==='object'?b:null;return{hole_n:h.hole_n||null,par:+h.par||3,feet:h.feet||null,tee:to?to.id:t||null,bsk:bo?bo.id:b||null,ts:to,bs:bo}});
  st.scores=JSON.parse(JSON.stringify(r.scores||{}));st.cur=Math.max(0,Math.min(st.holes.length-1,r.cur|0));st.started=Date.parse(r.started_at)||Date.now();
  canon(st);S.st=st;S.pushed=QRM.payload(st,S.model).sig;if(mode==='resume'){st.status='live';S.save()}else{st.status=r.status==='live'?'expired':r.status||'expired';st.edit=true;st.act=Date.now();keep();emit()}};
 S.tick();
 window.HBQuickRoundNative={state:function(){return S.st},live:S.live,setScore:S.setScore,setCur:S.setCur,finish:S.finish};
 return S}
/* The tray sets the round up: players, holes in the order they are played, the course map. Scoring happens on the home screen. */
function qrNative(t){if(t.__qr)return t.__qr;var S=qrStore(),qmap=null,qg=null,armed='';
 function escq(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function opts(k,sel,snap){var c=QRM.choices(S.model,k),has=c.some(function(r){return r.id===sel});return(sel&&!has&&snap&&snap.id===sel?'<option value="'+escq(sel)+'" selected>'+escq(snap.label||sel)+'</option>':'')+c.map(function(r){return '<option value="'+escq(r.id)+'"'+(sel===r.id?' selected':'')+'>'+escq(r.label)+'</option>'}).join('')}
 var p=document.createElement('section');p.className='hbqr-panel';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-labelledby','hbqr-title');
 p.innerHTML='<div class="qrn-body"><div class="qrn-top"><b id="hbqr-title">Quick Round</b><button type="button" data-qrn-close>Done</button></div><div class="qrn-setup"><div class="qrn-players"></div><div class="qrn-map" data-qrn-map></div><div class="qrn-holes"></div><button class="qrn-add" type="button" data-qrn-add>+ Add hole</button><button class="qrn-go" type="button" data-qrn-go>Score round</button></div><div class="qrn-hist" hidden></div><p class="qrn-foot"><button type="button" class="qrn-link" data-qrn-hist>History</button></p></div>';
 t.querySelector('.hbqr-panel').replaceWith(p);t.__qr=p;
 var elP=p.querySelector('.qrn-players'),elH=p.querySelector('.qrn-holes'),elM=p.querySelector('[data-qrn-map]'),go=p.querySelector('[data-qrn-go]'),elS=p.querySelector('.qrn-setup'),elR=p.querySelector('.qrn-hist'),hl=p.querySelector('[data-qrn-hist]'),ttl=p.querySelector('#hbqr-title'),hv=false,hOpen='',hArm='',hErr=false;
 function drawPlayers(){var st=S.st,focus=document.activeElement&&document.activeElement.matches&&document.activeElement.matches('[data-qrn-player]'),v=focus?document.activeElement.value:'';
  elP.innerHTML='<label for="qrn-player">Players</label><div class="qrn-prow"><input id="qrn-player" data-qrn-player placeholder="Add player" autocomplete="off" enterkeyhint="done" value="'+escq(v)+'"><button type="button" data-qrn-addp>Add</button></div>'+(st.players.length?'<div class="qrn-chips">'+st.players.map(function(n){return '<button type="button" class="qrn-chip'+(armed===n?' armed':'')+'" data-qrn-rmp="'+escq(n)+'" aria-label="'+(armed===n?'Confirm remove ':'Remove ')+escq(n)+'">'+escq(n)+'<span aria-hidden="true">'+(armed===n?' Remove?':' ×')+'</span></button>'}).join('')+'</div>':'');
  if(focus){var i=elP.querySelector('[data-qrn-player]');i.focus();try{i.setSelectionRange(v.length,v.length)}catch(e){}}}
 function drawHoles(){var st=S.st,h='';st.holes.forEach(function(x,i){var a=S.ref(x,'tee'),b=S.ref(x,'bsk'),ft=a&&b?QRM.feet(a,b):0;
   h+='<article class="qrn-hole" draggable="true" data-qrn-hole="'+i+'"><button type="button" class="qrn-dots" aria-label="Move hole '+(i+1)+'" data-qrn-drag><i></i></button><div class="qrn-hh"><b>Hole '+(i+1)+'</b>'+(ft?'<small>'+ft+' ft</small>':'')+'</div><div class="qrn-pair"><label for="qrn-t'+i+'">Tee</label><select id="qrn-t'+i+'" data-qrn-tee="'+i+'"><option value="">Pick tee</option>'+opts('tee',x.tee,x.ts)+'</select><button type="button" data-qrn-clear="'+i+'|tee" aria-label="Clear tee for hole '+(i+1)+'">Clear</button><label for="qrn-b'+i+'">Basket</label><select id="qrn-b'+i+'" data-qrn-bsk="'+i+'"><option value="">Pick basket</option>'+opts('basket',x.bsk,x.bs)+'</select><button type="button" data-qrn-clear="'+i+'|bsk" aria-label="Clear basket for hole '+(i+1)+'">Clear</button></div><div class="qrn-par" role="group" aria-label="Par for hole '+(i+1)+'">'+[3,4,5].map(function(n){return '<button type="button" data-qrn-par="'+i+'|'+n+'" aria-pressed="'+(+x.par===n)+'">Par '+n+'</button>'}).join('')+'<button type="button" class="qrn-rm" data-qrn-remove="'+i+'">Remove</button></div></article>'});
  elH.innerHTML=h;go.hidden=!(st.players.length&&st.holes.length);go.textContent=st.edit?'Edit scores':'Score round'}
 /* History: a secondary list inside the tray; a row opens to its totals and, on the device that made it, Resume, Edit and Delete */
 var SW={live:'Live',paused:'Paused',expired:'Expired',finalized:'Finished',finished:'Finished'};
 function when(t){var d=new Date(t);if(isNaN(d))return '';try{return d.toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return d.toLocaleString()}}
 function stat(r){return S.st.id===r.id?(S.live()?'Live':S.st.edit?SW[S.st.status]||'Expired':SW[r.status]):SW[r.status]||'Expired'}
 function drawHist(){var a=S.hist,h='';if(!a)h='<p class="qrn-hmsg">'+(hErr?'History did not load.':'Loading')+'</p>';else if(!a.length)h='<p class="qrn-hmsg">No rounds yet.</p>';
  else a.forEach(function(r){var on=hOpen===r.id,pl=r.players||[],n=(r.holes||[]).length;
   h+='<article class="qrn-hrow"><button type="button" class="qrn-hbtn" data-qrn-row="'+escq(r.id)+'" aria-expanded="'+on+'"><b>'+escq(when(r.last_activity_at||r.started_at))+'</b><small>'+escq(pl.join(', '))+' · '+n+' hole'+(n===1?'':'s')+' · '+stat(r)+'</small></button>';
   if(on){var rows=QRM.standings({players:pl,holes:r.holes||[],scores:r.scores||{}}),rel=function(x){return window.HBBoard&&HBBoard.rel?HBBoard.rel(x):(x>0?'+'+x:x===0?'E':String(x))};
    h+='<div class="qrn-hdet"><div class="qrn-htot">'+rows.map(function(x){return escq(x.name)+' '+(x.thru?rel(x.rel)+(x.thru<n?' thru '+x.thru:''):'-')}).join(' · ')+'</div>';
    if(S.mine(r)){var other=S.used()&&S.st.id!==r.id,cur=S.st.id===r.id;
     if(hArm==='resume'||hArm==='edit')h+='<div class="qrn-hact"><button type="button" data-qrn-swap="'+hArm+'">'+(S.st.edit?'Close other round':'Pause other round')+'</button><button type="button" data-qrn-cancel>Cancel</button></div>';
     else h+='<div class="qrn-hact">'+(cur&&S.live()?'':'<button type="button" data-qrn-resume'+(other?' data-other':'')+'>Resume</button>')+(cur&&S.st.edit||!cur&&r.status==='live'?'':'<button type="button" data-qrn-edit'+(other?' data-other':'')+'>Edit</button>')+'<button type="button" class="qrn-rm'+(hArm==='del'?' armed':'')+'" data-qrn-del>'+(hArm==='del'?'Confirm delete':'Delete')+'</button></div>'}
    h+='</div>'}
   h+='</article>'});
  elR.innerHTML=h}
 function view(on){hv=on;hOpen='';hArm='';elS.hidden=on;elR.hidden=!on;hl.textContent=on?'Back':'History';ttl.textContent=on?'History':'Quick Round';if(on){hErr=false;drawHist();S.history(function(ok){hErr=!ok;if(hv)drawHist()})}else draw();var f=on?elR.querySelector('button')||hl:p.querySelector('[data-qrn-close]');if(f&&f.focus)f.focus()}
 function rowOf(){var a=S.hist||[];for(var i=0;i<a.length;i++)if(a[i].id===hOpen)return a[i];return null}
 function openRound(r,mode){S.open(r,mode);hv=false;view(false);if(mode==='resume'){if(!Object.keys(S.st.scores||{}).length)S.setCur(QRM.firstOpen(S.st));qrTrayClose();if(!document.getElementById('hbl')){try{window.dispatchEvent(new CustomEvent('hbqr:change'))}catch(e){}}}}
 function leaf(cb){if(window.L)return cb();var M=window.HoleMap;if(!M||!M.leaf)return;if(!leaf.q){leaf.q=[];var s=document.createElement('script');s.src=M.leaf;s.onload=function(){var q=leaf.q;leaf.q=null;q.forEach(function(f){f()})};document.head.appendChild(s)}leaf.q&&leaf.q.push(cb)}
 /* the map lives outside the redrawn rows, so it is made once and only its layers change */
 function drawMap(){if(!S.model||!window.HoleMap||!HoleMap.base){elM.hidden=true;return}if(!t.classList.contains('open'))return;elM.hidden=false;leaf(function(){
   if(!qmap){qmap=HoleMap.base(elM,{attributionControl:false,zoomControl:false});qg=L.layerGroup().addTo(qmap)}qg.clearLayers();var bounds=[],used={};
   S.st.holes.forEach(function(x,i){var a=S.ref(x,'tee'),b=S.ref(x,'bsk');if(a)used[a.id]=1;if(b)used[b.id]=1;if(a&&b){L.polyline([[a.lat,a.lon],[b.lat,b.lon]],{color:'#f4e9d6',weight:2,opacity:.85,dashArray:'4 5'}).addTo(qg);L.marker([(a.lat+b.lat)/2,(a.lon+b.lon)/2],{icon:L.divIcon({className:'qrn-hn',html:String(i+1),iconSize:[20,20]}),interactive:false}).addTo(qg)}});
   QRM.choices(S.model,'tee').concat(QRM.choices(S.model,'basket')).forEach(function(r){var on=!!used[r.id];L.circleMarker([r.lat,r.lon],{radius:on?7:4,color:'#1d1812',weight:on?2:1,fillColor:r.kind==='tee'?'#8fcf8f':'#d9b48a',fillOpacity:on?1:.55}).bindTooltip(r.label,{direction:'top'}).addTo(qg);bounds.push([r.lat,r.lon])});
   qmap.invalidateSize();if(bounds.length&&!qmap.__fit){qmap.fitBounds(bounds,{padding:[10,10]});qmap.__fit=1}})}
 function sig(){return [!!S.model,S.st.holes.length,S.st.players.length,S.st.id||''].join('|')}var drawn='';
 function draw(){drawn=sig();drawPlayers();drawHoles();drawMap()}
 function addP(){var i=elP.querySelector('[data-qrn-player]');if(i&&S.addPlayer(i.value)){i.value='';draw();i=elP.querySelector('[data-qrn-player]');if(i)i.focus()}}
 t.addEventListener('click',function(e){var x=e.target.closest('button');if(!x||!t.contains(x))return;var d=x.dataset;
  if('qrnRmp' in d){if(armed===d.qrnRmp){armed='';S.removePlayer(d.qrnRmp)}else armed=d.qrnRmp;drawPlayers();return}armed='';
  if('qrnClose' in d)return qrTrayClose();
  if('qrnHist' in d)return view(!hv);
  if('qrnRow' in d){hOpen=hOpen===d.qrnRow?'':d.qrnRow;hArm='';drawHist();var rb=elR.querySelector('[data-qrn-row="'+(window.CSS&&CSS.escape?CSS.escape(d.qrnRow):d.qrnRow)+'"]');if(rb)rb.focus();return}
  if('qrnCancel' in d){hArm='';drawHist();return}
  if('qrnDel' in d){var dr=rowOf();if(!dr)return;if(hArm!=='del'){hArm='del';drawHist();return}hArm='';x.disabled=true;S.remove(dr,function(ok){if(!ok)hErr=false;hOpen=ok?'':hOpen;drawHist()});return}
  if('qrnResume' in d||'qrnEdit' in d){var rr=rowOf(),md='qrnResume' in d?'resume':'edit';if(!rr)return;if('other' in d){hArm=md;drawHist();return}if(S.st.id===rr.id&&md==='edit')return view(false);if(S.st.id===rr.id&&md==='resume'&&S.st.edit){delete S.st.edit;S.st.status='live';S.save();qrTrayClose();if(!document.getElementById('hbl')){try{window.dispatchEvent(new CustomEvent('hbqr:change'))}catch(e){}};return}openRound(rr,md);return}
  if('qrnSwap' in d){var sr=rowOf(),sm=d.qrnSwap;if(!sr)return;hArm='';x.disabled=true;S.close(S.st.edit?S.st.status:'paused',function(){openRound(sr,sm)});return}
  if('qrnGo' in d){if(!Object.keys(S.st.scores||{}).length)S.setCur(QRM.firstOpen(S.st));qrTrayClose();if(!document.getElementById('hbl')){try{window.dispatchEvent(new CustomEvent('hbqr:change'))}catch(e){}};return}
  if('qrnAddp' in d)return addP();
  if('qrnAdd' in d){S.addHole();draw();var last=elH.lastElementChild;if(last&&last.scrollIntoView)last.scrollIntoView({block:'nearest'});return}
  if('qrnClear' in d){var c=d.qrnClear.split('|');S.setHole(+c[0],c[1],null);draw();return}
  if('qrnRemove' in d){S.removeHole(+d.qrnRemove);draw();return}
  if('qrnPar' in d){var q=d.qrnPar.split('|');S.setHole(+q[0],'par',+q[1]);drawHoles();return}});
 t.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches('[data-qrn-player]')){e.preventDefault();addP()}});
 t.addEventListener('change',function(e){var x=e.target;if(x.matches('[data-qrn-tee]')){S.setHole(+x.dataset.qrnTee,'tee',x.value);draw()}if(x.matches('[data-qrn-bsk]')){S.setHole(+x.dataset.qrnBsk,'bsk',x.value);draw()}});
 t.addEventListener('dragstart',function(e){var x=e.target.closest&&e.target.closest('[data-qrn-hole]');if(x)e.dataTransfer.setData('text/plain',x.dataset.qrnHole)});
 t.addEventListener('dragover',function(e){if(e.target.closest&&e.target.closest('[data-qrn-hole]'))e.preventDefault()});
 t.addEventListener('drop',function(e){var x=e.target.closest&&e.target.closest('[data-qrn-hole]');if(!x)return;e.preventDefault();S.moveHole(+e.dataTransfer.getData('text/plain'),+x.dataset.qrnHole);draw()});
 /* touch: press the handle, lift on the row to drop it there */
 var touchFrom=null;t.addEventListener('pointerdown',function(e){var h=e.target.closest&&e.target.closest('[data-qrn-hole]');if(!h||!e.target.closest('[data-qrn-drag]'))return;touchFrom=+h.dataset.qrnHole;h.classList.add('moving');e.preventDefault()});
 t.addEventListener('pointerup',function(e){if(touchFrom===null)return;var el=document.elementFromPoint(e.clientX,e.clientY),h=el&&el.closest&&el.closest('[data-qrn-hole]'),from=touchFrom;touchFrom=null;if(h&&+h.dataset.qrnHole!==from){S.moveHole(from,+h.dataset.qrnHole)}draw()});
 window.addEventListener('hbqr:change',function(){if(!t.classList.contains('open'))return;if(hv)return;if(document.activeElement&&document.activeElement.matches&&document.activeElement.matches('select'))return;if(sig()!==drawn)draw()});
 p.__open=function(){S.load();if(hv)view(false);else draw()};draw();S.load();return p}
function qrTray(){var t=document.getElementById('hbqr-tray');if(t)return t;t=document.createElement('div');t.id='hbqr-tray';t.innerHTML='<section class="hbqr-panel" role="dialog" aria-modal="true" aria-labelledby="hbqr-title"><div class="qrn-body"></div></section>';document.body.appendChild(t);qrNative(t);t.addEventListener('click',function(e){if(e.target===t)qrTrayClose()});t.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();qrTrayClose();return}if(e.key!=='Tab')return;var f=Array.from(t.querySelectorAll('button,select,input,[tabindex]:not([tabindex="-1"])')).filter(function(x){return !x.disabled&&x.offsetParent!==null});if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});return t}
function qrTrayClose(){var t=document.getElementById('hbqr-tray');if(!t)return;t.classList.remove('open');document.body.classList.remove('hbqr-lock');[].forEach.call(document.querySelectorAll('.hbct,#hbqr-side'),function(x){x.style.visibility='';x.style.pointerEvents=''}) ;var b=t.__qrLastFocus;if(b&&b.focus&&b.isConnected)b.focus({preventScroll:true})}
function qrTrayOpen(){var menu=document.querySelector('.hbmp');if(menu){var opener=document.querySelector('[aria-controls="hb-site-menu"]');if(opener)opener.setAttribute('aria-expanded','false');menu.remove()}var t=qrTray();t.__qrLastFocus=document.activeElement;[].forEach.call(document.querySelectorAll('.hbct,#hbqr-side'),function(x){x.style.visibility='hidden';x.style.pointerEvents='none'});t.classList.add('open');document.body.classList.add('hbqr-lock');if(t.__qr&&t.__qr.__open)t.__qr.__open();setTimeout(function(){var f=t.querySelector(qrStore().st.players.length?'[data-qrn-close]':'[data-qrn-player]');if(f)f.focus()},0)}
/* The home map asks the server for "the" Quick Round layout with no id. While this device shows its own round, that request names the round, so the map follows it and not another live round. */
function qrLayoutShim(){var X=window.XMLHttpRequest;if(!X||X.prototype.__hbqr)return;X.prototype.__hbqr=1;var o=X.prototype.open,sd=X.prototype.send;
 X.prototype.open=function(m,u){this.__hbqrL=/\/rest\/v1\/rpc\/hbnf_quick_round_layout(\?|$)/.test(String(u||''));return o.apply(this,arguments)};
 X.prototype.send=function(b){if(this.__hbqrL&&(b==null||b==='{}')){var S=qrStore();if(S.shown()&&S.st.id)b=JSON.stringify({p_id:S.st.id})}return sd.call(this,b)}}
function liveTab(){var info=null,tab='live',key='',busy=false,at=0,lastMap='',tabs,box,mapbox,card,mirrored=false,startEl=null,startWidget=null;qrLayoutShim();
 var QS=qrStore(),qsOrder=null,qsKey='',qsFin=0;var st=document.createElement('style');st.textContent=LCSS+'.hbqs{color:#f4e9d6;font:16px/1.2 Cabin,"Avenir Next",Avenir,Arial,sans-serif}.hbqs button{min-height:44px;border:1px solid rgba(174,187,139,.45);border-radius:10px;background:#292119;color:#f4e9d6;font:700 16px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;cursor:pointer;touch-action:manipulation}.hbqs button:disabled{opacity:.35;cursor:default}.hbqs-nav{display:grid;grid-template-columns:52px minmax(0,1fr) 52px;gap:8px;align-items:center;padding:4px 4px 8px}.hbqs-nav>button{font-size:26px}.hbqs-nav>button.ready{background:#58633e;border-color:#c2d08b}.hbqs-hole{text-align:center;min-width:0}.hbqs-hole b{display:block;font-size:22px}.hbqs-hole small{display:block;margin-top:3px;color:#cbbf9f;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hbqs-dots{display:flex;gap:5px;overflow-x:auto;padding:0 4px 10px;scrollbar-width:none}.hbqs-dots::-webkit-scrollbar{display:none}.hbqs .hbqs-dots button{flex:0 0 34px;min-height:34px;padding:0;border-radius:17px;font-size:14px;color:#cbbf9f}.hbqs .hbqs-dots button.done{background:#3d4230;color:#f4e9d6}.hbqs .hbqs-dots button[aria-current]{background:#58633e;border-color:#c2d08b;color:#f4e9d6}.hbqs-row{display:grid;grid-template-columns:30px minmax(0,1fr) auto 48px;gap:8px;align-items:center;padding:8px 4px;border-top:1px solid rgba(174,187,139,.22)}.hbqs-row .rk{color:#b9d08f;font-size:18px;text-align:center}.hbqs-row .nm{min-width:0}.hbqs-row .nm b{display:block;font-size:18px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hbqs-row .nm small{display:block;margin-top:2px;color:#cbbf9f;font-size:13px}.hbqs-row .sc{text-align:right;font-size:20px;font-weight:700}.hbqs-row .sc.neg{color:#b9d08f}.hbqs-row .sc.pos{color:#e7b48f}.hbqs-step{display:grid;grid-template-columns:44px 48px 44px;gap:4px}.hbqs .hbqs-step button{padding:0;font-size:22px}.hbqs .hbqs-step .v{background:#1c1710;font-size:22px}.hbqs .hbqs-step .v.blank{color:#7d7563;font-weight:400}.hbqs-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 4px 2px}.hbqs .hbqs-act .ready{background:#58633e;border-color:#c2d08b}.hbqs .hbqs-act .armed{background:#6a3f24;border-color:#c77c45}@media(max-width:360px){.hbqs-row{grid-template-columns:24px minmax(0,1fr) auto 40px;gap:6px}.hbqs-step{grid-template-columns:40px 44px 40px}}'+'#hbqr-side{position:fixed;right:0;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:139;writing-mode:vertical-rl;border:1px solid rgba(174,187,139,.55);border-right:0;border-radius:14px 0 0 14px;background:#292119;color:#f4e9d6;padding:14px 9px;font:700 15px/1 Cabin,"Avenir Next",Avenir,Arial,sans-serif;box-shadow:-5px 0 18px #0005;cursor:pointer}/* bottom-anchored, not vertically centered: the map own Expand/recenter controls live in the upper half of the page and a centered tab could land on top of them */@media(max-height:600px){#hbqr-side{bottom:calc(8px + env(safe-area-inset-bottom,0px))}}';document.head.appendChild(st);var side=document.createElement('button');side.id='hbqr-side';side.type='button';side.textContent='Quick Round';side.setAttribute('aria-label','Open Quick Round');side.onclick=qrTrayOpen;document.body.appendChild(side);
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
 /* Glow: the board gives one row per team with a real "thru" (holes completed), unlike the matrix feed's single
    shared hole number. Match the signed-in player's own team by name and default the map to that team's hole. */
 function glowHole(rows){var me='';try{me=String(localStorage.getItem('hbme_name')||'').toLowerCase()}catch(e){}if(!me||!rows||!rows.length)return null;
  var mine=rows.filter(function(r){return String(r.name||'').split(/\s*[&\/]\s*/).some(function(n){return n.trim().toLowerCase()===me})})[0];
  if(!mine)return null;var thru=mine.thru==='F'?18:(+mine.thru||0);return{cur:Math.min(17,thru),fin:thru>=18}}
 /* Same purpose as glowHole() above but reads the real layout-indexed accepted score
    slots (hbnf_glow_live_slots_v1) instead of the external board worker's "thru" count,
    so a shotgun-start team's next hole is correct from the first card, not just once
    everyone happens to be back near hole 1. Returns null (never a guess) when there is
    no slot feed, the viewer's team is not in it, or holemap.js is not loaded yet; the
    caller falls back to the thru-based glowHole() above in every such case. */
 function glowHoleFromSlots(sl){var me='';try{me=String(localStorage.getItem('hbme_name')||'').toLowerCase()}catch(e){}
  if(!me||!sl||!sl.active||!sl.teams||!sl.teams.length)return null;
  var mine=sl.teams.filter(function(t){return String(t.nm||'').split(/\s*[&\/]\s*/).some(function(n){return n.trim().toLowerCase()===me})})[0];
  if(!mine)return null;var M=window.HoleMap;if(!M||!M.scoreProgress)return null;
  var p=M.scoreProgress(mine.scores,sl.n);
  if(p.state==='finished')return{cur:17,fin:true};
  if(p.state==='next-score-slot')return{cur:Math.min(17,p.next),fin:false};
  return null}
 function fetchLive(done){rpc('hbnf_oneoff_status',function(s){if(!s)return done();rpc('hbnf_matrix_feed_v2',function(f){if(!f)return done();
   var one=!!(s.active&&s.event_id),glow=!one&&f.active&&f.label==='GLOW'&&!/^oneoff-/.test(f.revision||''),quick=!one&&!glow&&f.active&&/^quickround-/.test(f.revision||''),
    ev=one?s.event_id:glow?window.HBMapEV&&window.HBMapEV[today()]:quick?'quick:live:'+(f.holes||0):'';
   if(!ev)return done(null);
   var p=parse(one&&!/^oneoff-/.test(f.revision||'')?null:f);
   function withSlots(sl,rows){var list=rows||p.rows.map(function(r){r.thru=one?s.min_holes|0:0;return r});
    var nh=one?nextHole(s):(glow?(glowHoleFromSlots(sl)||(rows?glowHole(rows):null)):null),cur=nh?nh.cur:p.hole?p.hole-1:-1,fin=nh?nh.fin:!p.hole;
    var o={key:ev+(one?':'+s.id:''),ev:ev,quick:quick,glow:/glow/i.test(ev),cur:fin?-1:cur,fin:fin,rows:list,fetched:one?s.last_fetch_at:null,err:one&&s.last_error,
     cards:glow&&sl&&sl.active?{n:sl.n,teams:sl.teams}:null,tags:info&&info.key===ev+':'+s.id?info.tags:'',payout:info&&info.key===ev+(one?':'+s.id:'')?info.payout:null};
    function withPayout(){if(one&&s.tag_round)return rpc('hbnf_oneoff_tag_projection',function(t){if(t&&t.length)o.tags='Tags: '+t.map(function(x){return x.name+' '+x.from+' to '+x.to}).join(', ');done(o)});done(o)}
    if(!glow)return withPayout();
    rpc('hbnf_glow_payout_v1',function(pay){if(pay&&pay.active&&pay.started)o.payout=pay;withPayout()})}
   if(!glow)return board(ev,function(rows){withSlots(null,rows)});
   rpc('hbnf_glow_live_slots_v1',function(sl){board(ev,function(rows){withSlots(sl,rows)})})})})}
 /* the map gets the same rules as on the home page */
 function mirror(){if(mirrored)return;var add=[];function walk(rules,media){[].forEach.call(rules,function(r){if(r.cssRules&&r.media)return walk(r.cssRules,r.media.mediaText);
   if(r.selectorText&&r.selectorText.indexOf('#main')>=0&&r.selectorText.indexOf('.hmp')>=0){var sel=r.selectorText.split(',').filter(function(q){return q.indexOf('#main')>=0&&q.indexOf('.hmp')>=0}).join(',').replace(/#main(\.[\w-]+)*/g,'#hblmap');var t=sel+'{'+r.style.cssText+'}';add.push(media?'@media '+media+'{'+t+'}':t)}})}
  [].forEach.call(document.styleSheets,function(h){try{walk(h.cssRules)}catch(e){}});if(!add.length)return;mirrored=true;var m=document.createElement('style');m.textContent=add.join('\n');document.head.appendChild(m)}
 function build(){var m=document.querySelector('main.wrap'),sta=document.getElementById('status');if(!m||!sta)return false;if(tabs&&tabs.isConnected)return true;
  tabs=document.createElement('div');tabs.id='hbltabs';tabs.setAttribute('role','tablist');
  [['live','<i></i>Live'],['home','Home']].forEach(function(t){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('data-t',t[0]);b.innerHTML=t[1];b.onclick=function(){tab=t[0];draw();window.dispatchEvent(new Event('resize'))};tabs.appendChild(b)});
  box=document.createElement('div');box.id='hbl';mapbox=document.createElement('div');mapbox.id='hblmap';card=document.createElement('div');card.className='card';card.addEventListener('click',qsTap);box.appendChild(mapbox);box.appendChild(card);
  sta.parentNode.insertBefore(tabs,sta.nextSibling);sta.parentNode.insertBefore(box,tabs.nextSibling);return true}
 /* The home page puts any removed .hmp back into #main; only the map in use may stay (a dead copy squeezes the real one), so drop its class before removing it. */
 function sweep(){var M=window.HoleMap;if(!M||!M.P)return;var a=document.querySelectorAll('.hmp');for(var i=a.length-1;i>=0;i--)if(a[i]!==M.P.w&&a[i].parentNode){a[i].className='hmp-dead';a[i].parentNode.removeChild(a[i])}}
 new MutationObserver(sweep).observe(document.body,{childList:true,subtree:true});
 function own(){var M=window.HoleMap;return !!(M&&M.P&&M.P.card===mapbox)}
 function mapOff(){lastMap='';if(!own())return;if(HoleMap.exp&&HoleMap.full)HoleMap.full(false);if(window.HBMapRelease)HBMapRelease()}
 function mapOn(){var M=window.HoleMap;if(!M||!M.attach||!window.HBMapRelease)return;mirror();
  if(!own()){if(document.querySelector('.hbp'))return;window.HBMapLock=1;if(M.P){try{M.P.w.remove()}catch(e){}M.P=null}M.ev='';M.L=null;M.sel=-1;M.exp=false;M.man=false;M.attach(mapbox,null,{layers:false});lastMap=''}
  window.HBMapLock=1;var k=[info.ev,info.cur,info.fin,info.cards?JSON.stringify(info.cards):''].join('|');if(k===lastMap)return;lastMap=k;M.sync({active:true,done:info.fin,event:info.ev,glow:info.glow,cur:info.cur,live:!!info.cards,cards:info.cards})}
 function ago(t){var s=Math.max(0,Math.round((Date.now()-Date.parse(t))/1000));return s<90?'':Math.round(s/60)+' min ago'}
 /* This device's Quick Round turns the live card into its scorecard: the current hole, a score for each player, running totals against par. */
 function qsHash(x){var h=0;for(var i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return(h>>>0).toString(36)}
 function localInfo(){var st=QS.st,n=st.holes.length,cur=Math.max(0,Math.min(n-1,st.cur|0)),M=QS.model,m=0,i,h;
  /* the server layout keeps only holes with both a tee and a basket, so the map counts those */
  for(i=0;i<cur;i++){h=st.holes[i];if(QS.ref(h,'tee')&&QS.ref(h,'bsk'))m++}h=st.holes[cur];
  return{key:'quick:local:'+(st.id||st.started||0)+(st.edit?':e':''),ev:st.id&&QS.pushed?'quick:'+st.id+':'+qsHash(QS.pushed):'',quick:true,local:true,glow:false,cur:QS.ref(h,'tee')&&QS.ref(h,'bsk')?m:-1,fin:false,rows:[],cards:null}}
 function qsDraw(){var st=QS.st,n=st.holes.length,cur=Math.max(0,Math.min(n-1,st.cur|0)),h=st.holes[cur],par=+h.par||3,M=QS.model,a=QS.ref(h,'tee'),b=QS.ref(h,'bsk'),ft=a&&b?QRM.feet(a,b):0,rows=QRM.standings(st),by={},done=QRM.holeDone(st,cur),all=st.holes.every(function(_,i){return QRM.holeDone(st,i)}),k=cur+':'+done+':'+st.players.join('|');
  rows.forEach(function(r){by[r.name]=r});
  /* rows keep their order while a hole is being scored and re-sort, leader first, when it is complete or the hole changes */
  if(k!==qsKey||!qsOrder){qsKey=k;qsOrder=rows.map(function(r){return r.name})}
  var x='<div class="hbqs"><div class="hbqs-nav"><button type="button" data-qs-go="'+(cur-1)+'" aria-label="Previous hole"'+(cur?'':' disabled')+'>&lsaquo;</button><div class="hbqs-hole" aria-live="polite"><b>Hole '+(cur+1)+'</b><small>'+esc((a&&b?a.label+' to '+b.label+' · ':'')+'Par '+par+(ft?' · '+ft+' ft':''))+'</small></div><button type="button" data-qs-go="'+(cur+1)+'" aria-label="Next hole"'+(cur<n-1?'':' disabled')+(done&&cur<n-1?' class="ready"':'')+'>&rsaquo;</button></div>'
   +'<div class="hbqs-dots" role="group" aria-label="Holes">'+st.holes.map(function(_,i){return '<button type="button" data-qs-go="'+i+'" aria-label="Hole '+(i+1)+'"'+(i===cur?' aria-current="true"':'')+(QRM.holeDone(st,i)?' class="done"':'')+'>'+(i+1)+'</button>'}).join('')+'</div>'
   +qsOrder.filter(function(p){return by[p]}).map(function(p){var r=by[p],v=QRM.score(st,cur,p),e=esc(p);return '<div class="hbqs-row"><span class="rk">'+(r.rank?(r.tie?'T':'')+r.rank:'')+'</span><span class="nm"><b>'+e+'</b><small>'+(r.thru?(r.thru===n?'Final':'thru '+r.thru):'&nbsp;')+'</small></span><span class="hbqs-step"><button type="button" data-qs-d="-1" data-qs-p="'+e+'" aria-label="'+e+' one less">&minus;</button><button type="button" class="v'+(v==null?' blank':'')+'" data-qs-d="0" data-qs-p="'+e+'" aria-label="'+e+(v==null?' par':' '+v)+'">'+(v==null?par:v)+'</button><button type="button" data-qs-d="1" data-qs-p="'+e+'" aria-label="'+e+' one more">+</button></span><span class="sc'+(r.rel<0?' neg':r.rel>0?' pos':'')+'">'+HBBoard.rel(r.rel)+'</span></div>'}).join('')
   +'<div class="hbqs-act"><button type="button" data-qs-edit>Edit round</button>'+(st.edit?'<button type="button" data-qs-done>Done</button>':'<button type="button" data-qs-fin'+(qsFin?' class="armed"':all?' class="ready"':'')+'>'+(qsFin?'Confirm finish':'Finish round')+'</button>')+'</div></div>';
  if(card.__h===x)return;card.__h=x;card.innerHTML=x}
 function qsTap(e){if(!info||!info.local)return;var b=e.target.closest&&e.target.closest('button');if(!b||!card.contains(b))return;var d=b.dataset,st=QS.st;
  if('qsGo' in d){qsFin=0;QS.setCur(+d.qsGo);return}
  if('qsD' in d){qsFin=0;var cur=st.cur|0,par=+st.holes[cur].par||3,v=QRM.score(st,cur,d.qsP),dd=+d.qsD,nv=dd===0?(v==null?par:v):(v==null?par:v)+dd;QS.setScore(cur,d.qsP,nv<1?null:nv);return}
  if('qsEdit' in d){qsFin=0;draw();qrTrayOpen();return}
  if('qsDone' in d){b.disabled=true;QS.close(st.status);return}
  if('qsFin' in d){if(!qsFin){qsFin=Date.now();draw();setTimeout(function(){if(qsFin&&Date.now()-qsFin>=4000){qsFin=0;draw()}},4100);return}qsFin=0;b.disabled=true;QS.finish()}}
 function list(){if(info.local)return qsDraw();var head=info.err?'UDisc problem':info.fin?'Final':info.cur>=0?'Live, hole '+(info.cur+1):'Live';if(info.fetched&&ago(info.fetched))head+=', '+ago(info.fetched);
  var pay=info.payout,payTxt='';
  if(pay){var lead=(pay.leaders||[]).join(', ');payTxt=(pay.locked&&lead?esc(lead)+' $'+pay.perWinner:'Pool $'+pay.pool)+' &middot; Ace $'+pay.acePot}
  var h='<div class="hblv">'+HBBoard.head(head,'Par','')+(info.rows.length?info.rows.map(function(r){return HBBoard.row({style:'cursor:default',rank:r.rk||'',tie:r.tie,names:String(r.name).split(/\s*[&\/]\s*/),sub:r.thru==='F'||+r.thru>=18?'Final':'thru '+(r.thru||0),score:r.sc})}).join(''):HBBoard.row({style:'cursor:default',rank:'',names:['Waiting for scores'],text:''}))+'</div>'+(payTxt?'<p class="hbl-payout">'+payTxt+'</p>':'')+(info.tags?'<p class="hbl-tags">'+esc(info.tags)+'</p>':'');
  if(info.quick)h+='<p class="hbl-actions"><button class="hbl-edit" type="button" data-hbqr-open>Open Quick Round</button></p>';
  if(card.__h===h)return;card.__h=h;card.innerHTML=h;if(info.rows.length)[].forEach.call(card.querySelectorAll('.nm b'),function(b){b.innerHTML=b.textContent.split(' & ').map(function(n){return'<span class="hbp-n" data-hbp-name="'+esc(n)+'">'+esc(n)+'</span>'}).join(' &amp; ')});var qb=card.querySelector('[data-hbqr-open]');if(qb)qb.onclick=qrTrayOpen}
 function draw(){var away=/^#(stats|tags|p\/)/.test(location.hash);
  if(!window.HBBoard){return}
  if(!info){if(tabs&&tabs.isConnected){mapOff();tabs.style.display='none';document.body.classList.remove('hbl-on')}return}
  if(!build())return;var show=!away&&tab==='live';tabs.style.display=away?'none':'';
  [].forEach.call(tabs.children,function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-t')===tab))});
  if(document.body.classList.contains('hbl-on')!==show)document.body.classList.toggle('hbl-on',show);
  if(show){list();mapOn()}else mapOff()}
 function poll(){QS.tick();if(QS.shown()){QS.load();var o=localInfo();if(!info||info.key!==o.key){tab='live';qsOrder=null}key=o.key;info=o;draw();return}if(info&&info.local){info=null;key='';at=0;if(card){card.__h='';card.innerHTML=''}}
  draw();if(busy||document.hidden||Date.now()-at<(info?10000:30000))return;busy=true;at=Date.now();
  fetchLive(function(o){busy=false;if(o===undefined||QS.shown())return;if(o&&o.key!==key){key=o.key;tab='live'}info=o;draw()})}
 window.addEventListener('hashchange',draw);window.addEventListener('hbqr:finished',function(){at=0;poll()});window.addEventListener('hbqr:change',function(){if(QS.shown()||info&&info.local)poll()});document.addEventListener('visibilitychange',function(){if(!document.hidden){at=0;poll()}});poll();setInterval(poll,2000)}
function start(){home();cartTab();refresh();tab();window.addEventListener('hashchange',tab);rpc('arcade_live_names',{}).then(function(a){live=a||[];liveNudge()}).catch(function(){});
 new MutationObserver(function(){nudge()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 sitesButton();var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;mark();sitesButton()},600)}).observe(document.body,{childList:true,subtree:true})}
window.HBMe={sites:sites,device:device,refresh:function(){load()},profile:state,ready:function(f){if(resolved)f(state());else readyQ.push(f)},on:function(f){subs.push(f)},set:set,guest:setGuest,pick:pick,names:names,nudge:nudge};
window.addEventListener('storage',function(e){if(e.key==='hbme_name'||e.key==='hbme_guest'){NAME=ls('hbme_name');guest=!NAME&&!!ls('hbme_guest');load();emit()}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
