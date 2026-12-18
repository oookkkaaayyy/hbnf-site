export const PROFILE_CSS = `
@media(max-width:600px){
html:root:root .hbp-box .hbp-top{padding:6px 12px!important;min-height:0!important}
html:root:root .hbp-box .hbp-top .hbp-btn{padding:0 14px;min-height:34px;height:34px}
html:root:root .hbp-box .hbp-body{padding:8px 10px!important}
html:root:root .hbp-box .hbp-hero{padding:8px 10px!important;margin:0 0 8px!important;min-height:0!important}
html:root:root .hbp-box .hbp-hero .hbp-av{width:46px!important;height:46px!important;flex:none}
html:root:root .hbp-box .hbp-hero .hbp-av img{width:42px!important;height:42px!important}
html:root:root .hbp-box .hbp-hm h2{font-size:20px!important;margin:0!important;line-height:1.15}
html:root:root .hbp-box .hbp-chips{margin:2px 0 0!important}
html:root:root .hbp-box .hbp-chips *{font-size:11px!important;padding:2px 8px!important;min-height:0!important}
html:root:root .hbp-box .hbp-avs{display:none}
html:root:root .hbp-box .hbp-tabs{margin:0 0 6px!important}
html:root:root .hbp-box .hbp-tabs button{min-height:34px!important;padding:0 8px!important;font-size:14px!important}
html:root:root .hbp-box .hbp-body h3{margin:6px 0 4px!important;font-size:11px!important}
html:root:root .hbp-box .hbp-tiles{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important}
html:root:root .hbp-box .hbp-tile{min-height:0!important;height:auto!important;padding:4px 6px!important;border-radius:10px!important;text-align:left}
html:root:root .hbp-box .hbp-tile>span{font-size:9.5px!important;line-height:1.15!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
html:root:root .hbp-box .hbp-tile>b{font-size:17px!important;line-height:1.15!important;display:block}
html:root:root .hbp-box .hbp-tile>i{font-size:9.5px!important;line-height:1.15!important;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html:root:root .hbp-box .hbp-body{display:flex!important;flex-direction:column}
html:root:root .hbp-box .hbp-body>*{flex:none}
html:root:root .hbp-box .hbp-body>.hbp-tiles{grid-auto-rows:minmax(56px,1fr)!important}
html:root:root .hbp-box .hbp-body>.hbp-tiles:nth-child(4){flex:2 1 auto}
html:root:root .hbp-box .hbp-body>.hbp-tiles:nth-child(6){flex:3 1 auto}
html:root:root .hbp-box .hbp-tile{display:flex!important;flex-direction:column;justify-content:center;padding:6px 8px!important;overflow:hidden}
html:root:root .hbp-box .hbp-tile>b{font-size:clamp(16px,min(2.7vh,5.6vw),24px)!important;white-space:nowrap}
html:root:root .hbp-box .hbp-tile>span{font-size:11.5px!important;white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
html:root:root .hbp-box .hbp-tile>i{font-size:11px!important;line-height:1.2!important}
html:root:root .hbp-box .hbp-body h3{margin:10px 0 6px!important;font-size:12px!important}
}
.hbp .hbp-box{max-width:980px}
@media(min-width:800px){.hbp .hbp-box{height:min(92%,800px)}}
.hbp .hbp-body{gap:.7em;padding:.7em .9em 1.1em}
.hbp .hbp-hero{padding:.55em .8em;gap:.8em;border-radius:16px}
.hbp .hbp-av{width:3.8em;height:3.8em}.hbp .hbp-av .ed{width:1.5em;height:1.5em}
.hbp .hbp-hero h2{font-size:1.35em}
.hbp .hbp-hm{min-width:0;flex:1}
.hbp .hbp-chips{display:flex;flex-wrap:wrap;gap:.3em;margin-top:.3em}
.hbp .hbp-tabs{display:flex;gap:.3em;flex:none}
.hbp .hbp-tabs button{all:unset;box-sizing:border-box;flex:1 1 0;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 .6em;border-radius:999px;border:1px solid var(--hbp-line,rgba(255,255,255,.18));background:var(--hbp-surface,rgba(255,255,255,.06));font-weight:700;font-size:.9em;cursor:pointer;white-space:nowrap}
.hbp .hbp-tabs button.on{background:var(--hbp-acc,#c9a45c);color:#150d07;border-color:transparent}
.hbp h3{margin:.3em 0 0}
.hbp .hbp-tiles{grid-template-columns:repeat(auto-fill,minmax(6.8em,1fr));gap:.35em}
.hbp .hbp-tile{padding:.45em .6em;border-radius:12px;gap:.05em}.hbp .hbp-tile b{font-size:1.2em}
.hbp .hbp-tile span{font-size:max(.72em,11px)}.hbp .hbp-tile i{font-size:max(.7em,11px)}
.hbp .hbp-cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.6em,1fr));gap:.35em}
.hbp .hbp-rc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 .4em;padding:.4em .65em;border-radius:12px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));min-width:0;min-height:44px}
.hbp .hbp-rc:active{filter:brightness(1.2)}.hbp .hbp-rc.plain{cursor:default}
.hbp .hbp-rc b{font-size:.9em;white-space:nowrap}.hbp .hbp-rc .v{font-weight:800;font-size:1.05em;text-align:right}
.hbp .hbp-rc small{grid-column:1/-1;opacity:.7;font-size:max(.74em,11px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hbp .g{color:#8fd39a}.hbp .b{color:#e88a7a}
.hbp .hbp-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(11.5em,1fr));gap:.4em}
.hbp .hbp-pc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:2.6em 1fr auto;grid-template-rows:auto auto;gap:0 .6em;align-items:center;padding:.5em .65em;border-radius:14px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));min-width:0;min-height:44px}
.hbp .hbp-pc img{grid-row:1/3;width:2.6em;height:2.6em;border-radius:50%;object-fit:cover}
.hbp .hbp-pc b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hbp .hbp-pc .v{font-weight:800;font-size:1.15em}
.hbp .hbp-pc small{grid-column:2/4;opacity:.7;font-size:max(.74em,11px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hbp .hbp-rv{display:grid;grid-template-columns:1fr;gap:.7em}
@media(min-width:800px){.hbp .hbp-rv.m{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start}}
.hbp .hbp-nine{display:grid;grid-template-columns:3.4em repeat(9,minmax(0,1fr)) 2.8em;border:1px solid var(--hbp-line,rgba(255,255,255,.12));border-radius:12px;overflow:hidden;margin-bottom:.5em;text-align:center;font-variant-numeric:tabular-nums}
.hbp .hbp-nine>*{padding:.38em 0;border-top:1px solid var(--hbp-line,rgba(255,255,255,.08));font-style:normal;text-decoration:none;display:block;line-height:1.3}
.hbp .hbp-nine>.nh{border-top:0;background:rgba(255,255,255,.05);font-size:max(.78em,11px);opacity:.85}
.hbp .hbp-nine>.np{opacity:.7;font-size:.9em}
.hbp .hbp-nine>.nl{text-align:left;padding-left:.6em;font-size:max(.74em,11px);opacity:.75}
.hbp .hbp-nine>.ns{font-weight:800}.hbp .hbp-nine>.nt{font-weight:800}
.hbp .hbp-nine .ns.bd{color:#8fd39a}.hbp .hbp-nine .ns.eg{color:#150d07;background:#8fd39a}.hbp .hbp-nine .ns.bg{color:#e88a7a}.hbp .hbp-nine .ns.db{color:#150d07;background:#e88a7a}
.hbp .hbp-mapbox{min-height:15em}.hbp .hbp-mapbox .hmp{margin:0!important;border-radius:14px!important}.hbp .hbp-mapbox .hmp-map{height:15em!important;min-height:0!important}
.hbp .hbp-mapbox .hmp-ex:not(.hmp-ed){display:none}
.hbp .hbp-fg{display:grid;grid-template-columns:repeat(auto-fill,minmax(20em,1fr));gap:.45em}
.hbp .hbp-ft{border-radius:14px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));padding:.5em .65em}
.hbp .hbp-ft.me{border-color:var(--hbp-acc,#c9a45c)}
.hbp .hbp-ft .hd{display:grid;grid-template-columns:1.6em 1fr auto;gap:.5em;align-items:baseline}.hbp .hbp-ft .hd u{text-decoration:none;opacity:.7;font-weight:700}
.hbp .hbp-ft .hd .v{font-weight:800}.hbp .hbp-ft .hd small{grid-column:2/4;opacity:.7}
.hbp .hbp-ft .fs{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));text-align:center;font-size:.85em;margin-top:.25em;font-variant-numeric:tabular-nums}
.hbp .hbp-ft .fs i{font-style:normal;padding:.15em 0;border-radius:6px}.hbp .hbp-ft .fs i.bd{color:#8fd39a;font-weight:800}.hbp .hbp-ft .fs i.eg{background:#8fd39a;color:#150d07;font-weight:800}.hbp .hbp-ft .fs i.bg{color:#e88a7a}.hbp .hbp-ft .fs i.db{background:#e88a7a;color:#150d07}
.hbp .hbp-sum{display:flex;flex-wrap:wrap;gap:.3em .9em;align-items:baseline}.hbp .hbp-sum b{font-size:1.5em}`;

