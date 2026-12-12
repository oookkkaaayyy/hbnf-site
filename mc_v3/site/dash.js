(function(){try{var h=document.head,l=document.createElement("link");l.rel="stylesheet";l.href="./leaflet.css?v=1";h.appendChild(l);var l2=document.createElement("link");l2.rel="stylesheet";l2.href="./holemap.css?v=17";h.appendChild(l2);var a=document.createElement("script");a.src="./holedata.js?v=6";a.onload=function(){var m=document.createElement("script");m.src="./mapx.js?v=4";m.onload=m.onerror=function(){var q=document.createElement("script");q.src="./holemap.js?v=18";h.appendChild(q)};h.appendChild(m)};h.appendChild(a)}catch(e){}})();
/* Dashboard: live scores, quick actions, text and round sheets */
(function(){
var SBU="https://hbnightflyers.com/_sb/rest/v1/rpc/",SBK="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC";
function $(i){return document.getElementById(i)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e}
function sb(fn,b,ms){var ctl=window.AbortController?new AbortController():null,t=ctl&&setTimeout(function(){ctl.abort()},ms||8000);
 return fetch(SBU+fn,{method:"POST",headers:{apikey:SBK,Authorization:"Bearer "+SBK,"Content-Type":"application/json"},body:JSON.stringify(b||{}),cache:"no-store",signal:ctl?ctl.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw Error("x");return r.json()})}
var uid=function(p){return p+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8)};
var D=window.Dash={entries:[],label:"",status:null,evt:null,online:null,lastOk:0};
var LBL={GLOW:"Glow",F9:"Front 9",B9:"Back 9",SCORES:"Scores",WIN:"Winners",ACE:"Ace",TAGS:"Tags"};
function ago(t){if(!t)return"";var s=Math.max(0,Math.round((Date.now()-Date.parse(t))/1000));return s<10?"just now":s<90?s+" s ago":Math.round(s/60)+" min ago"}
function parse(x){var m=/^(.*?)\s+([+-]?\d+|-|0)$/.exec(x);return m?{n:m[1],v:m[2]}:{n:x,v:""}}
/* ---- round card (leaderboard + link + controls) and celebrate card ---- */
function build(root){
 var live=el("section","card live round"),hd=el("div","hd"),ttl=el("span","ttl","Round"),out=el("output","","");hd.appendChild(ttl);hd.appendChild(out);live.appendChild(hd);
 if(!window.RSEC||String(window.RSEC).indexOf("__")===0)document.documentElement.classList.add("ro");
 var lk=el("div","lk adm"),inp=el("input");inp.type="text";inp.id="link";inp.placeholder="UDisc link";inp.setAttribute("inputmode","url");inp.setAttribute("autocomplete","off");inp.setAttribute("autocapitalize","off");inp.setAttribute("autocorrect","off");
 var st=el("button","t primary","Start");st.id="start";lk.appendChild(inp);lk.appendChild(st);live.appendChild(lk);
 var lst=el("div","lst");lst.id="lst";lst.setAttribute("data-lg-scroll-ok","");live.appendChild(lst);
 var rt=el("p","info","");rt.id="rtags";rt.hidden=true;live.appendChild(rt);
 var ap=el("button","t adm","Apply tags");ap.id="apply";ap.hidden=true;live.appendChild(ap);
 var row=el("div","lrow"),mx=el("button","t primary","Show on matrix"),tg=el("button","t adm","Tag round"),en=el("button","t adm","End round");
 mx.id="mxBtn";tg.id="tagRound";tg.setAttribute("aria-pressed","false");en.id="end";en.hidden=true;
 [mx,tg,en].forEach(function(b){row.appendChild(b)});live.appendChild(row);
 var q=el("section","card quick"),qr=el("div","qrow");q.appendChild(qr);
 [["ACE!","#ffd400","Ace"],["BIRDIE!","#4ce19f","Birdie"],["SKINS!","#ff8a1f","Skins"],["NICE!","#27b9ff","Nice"]].forEach(function(c){var b=el("button","t",c[2]);b.style.borderColor=c[1]+"88";b.dataset.cele="1";b.onclick=function(){text(c[0],c[1],6000,c[2])};qr.appendChild(b)});
 var tb=el("button","t","Text");tb.id="txBtn";qr.appendChild(tb);
 live.style.gridArea="live";q.style.gridArea="quick";root.appendChild(live);root.appendChild(q);
 return{ttl:ttl,out:out,lst:lst,mx:mx,tb:tb,hd:hd,lk:lk,inp:inp,st:st,en:en,tg:tg}}
function text(t,c,ttl,label){return Cart.run(label,Cart.overlay({id:uid("txt"),kind:"text",ttlMs:ttl,text:t,color:c.toUpperCase()}))}
function board(entries,ttl,lbl,name){return Cart.run(name,Cart.overlay({id:uid("sb"),kind:"scoreboard",ttlMs:ttl,label:lbl,entries:entries}))}
D.mount=function(root){var U=build(root);D.U=U;
 function nextHole(s){var me="";try{me=String(localStorage.getItem("hbme_name")||"").toLowerCase()}catch(e){}var p=s.players||[],q=p.filter(function(x){return(x.names||[]).some(function(n){return String(n).toLowerCase()===me})&&x.next})[0]||p.filter(function(x){return x.next})[0];return q?{cur:Math.min(17,q.next-1),fin:q.completed>=18}:{cur:Math.min(17,s.min_holes|0),fin:(s.min_holes|0)>=18}}
 var lastH=-1,lastE="";function hmInfo(){var st=D.status;if(st&&st.active&&st.event_id)return{active:true,event:st.event_id,cur:nextHole(st).cur};
  if(D.label==="GLOW"&&D.entries.length&&D.evt&&D.evt.event_id){var m=/^HOLE (\d+)/i.exec(D.entries[0]||"");return{active:true,glow:true,done:!(st&&st.active)&&!m,cards:D.bd&&D.bd.ev===D.evt.event_id?D.bd.rows.map(function(r){return r.thru==="F"?18:+r.thru||0}):null,event:D.evt.event_id,cur:m?Math.max(0,Math.min(17,(+m[1])-1)):0}}return{active:false}}
 function hmSync(){if(!window.HoleMap)return;var i=hmInfo();HoleMap.sync(i);if(!i.active){lastH=-1;lastE="";return}if(lastE!==i.event){lastE=i.event;lastH=i.cur;return}if(i.cur===lastH)return;lastH=i.cur;var n=HoleMap.next(i.cur);if(n&&Cart.ready)text("H"+n.n+" PAR "+n.par+" "+n.ft+"FT","#DCCFB6",7000,"Next hole")}
 (function hm(){if(window.HoleMap&&HoleMap.attach){HoleMap.attach(U.lst.parentNode,U.lst);hmSync()}else setTimeout(hm,300)})();
 function fit(){return 0}
 function paint(){var l=U.lst,es=D.entries,stale=D.online===false&&es.length;l.innerHTML="";l.classList.toggle("stale",!!stale);
  U.ttl.textContent="Round";
  var st=D.status,o="";
  if(D.online===false&&es.length)o="Offline";
  else if(D.label==="GLOW"&&!(st&&st.active)){var hh=/^HOLE (\d+)/i.exec(es[0]||"");o=hh?"Hole "+hh[1]:"Final"}
  else if(D.label==="GLOW"&&st&&st.active)o=(nextHole(st).fin?"Final":"Hole "+(nextHole(st).cur+1))+(st.last_fetch_at?" · "+ago(st.last_fetch_at):"")+(st.tag_round?" · Tags":"");
  else if(es.length)o=D.label==="GLOW"?"":"";
  U.out.textContent=o;U.out.classList.toggle("bad",D.online===false||!!(st&&st.last_error&&D.label==="GLOW"));
  if(st&&st.active&&st.last_error&&D.online!==false)U.out.textContent="UDisc problem";
  
  var dm=document.querySelector(".dash");if(dm){var rd=!!(st&&st.active)||es.length>0;dm.classList.toggle("rnd",rd);dm.classList.toggle("nr",!rd);dm.classList.toggle("big",es.length>8)}
  if(!es.length){U.out.textContent=(D.status&&D.status.active)?(D.status.last_error?"UDisc problem":"Waiting for scores"):"";U.out.classList.toggle("bad",!!(D.status&&D.status.active&&D.status.last_error));l.classList.remove("two");l.classList.remove("three")}
  else if(D.bd&&D.bd.rows.length&&(D.label==="GLOW"||D.label==="SCORES")&&hmInfo().event===D.bd.ev){l.classList.remove("two");l.classList.remove("three");Board.fill(l,D.bd.rows);fit()}
  else{var ranked=D.label==="GLOW";l.classList.toggle("two",es.length>5);l.classList.toggle("three",es.length>8);var prev=null,rk=0,i0=0,out="";
   es.forEach(function(x,i){var p=parse(x);if(/^HOLE\b/i.test(x)&&i===0&&ranked){return}
    var r="",tie=false;if(ranked){if(prev!==p.v)rk=i0+1;i0++;tie=es.some(function(y,j){var q=parse(y);return j!==i&&!/^HOLE\b/i.test(y)&&q.v===p.v});r=rk;prev=p.v}
    out+=HBBoard.row({rank:r,tie:tie,names:p.n.split(/\s*&\s*/),link:ranked,text:p.v,tone:ranked&&/^[-−]\d/.test(p.v)?"neg":ranked&&/^\+/.test(p.v)?"pos":""})});
   l.innerHTML=out;fit()}
  var has=es.length>0;U.mx.disabled=!has||!Cart.ready;try{hmSync()}catch(e){}phone()
  }
 D.paint=paint;
 /* phone during a round: the Round card fills exactly one screen (map takes the spare height) */
 function phone(){var d=document.querySelector(".dash");if(!d||window.top!==window)return;var c=U.lst.parentNode,on=d.classList.contains("rnd")&&window.matchMedia&&matchMedia("(orientation:portrait) and (max-width:520px)").matches&&d.clientHeight>0;d.classList.toggle("ph",!!on);c.style.height=on?Math.max(480,d.clientHeight)+"px":""}
 function norm(r){return r&&r.entries&&r.entries.length?r:null}
 function load(){
  var oof=sb("hbnf_matrix_feed_v2").catch(function(){return undefined}),oos=sb("hbnf_oneoff_status").catch(function(){return undefined});
  Promise.all([oof,oos]).then(function(a){var f=a[0],s=a[1];
   if(f===undefined&&s===undefined){D.online=false;paint();return}
   D.online=true;D.lastOk=Date.now();D.status=s||null;
   if(s&&s.event_id&&s.active)D.evt={event_id:s.event_id};
   var g=norm(f);if(f&&f.active&&g){D.entries=g.entries.slice(0,20);D.label=f.label||"SCORES"}else{D.entries=[];D.label=""}
   paint();autoBoard()
  }).then(function(){if(!(D.status&&D.status.active))return sb("hbnf_glow_event_public").then(function(e){if(e&&e.event_id)D.evt=e}).catch(function(){})}).then(function(){paint()}).then(function(){var i=hmInfo();if(!i.active||!window.Board){D.bd=null;return}Board.get(i.event,function(d){D.bd=d?{ev:i.event,rows:d.rows}:null;paint()})})}
 D.load=load;load();(function tk(){setTimeout(function(){if(!document.hidden)load();tk()},(D.status&&D.status.active)||D.entries.length?10000:90000)})();document.addEventListener("visibilitychange",function(){if(!document.hidden)load()});window.addEventListener("online",load);
 if(window.ResizeObserver)new ResizeObserver(function(){fit()}).observe(U.lst);window.addEventListener("resize",function(){setTimeout(function(){fit();phone()},50)});window.addEventListener("orientationchange",function(){setTimeout(function(){fit();phone()},300)});
 U.mx.onclick=function(){var e=D.entries.filter(function(x){return typeof x==="string"&&x.length<=63&&!/^HOLE\b/i.test(x)}).slice(0,12);if(!e.length)return Cart.toast("No scores to show",true);var lb=D.label==="GLOW"||D.label==="F9"||D.label==="B9"?D.label:"SCORES";board(e,22000,lb,"Showing scores")};
 /* Auto-refresh: any active round (Glow, one-off, or Quick Round) pushes its own scores to the Matrix on every poll tick, same overlay the manual button sends, no tap needed. TTL (11-30s) always outlasts the 10s poll interval while a round is active, so the board never blanks between refreshes. */
 function autoBoard(){if(!Cart.ready||!D.entries.length)return;var e=D.entries.filter(function(x){return typeof x==="string"&&x.length<=63&&!/^HOLE\b/i.test(x)}).slice(0,12);if(!e.length)return;
  var lb=D.label==="GLOW"||D.label==="F9"||D.label==="B9"?D.label:"SCORES",ttl=Math.max(11000,Math.min(30000,6000+Math.ceil(e.length/2)*5000));
  Cart.overlay({id:"sb-auto",kind:"scoreboard",ttlMs:ttl,label:lb,entries:e}).catch(function(){})}
 /* gate */
 Cart.subscribe(function(s,l){var on=l==="ok";[].forEach.call(document.querySelectorAll("[data-cele]"),function(b){b.disabled=!on});U.tb.disabled=!on;U.mx.disabled=!on||!D.entries.length;$("show").disabled=!on;$("tags").disabled=!on;$("allTags").disabled=!on});
 /* text sheet */
 var COLORS=["#dccfb6","#ffd400","#4ce19f","#27b9ff","#ff8a1f","#ff5aaa","#b45aff","#ff3b30"],color=COLORS[0];
 COLORS.forEach(function(c,i){var b=el("button","col");b.style.background=c;b.setAttribute("aria-label","Color "+(i+1));b.setAttribute("aria-pressed",String(i===0));b.onclick=function(){color=c;[].forEach.call($("cols").children,function(x){x.setAttribute("aria-pressed",String(x===b))})};$("cols").appendChild(b)});
 U.tb.onclick=function(){$("txS").classList.add("open");setTimeout(function(){try{$("msg").focus()}catch(e){}},50)};
 $("show").onclick=function(){var v=$("msg").value.trim();if(!v)return Cart.toast("Type a message first",true);text(v,color,8000,"Showing").then(function(){$("msg").value="";$("txS").classList.remove("open")})};
 $("msg").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("show").click()}});
 /* tags */
 function tags(all){Cart.toast("Loading tags");sb("hbnf_matrix_tags_v1",{p_all:all}).then(function(d){var e=((d&&d.entries)||[]).filter(function(x){return typeof x==="string"&&x.length<=63}).slice(0,12);if(e.length<2)return Cart.toast("No tags to show");$("sheet").classList.remove("open");board(e,Math.min(30000,e.length*3200+900),"SCORES",all?"Showing all tags":"Showing tags")}).catch(function(){Cart.toast("Tags need internet",true)})}
 $("tags").onclick=function(){tags(false)};$("allTags").onclick=function(){tags(true)};
 /* round: link starts it, leaderboard is the card above */
 function rid(v){v=String(v||"").trim();var m=v.match(/events\/([A-Za-z0-9_-]+)/);if(m)return m[1];var sc=v.match(/scorecards\/(scorecard_[A-Za-z0-9]{16,80})/i);if(sc)return sc[1];return /^[A-Za-z0-9_-]{4,}$/.test(v)?v:""}
 var active=false,tagOn=false,busy=false;function setTag(v){tagOn=!!v;U.tg.setAttribute("aria-pressed",String(tagOn))}
 function showRound(s){D.status=s||null;active=!!(s&&s.active);U.lk.hidden=active;U.en.hidden=!active;U.tg.hidden=!active&&!tagOn&&false;if(active)setTag(s.tag_round);paint();
  var rt=$("rtags"),ap=$("apply");
  if(s&&s.active&&s.tag_round)return sb("hbnf_oneoff_tag_apply",{p_secret:window.RSEC,p_confirm:false}).then(function(p){
   if(p&&p.status==="preview"){rt.hidden=false;rt.textContent="Tags: "+p.changes.map(function(x){return x.name+" "+x.from+" to "+x.to}).join(", ");if(!ap.dataset.arm){ap.hidden=false;ap.textContent="Apply tags"}}
   else if(p&&p.status==="no_change"){rt.hidden=false;rt.textContent="Tags: no changes";ap.hidden=true}
   else if(p&&p.error==="already_applied"){rt.hidden=false;rt.textContent="Tags applied";ap.hidden=true}
   else{rt.hidden=true;ap.hidden=true}}).catch(function(){});
  rt.hidden=true;ap.hidden=true}
 function roundPaint(){return sb("hbnf_oneoff_status").then(showRound).catch(function(){})}
 function start(){if(busy||active)return;var e=rid(U.inp.value);if(!e)return;busy=true;var guard=setTimeout(function(){if(busy){busy=false;Cart.toast("Round not started",true);roundPaint()}},15000);sb("hbnf_oneoff_start",{p_secret:window.RSEC,p_event_id:e,p_url:U.inp.value.trim(),p_label:"",p_tag:tagOn},12000).then(function(r){if(!r||r.error)throw Error(r&&r.error||"start");Cart.toast("Round started");U.inp.value="";return roundPaint()}).then(function(){load()}).catch(function(){Cart.toast("Round not started",true)}).then(function(){clearTimeout(guard);busy=false;roundPaint()})}
 var deb=0;function maybeStart(){clearTimeout(deb);deb=setTimeout(function(){if(rid(U.inp.value)&&/udisc\.com|scorecard_|events\//i.test(U.inp.value))start()},500)}
 U.inp.addEventListener("input",maybeStart);U.inp.addEventListener("paste",function(){setTimeout(maybeStart,50)});
 U.st.onclick=function(){if(!rid(U.inp.value))return Cart.toast("Paste the UDisc link",true);start()};
 U.tg.onclick=function(){var v=!tagOn;setTag(v);if(!active)return;sb("hbnf_oneoff_set_tag",{p_secret:window.RSEC,p_tag:v}).then(function(r){if(r.error)throw Error(r.error);Cart.toast(v?"Tag round on":"Tag round off");roundPaint();load()}).catch(function(){setTag(!v);Cart.toast("Tag setting not applied",true)})};
 $("apply").onclick=function(){var b=$("apply");if(!b.dataset.arm){b.dataset.arm="1";b.textContent="Confirm: write to official tags";setTimeout(function(){delete b.dataset.arm;b.textContent="Apply tags"},8000);return}delete b.dataset.arm;sb("hbnf_oneoff_tag_apply",{p_secret:window.RSEC,p_confirm:true}).then(function(r){if(r.error)throw Error(r.error);Cart.toast("Tags applied");roundPaint()}).catch(function(){Cart.toast("Tags not applied",true)})};
 U.en.onclick=function(){sb("hbnf_oneoff_end",{p_secret:window.RSEC}).then(function(){Cart.toast("Round ended");roundPaint();load()}).catch(function(){Cart.toast("Round not ended",true)})};
 D.round=roundPaint;roundPaint();(function tr(){setTimeout(function(){if(!document.hidden&&(D.status&&D.status.active))roundPaint();tr()},20000)})();
 paint()};
})();
