/* HBProfile: player stats card with drill-down (stat -> rounds -> hole-by-hole), share card. Works on any HBNF page. */
(function(root){
var H=root.HBStats,M=null,stack=[],ov=null,OPT={base:"",scorecard:function(d){return"glow.html?week="+d+"#scoringPage"},skinsCard:function(d){return"skins.html?week="+d}};
var CSS='.hbp{position:fixed;inset:0;z-index:99999;background:rgba(8,5,3,.72);display:flex;align-items:flex-end;justify-content:center;font-family:inherit;-webkit-font-smoothing:antialiased}'+
'.hbp *{box-sizing:border-box}.hbp-box{position:relative;width:100%;max-width:760px;height:94%;background:var(--hbp-bg,#150d07);color:var(--hbp-text,#f3e9dc);border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -10px 40px rgba(0,0,0,.5);border:1px solid var(--hbp-line,rgba(255,255,255,.12))}'+
'@media(min-width:800px){.hbp{align-items:center}.hbp-box{height:90%;border-radius:22px}}'+
'.hbp-top{display:flex;align-items:center;gap:.5em;padding:calc(.7em + 4px) .9em .6em;border-bottom:1px solid var(--hbp-line,rgba(255,255,255,.12));flex:none}.hbp-top b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.05em}'+
'.hbp-btn{border:1px solid var(--hbp-line,rgba(255,255,255,.18));background:var(--hbp-raised,rgba(255,255,255,.07));color:inherit;border-radius:999px;height:2.4em;min-width:2.4em;padding:0 .9em;font:inherit;font-weight:700;font-size:.9em;cursor:pointer;white-space:nowrap}.hbp-btn.pri{background:var(--hbp-acc,#c9a45c);color:#150d07;border-color:transparent}'+
'.hbp-body{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:.9em .9em 2em;display:flex;flex-direction:column;gap:1em}'+
'.hbp-hero{display:flex;gap:.9em;align-items:center;padding:1em;border-radius:18px;background:linear-gradient(135deg,var(--hbp-acc2,#3b2a17),var(--hbp-raised,#241608));border:1px solid var(--hbp-line,rgba(255,255,255,.12))}'+
'.hbp-av{all:unset;box-sizing:border-box;flex:none;position:relative;width:5.4em;height:5.4em;border-radius:50%;background:#0e0804;border:2px solid var(--hbp-acc,#c9a45c);cursor:pointer}.hbp-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}.hbp-av .ed{position:absolute;right:0;bottom:0;width:1.9em;height:1.9em;border-radius:50%;background:var(--hbp-acc,#c9a45c);color:#150d07;display:grid;place-items:center;border:2px solid var(--hbp-bg,#150d07)}.hbp-av .ed svg{width:1em;height:1em}.hbp-av:active{filter:brightness(1.15)}.hbp-lnk{all:unset;cursor:pointer;font-size:.8em;opacity:.7;text-decoration:underline;text-underline-offset:2px}.hbp-lnk:active{opacity:1}.hbp-lnk[hidden]{display:none}.hbp-avs{font-size:.78em;opacity:.75;margin-top:.3em;min-height:1.2em}.hbp-hero h2{margin:0;font-size:1.55em;line-height:1.1;letter-spacing:-.02em}.hbp-tag{opacity:.7;font-size:.9em;margin-top:.15em}.hbp-chips{display:flex;flex-wrap:wrap;gap:.35em;margin-top:.5em}.hbp-chip{font-size:max(.78em,11.5px);font-weight:700;padding:.25em .7em;border-radius:999px;background:rgba(255,255,255,.1)}'+
'.hbp-btn{min-height:44px;min-width:44px}.hbp-btn[data-act=close]{position:relative;flex:none;width:44px;height:44px;padding:0;line-height:1;border-radius:50%}.hbp-btn[data-act=close] svg{position:absolute;display:block;top:50%;left:50%;width:18px;height:18px;margin:-9px 0 0 -9px}.hbp-tb th{font-size:max(.72em,11px)}.hbp th{font-size:max(.78em,11px)}.hbp h3{margin:.2em 0 .1em;font-size:max(.78em,11px);letter-spacing:.09em;text-transform:uppercase;opacity:.65}'+
'.hbp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.6em,1fr));gap:.5em}.hbp-tile{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:.15em;padding:.75em .8em;border-radius:14px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));min-width:0}.hbp-tile:active{filter:brightness(1.2)}.hbp-tile span{font-size:max(.78em,11.5px);opacity:.8}.hbp-tile b{font-size:1.55em;letter-spacing:-.02em}.hbp-tile i{font-style:normal;font-size:max(.74em,11.5px);color:var(--hbp-acc,#c9a45c)}.hbp-tile.na{opacity:1;color:#c4b699}.hbp-tile.na b,.hbp-tile.na i,.hbp-tile.na span{color:#c4b699}'+
'.hbp-list{display:flex;flex-direction:column;gap:.35em}.hbp-row{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:1fr auto;gap:.1em .8em;align-items:center;padding:.7em .85em;border-radius:12px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));width:100%}.hbp-row:active{filter:brightness(1.2)}.hbp-row small{opacity:.65;grid-column:1}.hbp-row .v{grid-row:1/3;grid-column:2;font-weight:800;font-size:1.1em;text-align:right}.hbp-row.plain{cursor:default}'+
'.hbp-tb{width:100%;border-collapse:collapse;font-size:.95em}.hbp-tb th{font-size:max(.72em,11px);text-transform:uppercase;letter-spacing:.06em;opacity:.6;text-align:left;padding:.3em .4em}.hbp-tb td{padding:.45em .4em;border-top:1px solid var(--hbp-line,rgba(255,255,255,.1))}.hbp-tb .r{text-align:right}.hbp-tb .g{color:#8fd39a;font-weight:800}.hbp-tb .b{color:#e88a7a}.hbp-tb .e{font-weight:800}'+
'.hbp-links a.hbp-btn{display:inline-flex;align-items:center}.hbp-links{display:flex;flex-wrap:wrap;gap:.5em}.hbp-links a{color:inherit;text-decoration:none}.hbp-name{color:var(--hbp-acc,#c9a45c);cursor:pointer;font-weight:700;text-decoration:underline dotted}.hbp-note{opacity:.6;font-size:.85em}'+
'.hbp-n{cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}'+
'.hbp-tile.open{border-color:var(--hbp-acc,#c9a45c);background:var(--hbp-raised,rgba(255,255,255,.1))}'+
'.hbp-dd{border-radius:16px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-acc,#c9a45c);padding:.6em .6em .7em;display:flex;flex-direction:column;gap:.35em}.hbp-dd-h{display:flex;align-items:baseline;gap:.6em;padding:0 .3em}.hbp-dd-h b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hbp-dd-h small{opacity:.6;white-space:nowrap}'+
'.hbp-lb{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:2.2em 1fr auto;align-items:center;gap:.5em;padding:.5em .6em;border-radius:10px;width:100%;height:2.5em}.hbp-lb:active{filter:brightness(1.2)}.hbp-lb.me{background:rgba(201,164,92,.18);font-weight:800}.hbp-lb .pl{opacity:.7;font-weight:700}.hbp-lb .v{font-weight:800}.hbp-lb.gap{cursor:default;height:1.2em;opacity:.5;justify-content:center;text-align:center;grid-template-columns:1fr}'+
'.hbp-jump{flex:none;position:sticky;top:-.9em;z-index:3;display:flex;gap:.4em;overflow-x:auto;scrollbar-width:none;margin:0 -.9em;padding:.55em .9em;background:var(--hbp-bg,#150d07);border-bottom:1px solid var(--hbp-line,rgba(255,255,255,.12))}.hbp-jump::-webkit-scrollbar{display:none}.hbp-jump button{all:unset;flex:none;cursor:pointer;padding:.4em .85em;border-radius:999px;background:var(--hbp-surface,rgba(255,255,255,.08));border:1px solid var(--hbp-line,rgba(255,255,255,.16));font-size:.82em;font-weight:700;white-space:nowrap}.hbp-jump button:active{filter:brightness(1.25)}'+
'.hbp-more{position:absolute;left:0;right:0;bottom:0;height:6em;display:flex;align-items:flex-end;justify-content:center;padding-bottom:1em;background:linear-gradient(to top,var(--hbp-bg,#150d07) 25%,rgba(21,13,7,0));pointer-events:none;transition:opacity .25s;z-index:4}.hbp-more.off{opacity:0}.hbp-more button{all:unset;pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:.5em;padding:.6em 1.1em;border-radius:999px;background:var(--hbp-acc,#c9a45c);color:#150d07;font-weight:800;font-size:.92em;box-shadow:0 4px 16px rgba(0,0,0,.45)}.hbp-more.off button{pointer-events:none}.hbp-jump button{min-height:40px;display:inline-flex;align-items:center;box-sizing:border-box}.hbp-more button{min-height:44px;box-sizing:border-box}.hbp-more svg{width:1.1em;height:1.1em;animation:hbpb 1.4s ease-in-out infinite}@keyframes hbpb{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}@media(prefers-reduced-motion:reduce){.hbp-more svg{animation:none}}'+
'.hbp-dd-f{display:flex;gap:.5em;justify-content:flex-end;padding:.2em .2em 0}'+
'@media(max-width:799px){.hbp{background:var(--hbp-bg,#150d07)}.hbp-box{height:100%;border-radius:0;border:0;box-shadow:none}.hbp-top{padding-top:calc(env(safe-area-inset-top,0px) + 12px)}}';
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmtDate(d){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(d);if(!m)return d;var dt=new Date(+m[1],+m[2]-1,+m[3]);return dt.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function ord(n){var s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
/* ---------- avatars: generated flying-disc default + shared custom photos (anyone can change any photo, no login) ---------- */
var AVU="https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/player_avatars",AVK="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC",AVC={},AVP=null,DISC={};
function avKey(k){return String(k).trim().toLowerCase()}
function hash32(t){var h=2166136261;t=avKey(t);for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulb(a){return function(){a=(a+1831565813)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function drawDisc(x,cx,cy,r,key){var R=mulb(hash32(key)),hue=Math.floor(R()*360),hue2=(hue+160+Math.floor(R()*50))%360,N=8+Math.floor(R()*8),A=.13+R()*.17,P=.5+R()*.35,ph=R()*6.283,tw=R()*1.4-.7,k,i,t,a,rr;
 x.save();x.beginPath();x.arc(cx,cy,r,0,6.2832);x.clip();
 var bg=x.createRadialGradient(cx,cy,0,cx,cy,r);bg.addColorStop(0,"hsl("+hue2+",55%,22%)");bg.addColorStop(1,"hsl("+hue2+",60%,10%)");x.fillStyle=bg;x.fillRect(cx-r,cy-r,2*r,2*r);
 var g=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,"hsl("+hue+",95%,64%)");g.addColorStop(1,"hsl("+((hue+35)%360)+",90%,48%)");x.fillStyle=g;
 var S=28;for(k=0;k<N;k++){var b0=k*6.2832/N,w=3.1416/N;x.beginPath();
  for(i=0;i<=S;i++){t=.14+.86*i/S;a=b0+A*Math.sin(6.2832*t/P+ph)*3+tw*t;rr=t*r;x[i?"lineTo":"moveTo"](cx+rr*Math.cos(a),cy+rr*Math.sin(a))}
  for(i=S;i>=0;i--){t=.14+.86*i/S;a=b0+w+A*Math.sin(6.2832*t/P+ph)*3+tw*t;rr=t*r;x.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a))}
  x.closePath();x.fill()}
 x.fillStyle="hsl("+hue2+",55%,9%)";x.beginPath();x.arc(cx,cy,r*.13,0,6.2832);x.fill();
 var gl=x.createRadialGradient(cx-r*.35,cy-r*.45,0,cx-r*.35,cy-r*.45,r*1.1);gl.addColorStop(0,"rgba(255,255,255,.28)");gl.addColorStop(.5,"rgba(255,255,255,0)");x.fillStyle=gl;x.fillRect(cx-r,cy-r,2*r,2*r);
 x.restore();x.lineWidth=Math.max(1,r*.05);x.strokeStyle="rgba(255,255,255,.35)";x.beginPath();x.arc(cx,cy,r-x.lineWidth/2,0,6.2832);x.stroke()}
var SC=(document.currentScript&&document.currentScript.src||"").replace(/[^\/]*$/,""),LG=null,LGOK=0,LGI=0;
function tagOf(key){var p=M&&M.profiles&&M.profiles[key];if(!p){var k=avKey(key);for(var n in (M&&M.profiles||{}))if(avKey(n)===k){p=M.profiles[n];break}}return p&&p.tag!=null?String(p.tag):""}
function brandAssets(){if(!root.HBTagDigits&&!brandAssets.td){brandAssets.td=1;var s=document.createElement("script");s.src=SC+"tagdigits.js?v=1";s.onload=function(){DISC={};avRefresh(document)};s.onerror=function(){};document.head.appendChild(s)}
 if(!LG){var u=[SC+"hbnf-bone-ink-logo.png","/hbnf-bone-ink-logo.png"];LG=new Image();LG.onload=function(){LGOK=1;DISC={};avRefresh(document)};LG.onerror=function(){if(++LGI<u.length)LG.src=u[LGI]};LG.src=u[0]}}
function brandReady(){brandAssets();return LGOK&&root.HBTagDigits}
/* default icon: HBNF logo (cream on bag-tag brown) with the player's tag number in place of the logo numeral, vector digits from tagdigits.js */
function drawBrand(x,cx,cy,r,tag){var s=2*r*1.02/512,ox=cx-256*s,oy=cy-256*s;x.save();x.beginPath();x.arc(cx,cy,r,0,6.2832);x.clip();x.fillStyle="#372c21";x.fillRect(cx-r,cy-r,2*r,2*r);x.drawImage(LG,ox,oy,512*s,512*s);
 x.fillStyle="#372c21";x.fillRect(ox+232*s,oy+168*s,110*s,126*s);if(tag)root.HBTagDigits.draw(x,tag,ox+287*s,oy+233*s,170*s,"#f6edde",104*s);
 x.restore();x.lineWidth=Math.max(1,r*.05);x.strokeStyle="#c9a45c";x.beginPath();x.arc(cx,cy,r-x.lineWidth/2,0,6.2832);x.stroke()}
function drawIcon(x,cx,cy,r,key){if(brandReady())drawBrand(x,cx,cy,r,tagOf(key));else drawDisc(x,cx,cy,r,key)}
function discURL(key){var k=avKey(key),t=tagOf(key),ck=k+"|"+t+"|"+(LGOK&&root.HBTagDigits?1:0);if(!DISC[ck]){var c=document.createElement("canvas");c.width=c.height=160;drawIcon(c.getContext("2d"),80,80,80,k);try{DISC[ck]=c.toDataURL("image/png")}catch(e){DISC[ck]=""}}return DISC[ck]}
function avSrc(key,big){var a=AVC[avKey(key)];var u=a&&(big?(a.img||a.thumb):(a.thumb||a.img));return u||discURL(key)}
function avImg(key,big,cls){return'<img'+(cls?' class="'+cls+'"':'')+' data-av="'+esc(key)+'"'+(big?' data-big="1"':'')+' alt="" src="'+avSrc(key,big)+'">'}
function avRefresh(scope){[].forEach.call((scope||document).querySelectorAll("img[data-av]"),function(im){var s=avSrc(im.getAttribute("data-av"),im.hasAttribute("data-big"));if(im.getAttribute("src")!==s)im.setAttribute("src",s)})}
function avLoad(){if(!AVP)AVP=fetch(AVU+"?select=key,thumb,updated_at",{headers:{apikey:AVK,Authorization:"Bearer "+AVK},cache:"no-store"}).then(function(r){return r.ok?r.json():[]}).then(function(rows){rows.forEach(function(r){var o=AVC[r.key]||(AVC[r.key]={});if(r.thumb)o.thumb=r.thumb})}).catch(function(){});return AVP}
function avBig(key){var k=avKey(key);if(!AVC[k]||AVC[k].img||AVC[k].big)return Promise.resolve();AVC[k].big=1;return fetch(AVU+"?key=eq."+encodeURIComponent(k)+"&select=img",{headers:{apikey:AVK,Authorization:"Bearer "+AVK},cache:"no-store"}).then(function(r){return r.json()}).then(function(rows){if(rows&&rows[0]&&rows[0].img)AVC[k].img=rows[0].img}).catch(function(){})}
function avSync(scope,key){return avLoad().then(function(){avRefresh(scope);return key?avBig(key):0}).then(function(){avRefresh(scope)})}
function avSave(key,img,th){var k=avKey(key),h={apikey:AVK,Authorization:"Bearer "+AVK,"Content-Type":"application/json"};
 if(!img)return fetch(AVU+"?key=eq."+encodeURIComponent(k),{method:"DELETE",headers:h}).then(function(r){if(!r.ok)throw 0;delete AVC[k]});
 h.Prefer="resolution=merge-duplicates,return=minimal";return fetch(AVU+"?on_conflict=key",{method:"POST",headers:h,body:JSON.stringify({key:k,img:img,thumb:th,updated_at:new Date().toISOString()})}).then(function(r){if(!r.ok)throw 0;AVC[k]={img:img,thumb:th}})}
function photoJpegs(f,cb){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){function sq(n,q){var c=document.createElement("canvas");c.width=c.height=n;var x=c.getContext("2d"),s=Math.min(im.width,im.height);x.fillStyle="#0e0804";x.fillRect(0,0,n,n);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,n,n);return c.toDataURL("image/jpeg",q)}var a=sq(200,.82),b=sq(64,.78);URL.revokeObjectURL(u);cb(a,b)};im.onerror=function(){URL.revokeObjectURL(u);cb(null)};im.src=u}
function avStatus(m){var e=document.getElementById("hbp-avs");if(e)e.textContent=m||""}
function changePhoto(key){var i=document.createElement("input");i.type="file";i.accept="image/*";i.style.display="none";document.body.appendChild(i);
 i.onchange=function(){var f=i.files&&i.files[0];i.remove();if(!f)return;avStatus("Saving photo…");
  photoJpegs(f,function(a,b){if(!a){avStatus("Couldn't read that image. Try a JPG or PNG.");return}
   avSave(key,a,b).then(function(){paint();avStatus("Photo updated.")}).catch(function(){avStatus("Couldn't save the photo. Check your connection and try again.")})})};
 i.click()}
function removePhoto(key){avStatus("Resetting…");avSave(key,null).then(function(){paint();avStatus("Icon reset.")}).catch(function(){avStatus("Couldn't reset the photo. Try again.")})}
function avLoadImage(key,cb){var u=avSrc(key,true);if(!AVC[avKey(key)]){cb(null);return}avBig(key).then(function(){var im=new Image();im.onload=function(){cb(im)};im.onerror=function(){cb(null)};im.src=avSrc(key,true)})}
var ICON_ED='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
var ICON_DN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
function handle(p){var u=root.HBUSERS||{};var h=u[String(p.name).toLowerCase()];return h?"@"+h:""}
function initials(n){return n.split(/\s+/).map(function(x){return x[0]}).join("").slice(0,2).toUpperCase()}
function val(st,p){var v=st.get(p);return v==null||!isFinite(v)?null:v}
function nameLink(n){var k=M.profiles[n]?n:null;return k?'<span class="hbp-name" data-p="'+esc(k)+'">'+esc(n)+'</span>':esc(n)}
function css(){if(document.getElementById("hbp-css"))return;var s=document.createElement("style");s.id="hbp-css";s.textContent=CSS;document.head.appendChild(s)}

/* drill kinds: which rounds contribute to a stat, newest first, with an outcome string */
function glowRounds(p,filter,out){return (p.glow.history||[]).filter(filter).map(function(x){return{kind:"g",date:x.date,h:x,out:out(x)}})}
function placeS(x){return(x.win?"1st":ord(x.place))+" of "+x.of}
function countIn(x,f){if(!x.scores||!x.pars)return null;var n=0;x.scores.forEach(function(v,i){v=Number(v);if(v>0&&f(v-x.pars[i],v,x.pars[i]))n++});return n}
function drill(st,p){
 var id=st.id,g=p.glow,s=p.skins,t=st.label,L=null,note="";
 if(st.group==="Arcade")return null;
 if(st.group==="Skins"){
  var hs=(s.history||[]).map(function(x){return{kind:"s",date:x.date,h:x,out:x.skins+" skin"+(x.skins===1?"":"s")+" · "+H.fmt.money(x.payout)}});
  if(/events|perevent/.test(id))L=hs;else if(/pay|money|win/i.test(id)&&!/rate/.test(id))L=hs.filter(function(r){return r.h.payout>0});
  else if(/skin|total|big|best|dry/i.test(id))L=hs.filter(function(r){return r.h.skins>0});
  else L=hs;return{title:t,rows:L,note:"Tuesday Skins events that count toward this stat."}}
 var all=glowRounds(p,function(){return true},function(x){return placeS(x)+" · "+H.fmt.rel(x.rel)});
 if(/win/.test(id)&&!/rate/.test(id))L=all.filter(function(r){return r.h.win&&!r.h.legacy});
 else if(/podium/.test(id))L=all.filter(function(r){return r.h.place<=3});
 else if(/money|pay|earn/.test(id))L=all.filter(function(r){return r.h.pay>0}).map(function(r){r.out=H.fmt.money(r.h.pay)+" · "+placeS(r.h);return r});
 else if(/bird/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d){return d<0})>0},function(x){return countIn(x,function(d){return d<0})+" birdie(s)"})}
 else if(/eagle/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d){return d<=-2})>0},function(x){return countIn(x,function(d){return d<=-2})+" eagle(s)"})}
 else if(/ace/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d,v){return v===1})>0},function(x){return"Hole-in-one"})}
 else if(/bogey|double/.test(id)){var dd=/double/.test(id);L=glowRounds(p,function(x){return countIn(x,function(d){return dd?d>=2:d===1})>0},function(x){return countIn(x,function(d){return dd?d>=2:d===1})+" holes"})}
 else if(/^glow_par/.test(id)||/par_rate|pars/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d){return d===0})>0},function(x){return countIn(x,function(d){return d===0})+" pars"})}
 else if(/best|low|score|rel|avg|raw/.test(id)){L=all.slice().sort(function(a,b){return a.h.rel-b.h.rel||(a.h.date<b.h.date?1:-1)});note="Ranked best to worst by score vs par."}
 else L=all;
 return{title:t,rows:L,note:note||"Every Glow round that counts toward this stat, newest first."}}

