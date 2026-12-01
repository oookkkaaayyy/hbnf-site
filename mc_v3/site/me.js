/* View-only personalization (SPEC_20261201). Grants nothing: it only chooses which public data to show.
   Identity = the arcade device record. A featured player (never played) is local only and never used for scoring. */
(function(){
if(window.HBMe||document.documentElement.classList.contains('is-embedded'))return;
var SBU='https://phcpbvuqibyarpfrftgx.supabase.co',SBK='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC';
var web=/(^|\.)hbnightflyers\.com$/.test(location.hostname)&&!/^(control|round)\./.test(location.hostname),G=window.HBMeTest;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function jget(k){try{return JSON.parse(ls(k)||'null')}catch(e){return null}}
function rpc(fn,body){return fetch(SBU+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify(body||{}),cache:'no-store'}).then(function(r){if(!r.ok)throw Error('x');return r.json()})}
function newDev(){return'd'+Math.random().toString(36).slice(2,12)+Date.now().toString(36)}
var DEV=null,waiting=[];
function device(cb){if(DEV)return cb(DEV);waiting.push(cb);if(waiting.length>1)return;
 var local=ls('hbnfd');if(local&&local.length<8)local=null;
 function done(d){DEV=d||local||newDev();ls('hbnfd',DEV);waiting.splice(0).forEach(function(f){f(DEV)})}
 if(!(web||G))return done();
 var t=setTimeout(function(){t=0;done()},2500);
 fetch('/arcade/id',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'text/plain'},body:local||newDev()}).then(function(r){return r.json()}).then(function(j){if(t){clearTimeout(t);done(j&&j.d)}}).catch(function(){if(t){clearTimeout(t);done()}})}
