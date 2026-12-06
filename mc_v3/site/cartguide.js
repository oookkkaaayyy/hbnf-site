/* Cart guide: one "?" in the cart header. Live status in plain words, plus the standing procedures.
   Polls only while the panel is open. iOS 12 safe: no flex gap, no inset, no :has, no clamp. */
(function(){
var H=location.hostname,OPAL=(H==='192.168.77.1'||H==='control.hbnightflyers.com'||H==='cart.hbnightflyers.com'||H==='arcade.hbnightflyers.com');
var EL=(H==='arcade.hbnightflyers.com'||location.protocol==='https:')?location.origin+'/hbnf-cart':'http://192.168.77.10';
var GB=OPAL?'/gb':(location.protocol==='http:'?'http://192.168.77.30':'');
var AX=OPAL?'/aux':(location.protocol==='http:'?'http://192.168.77.11':'');
var CSS='.gd .r{display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;align-items:baseline;padding:.34em 0;border-bottom:1px solid rgba(74,48,31,.55)}'
+'.gd .r:last-child{border-bottom:0}'
+'.gd i.d{-webkit-flex:none;flex:none;display:block;width:.6em;height:.6em;border-radius:50%;background:var(--muted);margin-right:.65em;-webkit-align-self:center;align-self:center}'
+'.gd i.d.ok{background:var(--acc)}.gd i.d.bad{background:var(--clay)}'
+'.gd b.n{-webkit-flex:1;flex:1;min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.gd span.v{-webkit-flex:none;flex:none;margin-left:.7em;color:var(--muted)}'
+'.gd span.f{-webkit-flex:0 0 100%;flex:0 0 100%;margin:.1em 0 .1em 1.25em;color:#e0956f;font-size:.86em}'
+'.gd ul{list-style:none;margin:0;padding:0}'
+'.gd ul li{padding:.3em 0;border-bottom:1px solid rgba(74,48,31,.35)}'
+'.gd ul li:last-child{border-bottom:0}'
+'.gd ul li b{font-weight:600}.gd ul li span{color:var(--muted);margin-left:.4em}'
+'#gdB.pill.gq{box-sizing:border-box;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;flex:none;font-weight:700}';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function get(u,ms){return new Promise(function(res){if(!u){res(null);return}var x=new XMLHttpRequest();x.open('GET',u,true);x.timeout=ms||2500;
 x.onload=function(){if(x.status<200||x.status>=300){res(null);return}try{res(JSON.parse(x.responseText))}catch(e){res(null)}};x.onerror=x.ontimeout=function(){res(null)};try{x.send()}catch(e){res(null)}})}
function row(state,name,value,fix){var r=el('div','r');r.appendChild(el('i','d '+state));r.appendChild(el('b','n',name));
 r.appendChild(el('span','v',value));if(fix)r.appendChild(el('span','f',fix));return r}
function build(){
 var bar=document.querySelector('header.bar');if(!bar)return null;
 var nav=bar.querySelector('.nav');if(!nav||document.getElementById('gdS'))return null;
 var st=el('style');st.textContent=CSS;document.head.appendChild(st);
 var b=el('button','pill gq','?');b.type='button';b.id='gdB';b.setAttribute('aria-label','Status and help');nav.appendChild(b);
 var sh=el('div','sheet');sh.id='gdS';
 var sp=el('div','sp gd');sp.setAttribute('data-title','Status');
 var h1=el('div','hd','Cart');sp.appendChild(h1);
 var list=el('div');list.id='gdL';sp.appendChild(list);
 var h2=el('div','hd','How to');sp.appendChild(h2);
 var ul=el('ul');
 [['Connect a controller','press Home. First time, hold Home until it buzzes'],
  ['Swap players','tap the two circles in Arcade'],
  ['Leave a game','press Home'],
  ['Turn everything off','All off, top of this screen'],
  ['UV dim or flickering','check the wiring and UV status']].forEach(function(p){
   var li=el('li');li.appendChild(el('b',null,p[0]));li.appendChild(el('span',null,p[1]));ul.appendChild(li)});
 sp.appendChild(ul);sh.appendChild(sp);document.body.appendChild(sh);
 if(window.Sheets&&window.Sheets.wire)window.Sheets.wire(sh);
 b.onclick=function(){sh.classList.add('open')};
 var cn=document.getElementById('conn');if(cn&&cn.tagName!=='BUTTON')cn.style.cursor='pointer',cn.onclick=function(){sh.classList.add('open')};
 return {sh:sh,list:list};
}
function paint(list,cart,gb,aux){
 var f=document.createDocumentFragment();
 if(!cart||!cart.HBNF){f.appendChild(row('bad','Cart','Not reachable','Check the cart is on and you are on HBNF-Cart Wi-Fi.'));
  list.innerHTML='';list.appendChild(f);return}
 var h=cart.HBNF||{},off=!!h.allOff,mb=h.matrixBrightness|0,ab=h.auxBrightness|0;
 f.appendChild(row('ok','Cart','Connected'));
 f.appendChild(row(off||!mb?'':'ok','Matrix',off?'All off':(mb?'On':'Off')));
 f.appendChild(row(off||!ab?'':'ok','Underglow',off?'All off':(ab?'On':'Off')));
 var uv=h.uv||{},rm=(uv.rim||{}).mode,bm=(uv.bar||{}).mode,lit=[];
 if(rm&&rm!=='off')lit.push('rim');if(bm&&bm!=='off')lit.push('bar');
 if(aux===null)f.appendChild(row('bad','UV lights','Not responding','Check the UV controller connection and power.'));
 else if(!lit.length)f.appendChild(row('','UV lights','Off'));
 else f.appendChild(row('ok','UV lights',lit.length===2?'Both on':(lit[0]==='rim'?'Rim on':'Bar on')));
 if(!gb||!Array.isArray(gb.c))f.appendChild(row('bad','Controllers','Box not responding','Check the controller box connection and power.'));
 else{var c=gb.c||[0,0],n=(c[0]?1:0)+(c[1]?1:0);
  if(!n)f.appendChild(row('','Controllers','None on','Press Home on a controller.'));
  else f.appendChild(row(gb.cart?'ok':'bad','Controllers',n===2?'Both on':'One on',gb.cart?'':'Connected, but not reaching the cart. Restart the cart.'));}
 list.innerHTML='';list.appendChild(f);
}
function start(){
 var g=build();if(!g)return;var t=0;
 function tick(){Promise.all([get(EL+'/json/state'),get(GB?GB+'/s':'',2000),get(AX?AX+'/json/info':'',2000)])
  .then(function(a){if(g.sh.classList.contains('open'))paint(g.list,a[0],a[1],a[2])})}
 new MutationObserver(function(){
  if(g.sh.classList.contains('open')){if(!t){tick();t=setInterval(tick,5000)}}
  else if(t){clearInterval(t);t=0}
 }).observe(g.sh,{attributes:true,attributeFilter:['class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