/* ---------- views ---------- */
function frame(title,body,backable,extra){return'<div class="hbp-top">'+(backable?'<button class="hbp-btn" data-act="back" aria-label="Back">‹ Back</button>':'')+'<b>'+esc(title)+'</b>'+(extra||'')+'<button class="hbp-btn" data-act="close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="hbp-body" id="hbp-b">'+body+'</div>'}
function tile(p,id,lab){var st=M.statById[id];if(!st)return"";var v=val(st,p),r=v==null?null:H.rankOf(M,id,p.key);return'<button class="hbp-tile'+(v==null?" na":"")+'" data-stat="'+id+'"><span>'+esc(lab||st.label)+'</span><b>'+(v==null?"—":esc(st.fmt(v)))+'</b><i>'+(r?(r.tie?"T":"#")+r.place+" of "+r.of+" ›":"See rounds ›")+'</i></button>'}
var MORE=null;
function jump(id){var b=document.getElementById("hbp-b"),e=document.getElementById(id);if(!b||!e)return;var jb=b.querySelector(".hbp-jump"),off=(jb?jb.offsetHeight:0)+6;b.scrollTo({top:Math.max(0,b.scrollTop+e.getBoundingClientRect().top-b.getBoundingClientRect().top-off),behavior:"smooth"})}
function moreHint(t){var old=ov&&ov.querySelector(".hbp-more");if(old)old.remove();var b=document.getElementById("hbp-b");if(!b||t.stat||t.round||!MORE)return;
 if(b.scrollHeight<=b.clientHeight+60)return;
 var m=document.createElement("div");m.className="hbp-more";m.innerHTML='<button data-jump="'+MORE+'">More stats &amp; rounds '+ICON_DN+'</button>';ov.firstChild.appendChild(m);
 var hide=function(){if(b.scrollTop>40)m.classList.add("off");else m.classList.remove("off")};b.addEventListener("scroll",hide,{passive:true});hide()}