var NAME=null,known=false,live=[],el=null,card=null;
function norm(s){return String(s||'').replace(/\s+/g,' ').trim().toLowerCase()}
function featured(){var f=jget('hbme_feat');return f&&f.on?f.on:null}
function shown(){return NAME||featured()}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var CSS='.hbme{display:flex;align-items:center;justify-content:center;gap:.2em .8em;flex-wrap:wrap;box-sizing:border-box;max-width:100%;font:700 13px/1.25 Cabin,"Avenir Next",Avenir,Arial,sans-serif;color:#dccfb6;background:#22160d;border:1px solid #4a301f;border-radius:999px;padding:4px 12px;font-variant-numeric:tabular-nums}.hbme a{color:inherit;text-decoration:none;display:inline-flex;gap:.2em .8em;flex-wrap:wrap;justify-content:center;align-items:center;min-height:40px;min-width:0}.hbme i{font-style:normal;color:#b8a488;font-weight:600;white-space:nowrap}.hbme button{border:0;background:none;color:#b8a488;font:inherit;font-size:16px;min-width:40px;min-height:32px;padding:0;cursor:pointer}.hbme-sub.hbme-sub{display:flex!important;gap:0 .7em;align-items:center;white-space:nowrap;overflow:hidden;min-width:0;text-transform:none!important;letter-spacing:0!important;font-size:12px!important;font-variant-numeric:tabular-nums}.hbme-sub b{font:inherit;font-weight:800;color:#dccfb6;min-width:0;overflow:hidden;text-overflow:ellipsis}.hbme-sub i{font-style:normal;color:#b8a488}.hbme-sub button{border:0;background:none;color:#b8a488;font:inherit;font-size:16px;line-height:1;padding:12px;margin:-12px -6px;cursor:pointer;flex:none}.hbme-ask{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:100000;width:max-content;max-width:calc(100% - 24px)}.hbme-ask button{min-height:44px;min-width:56px;color:#dccfb6;border:1px solid #4a301f;border-radius:999px;font-size:14px}.hbp-n.hbme-own{text-decoration:underline;text-decoration-color:#8e9b6c;text-decoration-thickness:2px;text-underline-offset:3px}';
function style(){if(document.getElementById('hbme-css'))return;var s=document.createElement('style');s.id='hbme-css';s.textContent=CSS;document.head.appendChild(s)}
function sign(n){return n===0?'E':n>0?'+'+n:String(n)}
function paint(){
 var n=shown(),slot=document.getElementById('hbme-slot'),sub=slot?null:document.querySelector('header.top .brand span');
 if(!n||!card){if(sub&&sub.getAttribute('data-hbme-orig')!==null){sub.textContent=sub.getAttribute('data-hbme-orig');sub.removeAttribute('data-hbme-orig');sub.classList.remove('hbme-sub')}if(el&&el!==sub&&el.parentNode)el.parentNode.removeChild(el);el=null;return mark()}
 if(!slot&&!sub)return mark();style();
 var p=[];if(card.rank)p.push('<i>Rank '+(+card.rank)+'</i>');if(card.tag!=null)p.push('<i>Tag '+(+card.tag)+'</i>');
 if(card.best!=null)p.push('<i>Best '+sign(+card.best)+'</i>');else if(card.arcade)p.push('<i>'+esc(card.arcade.game.charAt(0).toUpperCase()+card.arcade.game.slice(1))+' '+(+card.arcade.score)+'</i>');
 var x=NAME?'':'<button type="button" aria-label="Clear">×</button>';
 if(sub){ /* replaces the header subtitle, so nothing moves down */
  if(sub.getAttribute('data-hbme-orig')===null)sub.setAttribute('data-hbme-orig',sub.textContent);sub.classList.add('hbme-sub');
  sub.innerHTML='<b data-hbme="1" data-hbp-name="'+esc(card.name)+'">'+esc(card.name)+'</b>'+p.join('')+x;el=sub}
 else{if(!el){el=document.createElement('div');el.className='hbme';slot.appendChild(el)}
  var href=web||G?(/^arcade\./.test(location.hostname)?'https://hbnightflyers.com':'')+'/?player='+encodeURIComponent(card.name):(/\/(round|play)\//.test(location.pathname)?'../':'')+'stats/index.html#p/'+encodeURIComponent(card.name);
  el.innerHTML='<a href="'+href+'" data-hbme="1"><b>'+esc(card.name)+'</b>'+p.join('')+'</a>'+x}
 if(slot&&/hbme-line/.test(slot.className)){el.style.display='';var l=el.querySelector('a'),it;while(l.scrollWidth>l.clientWidth&&(it=l.querySelectorAll('i')).length)l.removeChild(it[it.length-1]);if(l.scrollWidth>l.clientWidth)el.style.display='none'} /* keep only what fits */
 if(sub){var si;while(el.scrollWidth>el.clientWidth+6&&(si=el.querySelectorAll('i')).length)el.removeChild(si[si.length-1])}
 var k=el.querySelector('button');if(k)k.onclick=function(e){e.preventDefault();e.stopPropagation();var f=jget('hbme_feat')||{};f.off=1;f.on=null;ls('hbme_feat',JSON.stringify(f));card=null;paint()};mark()}
function mark(){var n=norm(shown()),a=document.querySelectorAll('[data-hbp-name]'),i;for(i=0;i<a.length;i++){var on=!!n&&norm(a[i].getAttribute('data-hbp-name'))===n;if(a[i].classList.contains('hbme-own')!==on)a[i].classList.toggle('hbme-own')}}
function load(){var n=shown();if(!n){card=null;return paint()}var c=jget('hbme_card');if(c&&norm(c.q)===norm(n)){card=c.c;paint()}
 rpc('arcade_card',{p_name:n}).then(function(j){if(norm(shown())!==norm(n))return;card=j;ls('hbme_card',JSON.stringify({q:n,c:j}));paint()}).catch(function(){})}
function refresh(){device(function(d){rpc('arcade_me',{p_device:d}).then(function(r){known=true;var p=r&&r.player;NAME=p?(p.hbnf_name||p.name):null;ls('hbme_name',NAME);load()}).catch(function(){NAME=ls('hbme_name');load()})})}
/* live round: tapping your own name among the active players sets it. One yes/no, asked once per name. */
function claim(n){device(function(d){rpc('arcade_register',{p_device:d,p_name:n}).then(function(){refresh()}).catch(function(){})})}
function ask(n){var no=jget('hbme_no')||[];if(no.indexOf(norm(n))>=0||document.querySelector('.hbme-ask'))return;style();
 var b=document.createElement('div');b.className='hbme hbme-ask';b.innerHTML='<b>Playing as '+esc(n)+'?</b><button type="button">Yes</button><button type="button">No</button>';document.body.appendChild(b);
 var k=b.querySelectorAll('button');function off(){if(b.parentNode)b.parentNode.removeChild(b)}
 k[0].onclick=function(e){e.stopPropagation();off();claim(n)};k[1].onclick=function(e){e.stopPropagation();off();no.push(norm(n));ls('hbme_no',JSON.stringify(no.slice(-30)))};setTimeout(off,15000)}
/* never played: repeated opens of one profile quietly feature that player */
function opened(n){if(!known||NAME||!n)return;
 if(live.some(function(x){return norm(x)===norm(n)}))ask(n);
 var f=jget('hbme_feat')||{};if(f.off)return;f.c=f.c||{};var k=norm(n),day=new Date().toDateString(),r=f.c[k]||{n:0,d:[]};r.n++;if(r.d.indexOf(day)<0)r.d.push(day);r.d=r.d.slice(-3);f.c[k]=r;
 var others=0,x;for(x in f.c)if(x!==k)others=Math.max(others,f.c[x].n);
 if(((r.n>=3&&r.d.length>=2)||r.n>=6)&&r.n>others&&f.on!==n){f.on=n;ls('hbme_feat',JSON.stringify(f));load()}else ls('hbme_feat',JSON.stringify(f))}
var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){if(card)paint()},200)});
window.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-hbp-name],a[href*="#p/"]');if(!t||t.closest('[data-hbme]'))return;
 var n=t.getAttribute('data-hbp-name');if(!n){var m=/#p\/([^/?]+)/.exec(t.getAttribute('href')||'');if(m)try{n=decodeURIComponent(m[1])}catch(_){}}opened(n)},true);
function start(){refresh();rpc('arcade_live_names',{}).then(function(a){live=a||[]}).catch(function(){});
 var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;mark()},600)}).observe(document.body,{childList:true,subtree:true})}
window.HBMe={reset:function(d,cb){DEV=d;ls('hbnfd',d);NAME=null;card=null;ls('hbme_name',null);paint();if(!(web||G))return cb();fetch('/arcade/id?reset=1',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'text/plain'},body:d}).then(cb,cb)},device:device,refresh:refresh};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
