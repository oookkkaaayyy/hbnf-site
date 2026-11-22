/* Dashboard: live scores, quick actions, text and round sheets */
(function(){
var SBU="https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/",SBK="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC";
function $(i){return document.getElementById(i)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e}
function sb(fn,b,ms){var ctl=window.AbortController?new AbortController():null,t=ctl&&setTimeout(function(){ctl.abort()},ms||8000);
 return fetch(SBU+fn,{method:"POST",headers:{apikey:SBK,Authorization:"Bearer "+SBK,"Content-Type":"application/json"},body:JSON.stringify(b||{}),cache:"no-store",signal:ctl?ctl.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw Error("x");return r.json()})}
var uid=function(p){return p+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8)};
var D=window.Dash={entries:[],label:"",status:null,evt:null,online:null,lastOk:0};
var LBL={GLOW:"Glow",F9:"Front 9",B9:"Back 9",SCORES:"Scores"};
function ago(t){if(!t)return"";var s=Math.max(0,Math.round((Date.now()-Date.parse(t))/1000));return s<90?s+" s ago":Math.round(s/60)+" min ago"}
function parse(x){var m=/^(.*?)\s+([+-]?\d+|-|0)$/.exec(x);return m?{n:m[1],v:m[2]}:{n:x,v:""}}
/* ---- live card ---- */
function build(root){
 var live=el("section","card live"),hd=el("div","hd"),ttl=el("span","ttl","Scores"),out=el("output","","");hd.appendChild(ttl);hd.appendChild(out);live.appendChild(hd);
 var lst=el("div","lst");lst.id="lst";live.appendChild(lst);
 var row=el("div","lrow"),ud=el("a","t","UDisc"),hb=el("a","t","HBNF"),rd=el("button","t","Round"),mx=el("button","t primary","Matrix");
 ud.id="udisc";ud.target="_blank";ud.rel="noopener";ud.href="https://udisc.com/";hb.href="https://hbnightflyers.com/";hb.target="_blank";hb.rel="noopener";rd.id="rdBtn";mx.id="mxBtn";
 [ud,hb,rd,mx].forEach(function(b){row.appendChild(b)});live.appendChild(row);
 var q=el("section","card quick"),qh=el("div","hd","Celebrate"),qr=el("div","qrow");q.appendChild(qh);q.appendChild(qr);
 [["ACE!","#ffd400","Ace"],["BIRDIE!","#4ce19f","Birdie"],["SKINS!","#ff8a1f","Skins"],["NICE!","#27b9ff","Nice"]].forEach(function(c){var b=el("button","t",c[2]);b.style.borderColor=c[1]+"88";b.dataset.cele="1";b.onclick=function(){text(c[0],c[1],6000,c[2])};qr.appendChild(b)});
 var tb=el("button","t","Text");tb.id="txBtn";qr.appendChild(tb);
 live.style.gridArea="live";q.style.gridArea="quick";root.appendChild(live);root.appendChild(q);
 return{ttl:ttl,out:out,lst:lst,ud:ud,mx:mx,rd:rd,tb:tb,hd:hd}}
function text(t,c,ttl,label){return Cart.run(label,Cart.overlay({id:uid("txt"),kind:"text",ttlMs:ttl,text:t,color:c.toUpperCase()}))}
function board(entries,ttl,lbl,name){return Cart.run(name,Cart.overlay({id:uid("sb"),kind:"scoreboard",ttlMs:ttl,label:lbl,entries:entries}))}
D.mount=function(root){var U=build(root);D.U=U;
 function fit(){var l=U.lst,kids=[].slice.call(l.querySelectorAll(".e"));kids.forEach(function(k){k.style.visibility=""});var lb=l.getBoundingClientRect().bottom,hidden=0;kids.forEach(function(k){if(k.getBoundingClientRect().bottom>lb+1){k.style.visibility="hidden";hidden++}});return hidden}
 function paint(){var l=U.lst,es=D.entries,stale=D.online===false&&es.length;l.innerHTML="";l.classList.toggle("stale",!!stale);
  U.ttl.textContent=LBL[D.label]||"Scores";
  var st=D.status,o="";
  if(D.online===false)o=D.lastOk?"Offline":"Offline";
  else if(D.label==="GLOW"&&st&&st.active)o=(st.min_holes<18?"Hole "+(st.min_holes+1):"Final")+(st.last_fetch_at?" · "+ago(st.last_fetch_at):"")+(st.tag_round?" · Tags":"");
  else if(es.length)o=D.label==="GLOW"?"":"";
  U.out.textContent=o;U.out.classList.toggle("bad",D.online===false||!!(st&&st.last_error&&D.label==="GLOW"));
  if(st&&st.active&&st.last_error&&D.online!==false)U.out.textContent="UDisc problem";
  var live=l.parentNode,root=live.parentNode;live.classList.toggle("empty",!es.length);root.classList.toggle("nolive",!es.length);
  if(!es.length){U.out.textContent=D.online===false?"Offline · scores need internet":D.online===null?"Loading…":"No live round right now";U.out.classList.toggle("bad",D.online===false);l.classList.remove("two")}
  else{var ranked=D.label==="GLOW";l.classList.toggle("two",es.length>5);var prev=null,rk=0;
   es.forEach(function(x,i){var p=parse(x);if(/^HOLE\b/i.test(x)&&i===0&&ranked){return}
    var e=el("div","e");if(ranked){rk++;var same=prev!==null&&prev===p.v;e.appendChild(el("span","r",same?"T":String(rk)));prev=p.v}else e.appendChild(el("span","r",""));
    e.appendChild(el("span","n",p.n));var v=el("span","v"+(ranked&&/^-/.test(p.v)&&p.v!=="-"?" u":ranked&&/^\+/.test(p.v)?" o":""),p.v);e.appendChild(v);l.appendChild(e)});
   fit()}
  var has=es.length>0;U.mx.disabled=!has||!Cart.ready;
  var url=D.evt&&D.evt.event_id?"https://udisc.com/events/"+D.evt.event_id:"https://udisc.com/";U.ud.href=url}
 D.paint=paint;
 function norm(r){return r&&r.entries&&r.entries.length?r:null}
 function load(){
  var oof=sb("hbnf_oneoff_feed").catch(function(){return undefined}),oos=sb("hbnf_oneoff_status").catch(function(){return undefined});
  Promise.all([oof,oos]).then(function(a){var f=a[0],s=a[1];
   if(f===undefined&&s===undefined){D.online=false;paint();return}
   D.online=true;D.lastOk=Date.now();D.status=s||null;
   if(s&&s.event_id&&s.active)D.evt={event_id:s.event_id};
   var g=norm(f);if(g){D.entries=g.entries.slice(0,20);D.label="GLOW";paint();return}
   return sb("hbnf_matrix_feed_v1").then(function(m){var n=norm(m);if(m&&m.active&&n){D.entries=n.entries.slice(0,20);D.label=m.label||"SCORES"}else{D.entries=[];D.label=""}}).catch(function(){D.entries=[];D.label=""}).then(function(){paint()})
  }).then(function(){if(!(D.status&&D.status.active))return sb("hbnf_glow_event_public").then(function(e){if(e&&e.event_id)D.evt=e}).catch(function(){})}).then(function(){paint()})}
 D.load=load;load();setInterval(function(){if(!document.hidden)load()},10000);document.addEventListener("visibilitychange",function(){if(!document.hidden)load()});window.addEventListener("online",load);
 if(window.ResizeObserver)new ResizeObserver(function(){fit()}).observe(U.lst);window.addEventListener("resize",function(){setTimeout(fit,50)});window.addEventListener("orientationchange",function(){setTimeout(fit,300)});
 U.mx.onclick=function(){var e=D.entries.filter(function(x){return typeof x==="string"&&x.length<=63&&!/^HOLE\b/i.test(x)}).slice(0,12);if(!e.length)return Cart.toast("No scores to show",true);var lb=D.label==="GLOW"?"GLOW":D.label||"SCORES";board(e,22000,lb,"Showing scores")};
 /* gate */
 Cart.subscribe(function(s,l){var on=l==="ok";[].forEach.call(document.querySelectorAll("[data-cele]"),function(b){b.disabled=!on});U.tb.disabled=!on;U.mx.disabled=!on||!D.entries.length;$("show").disabled=!on;$("tags").disabled=!on;$("allTags").disabled=!on});
 /* text sheet */
 var COLORS=["#dccfb6","#ffd400","#4ce19f","#27b9ff","#ff8a1f","#ff5aaa","#b45aff","#ff3b30"],color=COLORS[0];
 COLORS.forEach(function(c,i){var b=el("button","col");b.style.background=c;b.setAttribute("aria-label","Color "+(i+1));b.setAttribute("aria-pressed",String(i===0));b.onclick=function(){color=c;[].forEach.call($("cols").children,function(x){x.setAttribute("aria-pressed",String(x===b))})};$("cols").appendChild(b)});
 U.tb.onclick=function(){$("txS").classList.add("open");setTimeout(function(){try{$("msg").focus()}catch(e){}},50)};
 $("show").onclick=function(){var v=$("msg").value.trim();if(!v)return Cart.toast("Type a message first",true);text(v,color,8000,"Showing").then(function(){$("msg").value="";$("txS").classList.remove("open")})};
 $("msg").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("show").click()}});
 /* tags */
 function tags(all){Cart.toast("Loading tags");sb("hbnf_matrix_tags_v1",{p_all:all}).then(function(d){var e=((d&&d.entries)||[]).filter(function(x){return typeof x==="string"&&x.length<=63}).slice(0,12);if(e.length<2)return Cart.toast("No tags to show");$("rdS").classList.remove("open");board(e,Math.min(30000,e.length*3200+900),"SCORES",all?"Showing all tags":"Showing tags")}).catch(function(){Cart.toast("Tags need internet",true)})}
 $("tags").onclick=function(){tags(false)};$("allTags").onclick=function(){tags(true)};
 /* round sheet */
 function rid(v){v=String(v||"").trim();var m=v.match(/events\/([A-Za-z0-9_-]+)/);if(m)return m[1];return /^[A-Za-z0-9_-]{4,}$/.test(v)?v:""}
 var active=false,tagOn=false;function setTag(v){tagOn=!!v;$("tagRound").setAttribute("aria-pressed",String(tagOn))}
 function roundPaint(){sb("hbnf_oneoff_status").then(function(s){var info=$("rinfo");D.status=s||null;paint();
  if(!s||!s.id){info.textContent="No one-off round.";$("end").hidden=true;$("rtags").textContent="";$("apply").hidden=true;return}
  active=!!s.active;if(s.active)setTag(s.tag_round);$("end").hidden=!s.active;$("start").textContent=s.active?"Start a new round":"Start round";
  if(s.active){var t="Active: "+s.teams+" teams, hole "+(s.min_holes+(s.min_holes<18?1:0))+", updated "+ago(s.last_fetch_at)+(s.tag_round?", tag round":"");if(s.complete)t+=". All teams finished. Tap Round concluded to end.";if(s.last_error)t+=". UDisc problem: "+s.last_error;info.textContent=t}else info.textContent="Last round ended.";
  if(s.tag_round)return sb("hbnf_oneoff_tag_apply",{p_secret:window.RSEC,p_confirm:false}).then(function(p){var b=$("apply");
   if(p&&p.status==="preview"){$("rtags").textContent="Tag result so far: "+p.changes.map(function(x){return x.name+" "+x.from+" to "+x.to}).join(", ")+". Not yet applied to official tags.";if(!b.dataset.arm){b.hidden=false;b.textContent="Apply tags"}}
   else if(p&&p.status==="no_change"){$("rtags").textContent="Tag result: no tag changes.";b.hidden=true}
   else if(p&&p.error==="already_applied"){$("rtags").textContent="Tags applied to official standings.";b.hidden=true}
   else{$("rtags").textContent="";b.hidden=true}});
  $("rtags").textContent="";$("apply").hidden=true}).catch(function(){$("rinfo").textContent="Round status needs internet. Connect the cart to a phone hotspot."})}
 U.rd.onclick=function(){$("rdS").classList.add("open");roundPaint()};
 setInterval(function(){if($("rdS").classList.contains("open"))roundPaint()},15000);
 $("tagRound").onclick=function(){var v=!tagOn;setTag(v);if(!active)return;sb("hbnf_oneoff_set_tag",{p_secret:window.RSEC,p_tag:v}).then(function(r){if(r.error)throw Error(r.error);Cart.toast(v?"Tag round on":"Tag round off");roundPaint();load()}).catch(function(){setTag(!v);Cart.toast("Tag setting not applied",true)})};
 $("start").onclick=function(){var e=rid($("link").value);if(!e)return Cart.toast("Paste the UDisc event link",true);sb("hbnf_oneoff_start",{p_secret:window.RSEC,p_event_id:e,p_url:$("link").value.trim(),p_label:"",p_tag:tagOn}).then(function(r){if(r.error)throw Error(r.error);Cart.toast("Round started");$("link").value="";roundPaint();load()}).catch(function(){Cart.toast("Round not started",true)})};
 $("apply").onclick=function(){var b=$("apply");if(!b.dataset.arm){b.dataset.arm="1";b.textContent="Confirm: write to official tags";setTimeout(function(){delete b.dataset.arm;b.textContent="Apply tags"},8000);return}delete b.dataset.arm;sb("hbnf_oneoff_tag_apply",{p_secret:window.RSEC,p_confirm:true}).then(function(r){Cart.toast(r.status==="saved"||r.status==="no_change"?"Tags applied":"Tags not applied: "+(r.reason||r.error||r.status),r.status!=="saved"&&r.status!=="no_change");roundPaint()}).catch(function(){Cart.toast("Tags not applied",true)})};
 $("end").onclick=function(){sb("hbnf_oneoff_end",{p_secret:window.RSEC}).then(function(){Cart.toast("Round ended");roundPaint();load()}).catch(function(){Cart.toast("Round not ended",true)})};
 paint()};
})();