function viewCard(p){
 var g=p.glow,s=p.skins,a=p.arcade,tg=handle(p);
 var h='<div class="hbp-hero"><button class="hbp-av" data-act="photo" aria-label="Change photo for '+esc(p.name)+'" title="Tap to change photo">'+avImg(p.key,true)+'<span class="ed">'+ICON_ED+'</span></button><div style="min-width:0"><h2>'+esc(p.name)+'</h2>'+(tg?'<div class="hbp-tag">'+esc(tg)+' on UDisc</div>':'')+'<div class="hbp-chips">'+(p.tag!=null?'<span class="hbp-chip">Bag tag #'+p.tag+'</span>':'')+(g.totalRounds?'<span class="hbp-chip">'+g.totalRounds+(g.totalRounds==1?' Glow round':' Glow rounds')+'</span>':'')+(g.totalWins?'<span class="hbp-chip">'+g.totalWins+(g.totalWins==1?' win':' wins')+'</span>':'')+'</div><div class="hbp-avs" id="hbp-avs"></div>'+'<button class="hbp-lnk" data-act="unphoto"'+(AVC[avKey(p.key)]?'':' hidden')+'>Use default icon</button>'+'</div></div>';
 var jm=[];
 h+='<h3>Highlights · tap any stat</h3><div class="hbp-tiles">'+["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel","skins_total","skins_pay"].map(function(i){return tile(p,i)}).join("")+'</div>';
 if(g.totalRounds){var gl=M.stats.filter(function(x){return x.group==="Glow"&&["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel"].indexOf(x.id)<0&&val(x,p)!=null}).slice(0,12);
  jm.push(["Glow league","hbp-s-glow"]);h+='<h3 id="hbp-s-glow">Glow league</h3><div class="hbp-tiles">'+gl.map(function(x){return tile(p,x.id)}).join("")+'</div>'}
 if(s.events){var sk=M.stats.filter(function(x){return x.group==="Skins"&&["skins_total","skins_pay"].indexOf(x.id)<0&&val(x,p)!=null}).slice(0,8);jm.push(["Skins","hbp-s-skins"]);h+='<h3 id="hbp-s-skins">Skins</h3><div class="hbp-tiles">'+sk.map(function(x){return tile(p,x.id)}).join("")+'</div>'}
 if(a&&(a.plays||a.practice)){jm.push(["Arcade","hbp-s-arc"]);h+='<h3 id="hbp-s-arc">Arcade</h3><div class="hbp-tiles">'+["arc_plays","arc_time","arc_wins","arc_practice"].map(function(i){return M.statById[i]?tile(p,i):""}).join("")+'</div>'}
 if(g.history&&g.history.length){jm.push(["Rounds","hbp-s-rounds"]);h+='<h3 id="hbp-s-rounds">Rounds · newest first</h3><div class="hbp-list">'+g.history.map(function(x,i){return rowH(x.date,placeS(x)+(x.partner?" · with "+x.partner:""),H.fmt.rel(x.rel),'data-r="g|'+i+'"')}).join("")+'</div>'}
 if(s.history&&s.history.length){jm.push(["Skins events","hbp-s-sev"]);h+='<h3 id="hbp-s-sev">Skins events</h3><div class="hbp-list">'+s.history.map(function(x,i){return rowH(x.date,x.skins+" skin"+(x.skins===1?"":"s")+(x.payout?" · "+H.fmt.money(x.payout):""),x.skins,'data-r="s|'+i+'"')}).join("")+'</div>'}
 if(g.partnerList&&g.partnerList.length){jm.push(["Partners","hbp-s-par"]);h+='<h3 id="hbp-s-par">Partners</h3><table class="hbp-tb"><tr><th>Partner</th><th class="r">Rounds</th><th class="r">Wins</th><th class="r">Vs par</th></tr>'+g.partnerList.map(function(x){return'<tr><td>'+nameLink(x.name)+'</td><td class="r">'+x.rounds+'</td><td class="r">'+x.wins+'</td><td class="r">'+H.fmt.rel(x.rel)+'</td></tr>'}).join("")+'</table>'}
 if(!g.totalRounds&&!s.events&&!(a&&a.plays))h+='<div class="hbp-note">No rounds recorded yet.</div>';
 if(jm.length){var jb='<div class="hbp-jump" role="navigation" aria-label="Jump to section">'+jm.map(function(x){return'<button data-jump="'+x[1]+'">'+esc(x[0])+'</button>'}).join("")+'</div>';var hi=h.indexOf('<h3>Highlights');h=h.slice(0,hi)+jb+h.slice(hi);MORE=jm[0][1]}else MORE=null;
 return frame("Player",h,stack.length>1,'<button class="hbp-btn pri" data-act="share">Share</button>')}
