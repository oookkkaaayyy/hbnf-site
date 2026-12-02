/* HBNF home Stats sections: every view of the former /standings and /live pages, on the shared HBBoard rows and HBStats boards.
   Host calls HBMore.html(model) under the Trophy Race and HBMore.trophy(model,player) for each Trophy Race row. ES5 for iOS 12. */
(function(){
if(window.HBMore)return;
var VIEWS=[["awards","Awards"],["overall","Overall"],["glow","Glow"],["skins","Skins"],["live","Live"]];
var view="awards",all={},S=null,failed=false,stamp=0;
var SB="https://phcpbvuqibyarpfrftgx.supabase.co",KEY="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC";
function B(){return window.HBBoard}
function esc(s){return B().esc(s)}
function show(n){return B().names.get(n)}
function paint(){window.dispatchEvent(new Event("resize"))}
function today(){var d=new Date(),s;try{s=d.toLocaleDateString("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"});var m=/(\d\d)\D+(\d\d)\D+(\d{4})/.exec(s);if(m)return m[3]+"-"+m[1]+"-"+m[2]}catch(e){}return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function liveNow(m){var r=m.rounds[m.rounds.length-1];return r&&r.date===today()&&!r.locked?r:null}
function year(m){var r=m.rounds[m.rounds.length-1];return r?r.date.slice(0,4):String(new Date().getFullYear())}

/* Trophy Race row: gap to the leader, and tonight's score while a round is open */
function fa(v){v=Math.round(v*100)/100;return v===0?"E":(v<0?"\u2212":"+")+Math.abs(v).toFixed(2)}
function isQ(p){return p.q!==false}
function trophy(m,p){var l=null,out="",r=liveNow(m);m.season.forEach(function(x){if(isQ(x)&&(!l||x.avg<l.avg))l=x});if(l&&isQ(p)){var gap=Math.round((p.avg-l.avg)*100)/100;if(gap>0)out=" \u00b7 gap +"+gap.toFixed(2)}
 if(r)r.teams.forEach(function(t){if(t.names.indexOf(p.name)>=0)out+=" · tonight "+B().rel(t.rel)});return out}

function card(title,head,rows){return '<div class="card"><h3>'+title+"</h3>"+head+(rows||'<p class="sub">–</p>')+"</div>"}
function line(o){o.style="cursor:default";o.link=true;o.toggle="";return own(B().row(o))}
function own(h){return h.replace('class="sc2"','class="hbm-x"')}
function head(a,b,c){return own(B().head(a,b,c))}
function more(id,n){return n>10?'<button type="button" class="btn more" data-hbm-all="'+id+'">'+(all[id]?"Show top 10":"Show all "+n+" players")+"</button>":""}

function awards(m){var s=m.season.filter(isQ).sort(function(a,b){return a.avg-b.avg||b.rds-a.rds||a.name.localeCompare(b.name)}),all=m.season,y=year(m),h="";if(!s.length)return card("Awards","","");
 function a(label,names,val){if(names.length)h+=line({rank:"",names:names.map(show),sub:label,text:val})}
 function who(f){return s.filter(f).map(function(p){return p.name})}
 function same(v){return function(p){return Math.abs(p.avg-v)<1e-9}}
 var lo=s[0].avg;a("Trophy",who(same(lo)),fa(lo));
 var second=s.filter(function(p){return p.avg-lo>1e-9})[0];if(second)a("Runner-up",who(same(second.avg)),fa(second.avg));
 var mx=Math.max.apply(null,all.map(function(p){return p.rds}));a("Most rounds",all.filter(function(p){return p.rds===mx}).map(function(p){return p.name}),mx);
 var wm=Math.max.apply(null,all.map(function(p){return p.wins}));if(wm)a("Round wins",all.filter(function(p){return p.wins===wm}).map(function(p){return p.name}),wm);
 var best=null,aces={},live=liveNow(m);
 m.rounds.forEach(function(r){if(r.date.slice(0,4)!==y)return;
  if(r!==live)r.teams.forEach(function(t){if(t.thru>=18&&(!best||t.rel<best.t.rel))best={t:t,d:r.date}});
  String(r.ace||"").split(/\s*[,\/&]\s*/).forEach(function(n){if(n){n=show(n);aces[n]=(aces[n]||0)+1}})});
 if(best)a("Best round · "+best.d,best.t.names,B().rel(best.t.rel));
 var am=0,n;for(n in aces)if(aces[n]>am)am=aces[n];if(am)a("Aces",Object.keys(aces).filter(function(k){return aces[k]===am}).sort(),am);
 var f="";s.slice(0,4).forEach(function(p,i){f+=line({rank:p.rank,tie:p.tie,names:[show(p.name)],text:fa(p.avg),tone:p.avg<0?"neg":"pos",extra:p.rds})});
 return card("Awards","",h)+card("Finals field",head("Player","Avg","Rounds"),f)}

/* one leaderboard from the shared stats engine */
function aces(){var rows=[];Object.keys(S.profiles).forEach(function(k){var p=S.profiles[k],v=val(p,"glow_aces")+val(p,"skins_ace");if(v)rows.push({name:p.name,v:v})});rows.sort(function(a,b){return b.v-a.v||a.name.localeCompare(b.name)});var h="";rows.forEach(function(r){var place=1;rows.forEach(function(o){if(o.v>r.v)place++});h+=line({rank:place,names:[r.name],text:r.v,extra:""})});return card("Aces",head("Player","Aces",""),h)}
function stat(title,id,label,second){var b=S&&window.HBStats.board(S,id);if(!b)return card(title,"","");
 var f=b.stat.fmt,list=all[id]?b.rows:b.rows.slice(0,10),h="";
 list.forEach(function(r){var o={rank:r.place,tie:r.tie,names:[r.name],text:f(r.v),extra:""};
  if(second){var x=S.statById[second[1]].get(S.profiles[r.key]);o.extra=x==null?"–":x}h+=line(o)});
 return card(title,head("Player",label,second?second[0]:""),h+more(id,b.rows.length))}
function val(p,id){var v=S.statById[id].get(p);return v==null?0:v}
function overall(){var rows=Object.keys(S.profiles).map(function(k){var p=S.profiles[k];return{p:p,w:val(p,"glow_wins"),s:val(p,"skins_total"),a:val(p,"glow_aces")+val(p,"skins_ace"),tag:p.tag}})
  .filter(function(r){return r.w||r.s||r.a||r.tag!=null||val(r.p,"glow_rounds")})
  .sort(function(a,b){return b.w-a.w||b.s-a.s||b.a-a.a||a.p.name.localeCompare(b.p.name)});
 var h="",rkk=0;rows.forEach(function(r,i){var o=i&&rows[i-1];if(!o||o.w!==r.w||o.s!==r.s||o.a!==r.a)rkk=i+1;r.rk=rkk;r.tie=rows.some(function(u){return u!==r&&u.w===r.w&&u.s===r.s&&u.a===r.a})});(all.overall?rows:rows.slice(0,10)).forEach(function(r,i){h+=line({rank:r.rk,tie:r.tie,names:[r.p.name],sub:(r.tag!=null?"Tag "+r.tag+" · ":"")+"Aces "+r.a,text:r.w,extra:r.s})});
 return card("Overall",head("Player","Wins","Skins"),h+more("overall",rows.length))}
function live(m){var r=m.rounds[m.rounds.length-1];if(!r)return card("Live","","");
 var done=r.teams.every(function(t){return t.thru>=18}),state=r.locked?"Final":done?"Complete":r.date===today()?"Live":"Open";
 var age=stamp?Math.max(0,Math.round((Date.now()-stamp)/60000)):null;
 var info=state+" · "+r.date+" · "+r.teams.length+" teams"+(age==null?"":" · score age "+(age<60?age+"m":age<1440?Math.floor(age/60)+"h":Math.floor(age/1440)+"d"));
 var h='<p class="sub">'+esc(info)+"</p>";h+=head("Team","Par","Strokes");
 r.teams.forEach(function(t){h+=line({rank:t.rank,tie:t.tie,names:t.names.map(show),sub:"thru "+t.thru+"/18",score:t.rel,extra:t.raw})});
 return card("Live","",h)}

function html(m){if(!B())return"";
 var h='<div class="hbm-tabs" role="tablist" aria-label="Stats">';
 VIEWS.forEach(function(v){h+='<button type="button" role="tab" data-hbm="'+v[0]+'" aria-selected="'+(v[0]===view)+'">'+v[1]+"</button>"});h+="</div>";
 if(view==="awards")return h+awards(m);
 if(view==="live")return h+live(m);
 if(!S)return h+'<div class="card"><p class="sub">'+(failed?"Offline":"Loading")+"</p></div>";
 if(view==="overall")return h+overall();
 if(view==="glow")return h+stat("Wins","glow_wins","Wins")+stat("Best round","glow_bestraw","Strokes")+stat("Average round","glow_avgraw","Avg",["Rounds","glow_rounds"])+stat("Rounds played","glow_rounds","Rounds");
 return h+stat("Skins","skins_total","Skins")+stat("Front nine","skins_front","Skins")+stat("Back nine","skins_back","Skins")+aces()}
window.HBMore={html:html,trophy:trophy};

/* Gap and Tonight join the host's season tiles */
function tiles(){var a=document.querySelectorAll("#main .row.hasmx:not([data-hbm-gap])"),i;for(i=0;i<a.length;i++){var r=a[i],sm=r.querySelector(".nm small"),mx=r.querySelector(".mx");if(!sm||!mx)continue;r.setAttribute("data-hbm-gap","1");var g=/gap (\+[\d.]+)/.exec(sm.textContent),t=/tonight (\S+)/.exec(sm.textContent);add(mx,"Gap",g?g[1]:"–");if(t)add(mx,"Tonight",t[1]);mx.style.gridTemplateColumns="repeat(2,minmax(0,1fr))"}}
function add(mx,l,v){var c=document.createElement("div"),i=document.createElement("i"),b=document.createElement("b");i.textContent=l;b.textContent=v;c.appendChild(i);c.appendChild(b);mx.appendChild(c)}
var css=document.createElement("style");css.textContent="#main .card.lb .row.hasmx .nm .av,#main .card.lb .row.hasmx .nm .av>*{width:60px!important;height:60px!important}#main .row .hbm-x,#main .head .hbm-x{flex:none;min-width:4.6em;margin-left:10px;text-align:right;font-variant-numeric:tabular-nums}.hbm-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.hbm-tabs button{flex:1 1 56px;min-height:44px;padding:0 8px;font:inherit;font-weight:700;color:inherit;background:transparent;border:1px solid var(--line);border-radius:999px;cursor:pointer}.hbm-tabs button[aria-selected=true]{background:#b7c98f;border-color:#b7c98f;color:#292119}";
document.head.appendChild(css);

/* old addresses: /standings#glow, /live#awards and friends open the matching section */
function route(){var h=location.hash.slice(1),q=/[?&]v=(standings)\b/.exec(location.search),tab=null;
 var map={all:"overall",overall:"overall",glow:"glow",skins:"skins",season:"glow",awards:"awards",trophy:"awards",live:"round",tags:"tags"};
 if(map.hasOwnProperty(h))tab=map[h];else if(q&&(!h||h==="stats"))tab="overall";
 if(!tab)return;var top=tab==="round"||tab==="tags"?tab:"season";if(top==="season")view=tab;
 var n=0;(function go(){var b=document.querySelector('#tabs button[data-tab="'+top+'"]'),m=window.__HBNF_PUBLIC;
  if(b&&m&&m.S.model){b.click();if(top==="season"&&h!=="trophy"&&h!=="season")setTimeout(function(){var t=document.querySelector(".hbm-tabs");if(t)window.scrollTo(0,Math.max(0,t.getBoundingClientRect().top+window.pageYOffset-90))},900);return}if(++n<60)setTimeout(go,250)})()}
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-hbm],[data-hbm-all]");if(!t)return;
 var v=t.getAttribute("data-hbm"),a=t.getAttribute("data-hbm-all");if(v)view=v;else all[a]=!all[a];paint()});