function cut(s,a,b){var i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)return null;return[i,j]}
function rep(s,a,b){var i=cut(s,a[0],a[1]);if(!i)throw new Error("marker "+a[0]);return s.slice(0,i[0])+b+s.slice(i[1])}

export const VIEWS = String.raw`function sgn(v){return v>0?"+"+v.toFixed(1):v<0?"−"+Math.abs(v).toFixed(1):"E"}
function cl(d){return d<0?"g":d>0?"b":""}
function sc(v,par){v=Number(v)||0;if(!v)return"";var d=v-par;return d<=-2?"eg":d<0?"bd":d>=2?"db":d>0?"bg":""}
function tiles(p,ids){var h=ids.map(function(i){return tile(p,i)}).join("");return h?'<div class="hbp-tiles">'+h+'</div>':""}
function rowH(date,sub,v,attr,c){return'<button class="hbp-rc" '+attr+'><b>'+esc(fmtDate(date))+'</b><span class="v '+(c||"")+'">'+esc(v)+'</span><small>'+esc(sub)+'</small></button>'}
function partnerCards(p){var g=p.glow,hist=g.history||[];return'<div class="hbp-pg">'+g.partnerList.map(function(x){var best=null;hist.forEach(function(h){if(h.partner&&(" / "+h.partner+" / ").indexOf(" / "+x.name+" / ")>=0&&(best===null||h.rel<best))best=h.rel});var k=M.profiles[x.name]?x.name:null,T=k?'button data-p="'+esc(k)+'"':'div';return'<'+T+' class="hbp-pc">'+avImg(x.name,false)+'<b>'+esc(x.name)+'</b><span class="v '+cl(x.avgRel)+'">'+sgn(x.avgRel)+'</span><small>'+x.rounds+(x.rounds==1?' round':' rounds')+' · '+x.wins+(x.wins==1?' win':' wins')+(best!==null?' · best '+H.fmt.rel(best):'')+'</small></'+(k?'button':'div')+'>'}).join("")+'</div>'}
function viewCard(p){
 var g=p.glow,s=p.skins,a=p.arcade,tg=handle(p),t=stack[stack.length-1],tabs=[["ov","Overview"]];
 if(g.history&&g.history.length)tabs.push(["rd","Rounds"]);if(g.partnerList&&g.partnerList.length)tabs.push(["pt","Partners"]);if(s.events)tabs.push(["sk","Skins"]);
 var tab=t.tab||"ov";if(!tabs.some(function(x){return x[0]===tab}))tab="ov";
 var h='<div class="hbp-hero"><button class="hbp-av" data-act="photo" aria-label="Change photo for '+esc(p.name)+'">'+avImg(p.key,true)+'<span class="ed">'+ICON_ED+'</span></button><div class="hbp-hm"><h2>'+esc(p.name)+'</h2><div class="hbp-chips">'+(tg?'<span class="hbp-chip">'+esc(tg)+'</span>':'')+(p.tag!=null?'<span class="hbp-chip">Bag tag #'+p.tag+'</span>':'')+(g.totalRounds?'<span class="hbp-chip">'+g.totalRounds+(g.totalRounds==1?' Glow round':' Glow rounds')+'</span>':'')+(g.totalWins?'<span class="hbp-chip">'+g.totalWins+(g.totalWins==1?' win':' wins')+'</span>':'')+'</div><div class="hbp-avs" id="hbp-avs"></div><button class="hbp-lnk" data-act="unphoto"'+(AVC[avKey(p.key)]?'':' hidden')+'>Use default icon</button></div></div>';
 if(tabs.length>1)h+='<div class="hbp-tabs" role="tablist">'+tabs.map(function(x){return'<button role="tab" data-tab="'+x[0]+'" class="'+(x[0]===tab?"on":"")+'" aria-selected="'+(x[0]===tab)+'">'+x[1]+'</button>'}).join("")+'</div>';
 if(tab==="ov"){
  h+='<h3>Highlights</h3>'+tiles(p,["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel","skins_total","skins_pay"]);
  if(g.totalRounds){var gl=M.stats.filter(function(x){return x.group==="Glow"&&["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel"].indexOf(x.id)<0&&val(x,p)!=null}).slice(0,12);h+='<h3>Glow</h3>'+tiles(p,gl.map(function(x){return x.id}))}
  if(a&&(a.plays||a.practice))h+='<h3>Arcade</h3>'+tiles(p,["arc_plays","arc_time","arc_wins","arc_practice"].filter(function(i){return M.statById[i]}));
  if(!g.totalRounds&&!s.events&&!(a&&a.plays))h+='<div class="hbp-note">No rounds recorded yet.</div>'}
 else if(tab==="rd")h+='<div class="hbp-cg">'+g.history.map(function(x,i){return rowH(x.date,placeS(x)+(x.partner?" · "+x.partner:""),H.fmt.rel(x.rel),'data-r="g|'+i+'"',cl(x.rel))}).join("")+'</div>';
 else if(tab==="pt")h+='<h3>Avg vs par</h3>'+partnerCards(p);
 else{var sk=M.stats.filter(function(x){return x.group==="Skins"&&val(x,p)!=null}).slice(0,10);h+=tiles(p,sk.map(function(x){return x.id}));if(s.history&&s.history.length)h+='<h3>Events</h3><div class="hbp-cg">'+s.history.map(function(x,i){return rowH(x.date,x.skins+" skin"+(x.skins===1?"":"s"),x.payout?H.fmt.money(x.payout):String(x.skins),'data-r="s|'+i+'"')}).join("")+'</div>'}
 MORE=null;
 return frame("Player",h,stack.length>1,'<button class="hbp-btn pri" data-act="share">Share</button>')}
function viewStat(p,sid){var st=M.statById[sid],d=drill(st,p),v=val(st,p),r=v==null?null:H.rankOf(M,sid,p.key);
 var h='<div class="hbp-sum"><span>'+esc(p.name)+'</span><b>'+(v==null?"—":esc(st.fmt(v)))+'</b>'+(r?'<span class="hbp-tag">'+(r.tie?"T":"#")+r.place+' of '+r.of+'</span>':'')+'</div>';
 if(d)h+='<div class="hbp-cg">'+(d.rows.length?d.rows.map(function(x){var idx=x.kind==="g"?p.glow.history.indexOf(x.h):p.skins.history.indexOf(x.h);return rowH(x.date,x.kind==="g"?(x.h.partner?x.h.partner:"Glow"):"Skins",x.out,'data-r="'+x.kind+'|'+idx+'"')}).join(""):'<div class="hbp-note">No rounds yet.</div>')+'</div>';
 h+='<div class="hbp-links"><button class="hbp-btn" data-board="'+sid+'">Leaderboard</button></div>';
 return frame(st.label,h,true)}
function par3(par){return par}
function nine(sc9,pars,a,b,lab){var hs="",ps="",ss="",tp=0,ts=0,i;for(i=a;i<b;i++){var v=Number(sc9[i])||0;hs+='<i class="nh">'+(i+1)+'</i>';ps+='<i class="np">'+pars[i]+'</i>';ss+='<i class="ns '+sc(v,pars[i])+'">'+(v||"–")+'</i>';tp+=Number(pars[i])||0;ts+=v}
 return'<div class="hbp-nine"><u class="nh nl">'+lab+'</u>'+hs+'<i class="nh">Tot</i><u class="np nl">Par</u>'+ps+'<i class="np">'+tp+'</i><u class="ns nl">Score</u>'+ss+'<i class="ns nt">'+(ts||"–")+'</i></div>'}
function viewField(p,date){var rd=M.rounds.find(function(r){return r.date===date});if(!rd)return frame("Round",'<div class="hbp-note">No results.</div>',true);
 var pars=rd.pars||[],rows=rd.rows.slice().sort(function(a,b){return a.place-b.place});
 var h='<div class="hbp-sum"><b>'+esc(fmtDate(date))+'</b><span>'+rows.length+' teams</span></div><div class="hbp-fg">'+rows.map(function(r){var me=r.partners.indexOf(p.key)>=0,s9=r.scores;
  var strip=s9&&pars.length?'<div class="fs">'+s9.slice(0,9).map(function(v,i){return'<i class="'+sc(v,pars[i])+'">'+(Number(v)||"–")+'</i>'}).join("")+'</div><div class="fs">'+s9.slice(9,18).map(function(v,i){return'<i class="'+sc(v,pars[i+9])+'">'+(Number(v)||"–")+'</i>'}).join("")+'</div>':"";
  return'<div class="hbp-ft'+(me?" me":"")+'"><div class="hd"><u>'+r.place+'</u><span>'+r.partners.map(nameLink).join(" / ")+'</span><b class="v '+cl(r.rel)+'">'+H.fmt.rel(r.rel)+'</b><small>'+r.total+' strokes</small></div>'+strip+'</div>'}).join("")+'</div>';
 return frame("Round",h,true)}
function viewRound(p,kind,idx){
 if(kind==="s"){var x=p.skins.history[idx];var h='<div class="hbp-sum"><b>'+esc(fmtDate(x.date))+'</b><span>'+x.skins+' skin'+(x.skins===1?"":"s")+' · '+H.fmt.money(x.payout)+(x.ace?' (incl. ace pot '+H.fmt.money(x.ace)+')':'')+'</span></div>';
  h+=(x.holes&&x.holes.length?'<div class="hbp-cg">'+x.holes.map(function(q){return'<div class="hbp-rc plain"><b>'+(q.n==="F"?"Front":"Back")+' '+esc(q.hole)+'</b><span class="v">'+H.fmt.money(q.v)+'</span><small>'+q.skins+' skin'+(q.skins===1?"":"s")+'</small></div>'}).join("")+'</div>':'<div class="hbp-note">No holes won.</div>');
  h+='<div class="hbp-links"><a class="hbp-btn" href="'+esc(OPT.base+OPT.skinsCard(x.date))+'">Open skins scorecard</a></div>';return frame("Skins event",h,true)}
 var x=p.glow.history[idx],mp=!!x.eventId;
 var h='<div class="hbp-sum"><b>'+esc(fmtDate(x.date))+'</b><span>'+placeS(x)+'</span><span>'+x.total+' <b class="'+cl(x.rel)+'" style="font-size:1em">'+H.fmt.rel(x.rel)+'</b></span>'+(function(){if(!x.partner)return"";var team=[p.name].concat(x.partner.split(" / "));return'<span>'+team.map(nameLink).join(" & ")+'</span>'})()+(x.pay?'<span>Won '+H.fmt.money(x.pay)+'</span>':'')+'</div>';
 var sc9=x.scores&&x.pars?nine(x.scores,x.pars,0,9,"Front")+nine(x.scores,x.pars,9,18,"Back"):'<div class="hbp-note">No hole scores.</div>';
 h+='<div class="hbp-rv'+(mp?" m":"")+'"><div>'+sc9+'</div>'+(mp?'<div class="hbp-mapbox" id="hbp-map"></div>':'')+'</div>';
 h+='<div class="hbp-links"><button class="hbp-btn pri" data-field="'+esc(x.date)+'">All scores</button><a class="hbp-btn" href="'+esc(OPT.base+OPT.scorecard(x.date))+'">Open scorecard</a>'+(x.eventId?'<a class="hbp-btn" target="_blank" rel="noopener" href="https://udisc.com/events/'+esc(x.eventId)+'">UDisc</a>':'')+'</div>';
 return frame("Round",h,true)}

`;