function rowH(date,sub,v,attr){return'<button class="hbp-row" '+attr+'><div><b>'+esc(fmtDate(date))+'</b></div><small>'+esc(sub)+'</small><span class="v">'+esc(v)+'</span></button>'}
function viewStat(p,sid){var st=M.statById[sid],d=drill(st,p),v=val(st,p),r=v==null?null:H.rankOf(M,sid,p.key);
 var h='<div class="hbp-hero"><div><div class="hbp-note">'+esc(p.name)+'</div><h2>'+esc(st.label)+'</h2><div style="font-size:2em;font-weight:800">'+(v==null?"—":esc(st.fmt(v)))+'</div>'+(r?'<div class="hbp-tag">'+(r.tie?"T":"#")+r.place+' of '+r.of+(st.dir==="asc"?" · lower is better":"")+'</div>':'')+'</div></div>';
 if(st.hint)h+='<div class="hbp-note">'+esc(st.hint)+'</div>';
 if(!d){h+='<div class="hbp-note">Arcade stats come from the arcade scoreboard.</div>'}
 else{h+='<div class="hbp-note">'+esc(d.note)+'</div><div class="hbp-list">'+(d.rows.length?d.rows.map(function(x,i){var idx=x.kind==="g"?p.glow.history.indexOf(x.h):p.skins.history.indexOf(x.h);return rowH(x.date,x.kind==="g"?(x.h.partner?"with "+x.h.partner:"Glow round"):"Skins event",x.out,'data-r="'+x.kind+'|'+idx+'"')}).join(""):'<div class="hbp-note">No rounds contribute yet.</div>')+'</div>'}
 h+='<div class="hbp-links"><button class="hbp-btn" data-board="'+sid+'">Leaderboard</button></div>';
 return frame(st.label,h,true)}