window.addEventListener("hashchange",route);

function when(){var x=new XMLHttpRequest();x.open("GET",SB+"/rest/v1/league_state?id=eq.1&select=updated_at",true);x.setRequestHeader("apikey",KEY);x.setRequestHeader("Authorization","Bearer "+KEY);
 x.onload=function(){try{stamp=Date.parse(JSON.parse(x.responseText)[0].updated_at)||0;paint()}catch(e){}};x.send()}
function stats(){window.HBStats.load().then(function(m){S=m;failed=false;paint()}).catch(function(){failed=true;paint()})}
var tries=0,base=(document.currentScript&&document.currentScript.src||"").replace(/[^\/]*$/,"")||"profile/";
function ready(){if(window.HBStats)return stats();
 if(++tries===12){["hbdata.js","hbseason.js","hbstats.js"].reduce(function(next,f){return function(){next();var s=document.createElement("script");s.src=base+f;s.async=false;document.head.appendChild(s)}},function(){})()}
 if(tries<80)setTimeout(ready,250);else{failed=true;paint()}}
function start(){var q=0;new MutationObserver(function(){if(!q)q=setTimeout(function(){q=0;tiles()},60)}).observe(document.body,{childList:true,subtree:true});route();ready();when();setInterval(function(){if(document.visibilityState!=="hidden"){when();if(S)stats()}},60000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