export function patchProfile(src){
 var s=src;
 s=rep(s,["function viewCard(p){","/* ---------- share card"],"VIEWS__"+"\n");
 s=s.replace("VIEWS__\n",function(){return VIEWS});
 s=s.replace("function esc(t){",function(){return "CSS+="+JSON.stringify(PROFILE_CSS)+";\nfunction esc(t){"});
 var pairs=[
  ['box.innerHTML=t.stat?viewStat(p,t.stat):t.round?viewRound(p,t.round[0],t.round[1]):viewCard(p);','if(window.HBMapRelease)HBMapRelease();box.innerHTML=t.field?viewField(p,t.field):t.stat?viewStat(p,t.stat):t.round?viewRound(p,t.round[0],t.round[1]):viewCard(p);if(t.round&&t.round[0]==="g"){var rx=p.glow.history[t.round[1]],mb=document.getElementById("hbp-map");if(rx&&rx.eventId&&mb){(function(){function go(){if(!window.HoleMap||!HoleMap.attach)return setTimeout(go,150);HoleMap.attach(mb,null,{layers:false});HoleMap.sync({active:true,done:true,glow:true,event:rx.eventId,cur:0})}if(!window.HoleMap){var c=document.createElement("link");c.rel="stylesheet";c.href="/holemap.css";document.head.appendChild(c);var sc=document.createElement("script");sc.src="/holemap.js";sc.onload=go;document.head.appendChild(sc)}else go()})()}}'],
  ['[data-more],[data-jump]");','[data-more],[data-jump],[data-tab],[data-field]");'],
  ['else if(el.hasAttribute("data-jump"))','else if(el.hasAttribute("data-tab")){t.tab=el.getAttribute("data-tab");t.y=0;paint()}else if(el.hasAttribute("data-field")){stack.push({key:t.key,field:el.getAttribute("data-field")});paint()}\n else if(el.hasAttribute("data-jump"))'],
  ['function closeQ(){if(ov){','function closeQ(){if(window.HBMapRelease)HBMapRelease();if(ov){']
 ];
 pairs.forEach(function(q){try{if(s.split(q[0]).length===2)s=s.split(q[0]).join(q[1])}catch(e){}});
 s=s.split("position:fixed;inset:0;").join("position:fixed;top:0;left:0;right:0;bottom:0;");
 return s}

export function patchStats(src){
 var s=src;
 var pairs=[
  ["return{partners:partsOf(p,canon),scores:sc,","return{id:p&&p.id,partners:partsOf(p,canon),scores:sc,"],
  ["r.holes=played;r.rel=r.total-par})","r.holes=played;r.rel=r.total-par;var __u=null;try{((((w.udiscSync||{}).latest||{}).rows)||[]).forEach(function(q){if(__u===null&&q.glowTeamId&&r.id&&q.glowTeamId===r.id&&typeof q.relativeScore===\"number\")__u=q.relativeScore})}catch(e){}if(__u!==null)r.rel=__u})"]
 ];
 pairs.forEach(function(q){if(s.split(q[0]).length===2)s=s.split(q[0]).join(q[1])});
 return s}