function par3(par){return par}
function viewRound(p,kind,idx){
 if(kind==="s"){var x=p.skins.history[idx];var h='<div class="hbp-hero"><div><div class="hbp-note">'+esc(p.name)+' · Skins</div><h2>'+esc(fmtDate(x.date))+'</h2><div class="hbp-tag">'+x.skins+' skin'+(x.skins===1?"":"s")+' · '+H.fmt.money(x.payout)+(x.ace?' (incl. ace pot '+H.fmt.money(x.ace)+')':'')+'</div></div></div>';
  h+='<h3>Holes won</h3>'+(x.holes&&x.holes.length?'<table class="hbp-tb"><tr><th>Nine</th><th>Hole</th><th class="r">Skins</th><th class="r">Value</th></tr>'+x.holes.map(function(q){return'<tr><td>'+(q.n==="F"?"Front":"Back")+'</td><td>'+esc(q.hole)+'</td><td class="r">'+q.skins+'</td><td class="r">'+H.fmt.money(q.v)+'</td></tr>'}).join("")+'</table>':'<div class="hbp-note">No holes won this event.</div>');
  h+='<div class="hbp-links"><a class="hbp-btn" href="'+esc(OPT.base+OPT.skinsCard(x.date))+'">Open skins scorecard</a></div>';return frame("Skins event",h,true)}
 var x=p.glow.history[idx],rd=M.rounds.find(function(r){return r.date===x.date});
 var h='<div class="hbp-hero"><div><div class="hbp-note">'+esc(p.name)+' · Glow</div><h2>'+esc(fmtDate(x.date))+'</h2><div class="hbp-tag">'+placeS(x)+' · '+x.total+' ('+H.fmt.rel(x.rel)+')'+(x.partner?' · with '+esc(x.partner):'')+(x.pay?' · won '+H.fmt.money(x.pay):'')+'</div></div></div>';
 h+='<h3>Hole by hole</h3>';
 if(x.scores&&x.pars){var tot=0,pt=0;h+='<table class="hbp-tb"><tr><th>Hole</th><th class="r">Par</th><th class="r">Score</th><th class="r">Vs par</th></tr>'+x.scores.map(function(v,i){v=Number(v);if(!v)return'<tr><td>'+(i+1)+'</td><td class="r">'+x.pars[i]+'</td><td class="r">—</td><td class="r"></td></tr>';var d=v-x.pars[i];tot+=v;pt+=x.pars[i];return'<tr><td>'+(i+1)+'</td><td class="r">'+x.pars[i]+'</td><td class="r e '+(d<0?"g":d>0?"b":"")+'">'+v+'</td><td class="r '+(d<0?"g":d>0?"b":"")+'">'+H.fmt.rel(d)+'</td></tr>'}).join("")+'<tr><td><b>Total</b></td><td class="r"><b>'+pt+'</b></td><td class="r"><b>'+tot+'</b></td><td class="r"><b>'+H.fmt.rel(tot-pt)+'</b></td></tr></table><div class="hbp-note">Team scores are shown for team rounds.</div>'}
 else h+='<div class="hbp-note">Hole-by-hole scores were not recorded for this round (season totals only).</div>';
 if(rd){h+='<h3>Field results</h3><table class="hbp-tb"><tr><th>#</th><th>Team</th><th class="r">Total</th><th class="r">Vs par</th></tr>'+rd.rows.slice().sort(function(a,b){return a.place-b.place}).map(function(r){var me=r.partners.indexOf(p.key)>=0;return'<tr'+(me?' style="background:rgba(201,164,92,.15)"':'')+'><td>'+r.place+'</td><td>'+r.partners.map(nameLink).join(" / ")+'</td><td class="r">'+r.total+'</td><td class="r">'+H.fmt.rel(r.rel)+'</td></tr>'}).join("")+'</table>'}
 h+='<div class="hbp-links"><a class="hbp-btn" href="'+esc(OPT.base+OPT.scorecard(x.date))+'">Open scorecard</a>'+(x.eventId?'<a class="hbp-btn" target="_blank" rel="noopener" href="https://udisc.com/events/'+esc(x.eventId)+'">UDisc event</a>':'')+'</div>';
 return frame("Round",h,true)}

/* ---------- share card ---------- */
function shareCard(p,av){
 var W=1080,Hh=1350,c=document.createElement("canvas");c.width=W;c.height=Hh;var x=c.getContext("2d");
 var gr=x.createLinearGradient(0,0,W,Hh);gr.addColorStop(0,"#2a1a0c");gr.addColorStop(1,"#0e0804");x.fillStyle=gr;x.fillRect(0,0,W,Hh);
 x.fillStyle="#c9a45c";x.fillRect(0,0,W,14);
 if(av){x.save();x.beginPath();x.arc(130,170,80,0,7);x.clip();x.drawImage(av,50,90,160,160);x.restore();x.lineWidth=5;x.strokeStyle="#c9a45c";x.beginPath();x.arc(130,170,78,0,7);x.stroke()}else drawIcon(x,130,170,80,p.key);
 x.textAlign="left";x.fillStyle="#f3e9dc";x.font="800 76px system-ui,sans-serif";x.textBaseline="alphabetic";var nm=p.name;while(x.measureText(nm).width>770&&nm.length>3)nm=nm.slice(0,-1);x.fillText(nm,240,170);
 var tg=handle(p);x.fillStyle="rgba(243,233,220,.65)";x.font="500 38px system-ui,sans-serif";x.fillText(tg?tg+" on UDisc":"HB Night Flyers",240,222);
 var ids=["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel","skins_total","skins_pay","glow_birdies"].filter(function(i){var st=M.statById[i];return st&&val(st,p)!=null}).slice(0,6);
 var cw=470,ch=250,gx=40,gy=36,x0=50,y0=340;
 ids.forEach(function(id,i){var st=M.statById[id],cx=x0+(i%2)*(cw+gx),cy=y0+Math.floor(i/2)*(ch+gy),r=H.rankOf(M,id,p.key);
  x.fillStyle="rgba(255,255,255,.07)";rr(x,cx,cy,cw,ch,28);x.fill();x.strokeStyle="rgba(255,255,255,.14)";x.lineWidth=2;x.stroke();
  x.fillStyle="rgba(243,233,220,.7)";x.font="600 32px system-ui,sans-serif";x.fillText(st.label,cx+32,cy+60);
  x.fillStyle="#f3e9dc";x.font="800 92px system-ui,sans-serif";x.fillText(st.fmt(val(st,p)),cx+32,cy+160);
  if(r){x.fillStyle="#c9a45c";x.font="700 30px system-ui,sans-serif";x.fillText((r.tie?"T":"#")+r.place+" of "+r.of,cx+32,cy+212)}});
 if(p.tag!=null){x.fillStyle="#c9a45c";x.font="700 40px system-ui,sans-serif";x.fillText("Bag tag #"+p.tag,50,y0+3*(ch+gy)+30)}
 var d=new Date().toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"});
 x.fillStyle="rgba(243,233,220,.55)";x.font="500 34px system-ui,sans-serif";x.fillText("HB Night Flyers · "+(/hbnf|nightflyers/i.test(location.host)?location.host:"hbnightflyers.com")+" · "+d,50,Hh-60);
 return c}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function shareLink(p){var h=/hbnf|nightflyers/i.test(location.host)?location.origin:"https://hbnightflyers.com";return h+"/?player="+encodeURIComponent(p.name)}
function share(p){var lk=shareLink(p),fn=p.name.replace(/\W+/g,"-").toLowerCase()+"-hbnf.png";
 avLoadImage(p.key,function(av){var c=shareCard(p,av);
 c.toBlob(function(b){if(!b)return;var f=null;try{f=new File([b],fn,{type:"image/png"})}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:lk}).catch(function(){})}
  else{try{navigator.clipboard.writeText(lk)}catch(e){}var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}},"image/png")})}


/* inline leaderboard dropdown under a stat tile: tap to open, tap the same tile again to close */
var DD=null;
function closeDD(){var o=document.querySelector(".hbp-dd");if(o)o.remove();[].forEach.call(document.querySelectorAll(".hbp-tile.open"),function(x){x.classList.remove("open")});DD=null}
function fillDD(dd,full){if(!dd||!DD)return;var t=DD.t,sid=DD.sid,st=M.statById[sid],b=H.board(M,sid),body=document.getElementById("hbp-b");if(!st||!b||!body)return;
 var rows=b.rows,me=rows.findIndex(function(r){return r.key===t.key}),fs=parseFloat(getComputedStyle(body).fontSize),rowH=Math.max(34,fs*2.5+4);
 var avail=body.clientHeight-fs*9,n=Math.max(3,Math.min(rows.length,Math.floor(avail/rowH)));
 var show=rows,extra=null;if(!full){show=rows.slice(0,n);if(me>=n){show=rows.slice(0,Math.max(2,n-2));extra=rows[me]}}
 function row(r){return'<button class="hbp-lb'+(r.key===t.key?" me":"")+'" data-p="'+esc(r.key)+'"><span class="pl">'+(r.tie?"T":"")+r.place+'</span><span>'+esc(r.name)+'</span><span class="v">'+esc(st.fmt(r.v))+'</span></button>'}
 var h='<div class="hbp-dd-h"><b>'+esc(st.label)+'</b><small>'+(st.dir==="asc"?"lower is better":"")+'</small></div>'+(show.length?show.map(row).join(""):'<div class="hbp-note" style="padding:.4em">No results yet.</div>');
 if(extra)h+='<div class="hbp-lb gap">...</div>'+row(extra);
 var more=!full&&rows.length>show.length+(extra?1:0),d=drill(st,M.profiles[t.key]);
 h+='<div class="hbp-dd-f">'+(d?'<button class="hbp-btn" data-rounds="'+esc(sid)+'">Rounds</button>':'')+(more?'<button class="hbp-btn pri" data-more="1">See more</button>':'')+'</div>';
 dd.innerHTML=h}
function toggleDD(el,t){var sid=el.getAttribute("data-stat"),was=el.classList.contains("open");closeDD();if(was)return;
 var body=document.getElementById("hbp-b");if(!M.statById[sid]||!body)return;DD={sid:sid,t:t};
 var dd=document.createElement("div");dd.className="hbp-dd";var grid=el.parentNode;grid.parentNode.insertBefore(dd,grid.nextSibling);el.classList.add("open");fillDD(dd,false);
 body.scrollTop=Math.max(0,body.scrollTop+dd.getBoundingClientRect().top-body.getBoundingClientRect().top-8)}

/* ---------- controller ---------- */
function paint(){if(!ov)return;var t=stack[stack.length-1];if(t.picker){picker(M);return}var p=M.profiles[t.key],box=ov.firstChild;
 if(!p){box.innerHTML=frame("Player",'<div class="hbp-note">No stats found for this name yet.</div>',stack.length>1);return}
 box.innerHTML=t.stat?viewStat(p,t.stat):t.round?viewRound(p,t.round[0],t.round[1]):viewCard(p);
 var b=document.getElementById("hbp-b");if(b)b.scrollTop=t.y||0;
 if(!t.stat&&!t.round){avSync(ov,p.key).then(function(){var l=ov&&ov.querySelector('[data-act=unphoto]');if(l)l.hidden=!AVC[avKey(p.key)]});moreHint(t)}else{var o=ov&&ov.querySelector(".hbp-more");if(o)o.remove()}}
function bind(){ov.addEventListener("click",function(e){var el=e.target.closest("[data-act],[data-stat],[data-r],[data-p],[data-board],[data-rounds],[data-more],[data-jump]");if(e.target===ov){close();return}if(!el)return;
 var t=stack[stack.length-1],b=document.getElementById("hbp-b");if(b)t.y=b.scrollTop;
 var a=el.getAttribute("data-act");
 if(a==="close")close();else if(a==="back"){stack.pop();paint()}else if(a==="share")share(M.profiles[t.key]);
 else if(a==="photo")changePhoto(t.key);else if(a==="unphoto")removePhoto(t.key);
 else if(el.hasAttribute("data-jump"))jump(el.getAttribute("data-jump"));
 else if(el.hasAttribute("data-stat")){toggleDD(el,t)}
 else if(el.hasAttribute("data-more")){fillDD(document.querySelector(".hbp-dd"),true)}
 else if(el.hasAttribute("data-rounds")){stack.push({key:t.key,stat:el.getAttribute("data-rounds")});paint()}
 else if(el.hasAttribute("data-r")){stack.push({key:t.key,round:el.getAttribute("data-r").split("|").map(function(v,i){return i?+v:v})});paint()}
 else if(el.hasAttribute("data-p")){stack.push({key:el.getAttribute("data-p")});paint()}
 else if(el.hasAttribute("data-board")){var id=el.getAttribute("data-board");if(OPT.board)OPT.board(id);else location.href=OPT.statsUrl+"#b/"+id}})}
function closeQ(){if(ov){ov.remove();ov=null;document.documentElement.style.overflow=""}stack=[]}
function close(){var had=!!ov;closeQ();if(had&&OPT.onClose)OPT.onClose()}
function show(key){css();if(!ov){ov=document.createElement("div");ov.className="hbp";ov.innerHTML='<div class="hbp-box" role="dialog" aria-modal="true"></div>';document.body.appendChild(ov);bind();document.documentElement.style.overflow="hidden"}stack.push({key:key});paint()}
function open(model,key,opt){M=model;for(var k in (opt||{}))OPT[k]=opt[k];if(!model.profiles[key]){var lk=Object.keys(model.profiles).find(function(n){return n.toLowerCase()===String(key).toLowerCase()});if(lk)key=lk}show(key)}

function picker(model,opt){M=model;for(var k in (opt||{}))OPT[k]=opt[k];css();closeQ();
 ov=document.createElement("div");ov.className="hbp";ov.innerHTML='<div class="hbp-box" role="dialog" aria-modal="true"></div>';document.body.appendChild(ov);bind();document.documentElement.style.overflow="hidden";stack=[{picker:1}];
 var ps=Object.keys(model.profiles).map(function(k){return model.profiles[k]}).filter(function(p){return !p.arcadeOnly}).sort(function(a,b){return a.name.localeCompare(b.name)});
 var box=ov.firstChild;box.innerHTML=frame("Player profiles",'<input id="hbp-q" type="search" placeholder="Search players" autocomplete="off" style="width:100%;height:2.8em;border-radius:12px;border:1px solid var(--hbp-line,rgba(255,255,255,.18));background:var(--hbp-surface,rgba(255,255,255,.06));color:inherit;padding:0 .9em;font:inherit"><div class="hbp-list" id="hbp-l"></div>',false);
 function paintL(){var q=(document.getElementById("hbp-q").value||"").toLowerCase();document.getElementById("hbp-l").innerHTML=ps.filter(function(p){return !q||p.name.toLowerCase().indexOf(q)>=0||handle(p).indexOf(q)>=0}).map(function(p){var g=p.glow;return'<button class="hbp-row" data-p="'+esc(p.key)+'"><div><b>'+esc(p.name)+'</b></div><small>'+esc((handle(p)?handle(p)+" · ":"")+(g.totalRounds?g.totalRounds+" rounds · "+g.totalWins+" wins":"No rounds yet"))+'</small><span class="v">›</span></button>'}).join("")}
 paintL();document.getElementById("hbp-q").oninput=paintL}

root.HBProfile={shareLink:shareLink,picker:picker,open:open,close:close,share:share,handle:handle,setModel:function(m){M=m},shareCard:shareCard,avatar:function(k){return avImg(k,false)},syncAvatars:function(scope){return avSync(scope||document)},discURL:discURL};
})(window);
