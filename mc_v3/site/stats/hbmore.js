/* HBBoard companion. hbnf-edge serves this file only while it contains the word HBBoard: do not remove. */
/* HBNF Stats screen (home Stats view): season first, then league, players and skins. Reads the shared HBStats model.
   Owns #hbx beside the host's #cols. Host still calls HBMore.html/trophy, which now return nothing. ES5 for iOS 12. */
(function(){
if(window.HBMore)return;
var TABS=[["season","Season"],["league","League"],["players","Players"],["skins","Skins"]];
var tab="season",metric="avg",smet="skins",week="",open={},S=null,failed=false,box=null,last="";
var LINE=["#f0d58c","#b7c98f","#e2a066","#8fc3cf","#d7a3c4"];
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function nm(n){return'<span class="hbp-n" data-hbp-name="'+esc(n)+'">'+esc(n)+"</span>"}
function names(a){return a.map(nm).join(" &amp; ")}
function rel(v){v=Math.round(v*10)/10;return v===0?"E":(v>0?"+":"−")+Math.abs(v)}
function rel2(v){v=Math.round(v*100)/100;return v===0?"E":(v>0?"+":"−")+Math.abs(v).toFixed(2)}
function money(v){return"$"+(Math.round(v*100)/100).toFixed(2).replace(/\.00$/,"")}
function f1(v){return(Math.round(v*10)/10).toFixed(1)}
function md(d){return(+d.slice(5,7))+"/"+(+d.slice(8,10))}
function today(){try{return new Date().toLocaleDateString("en-CA",{timeZone:"America/Los_Angeles"})}catch(e){return"9999"}}

/* ---------- season numbers ---------- */
function season(){
 var td=today(),y="";S.rounds.forEach(function(r){if(r.date<=td&&r.rows.length)y=r.date.slice(0,4)});
 var R=S.rounds.filter(function(r){return r.date.slice(0,4)===y&&r.date<=td&&r.rows.length}),P={};
 function g(n){return P[n]||(P[n]={name:n,rds:0,rel:0,wins:0,best:null,bird:0,holes:0,scored:0,money:0,aces:0,series:[]})}
 var rounds=R.map(function(r,i){var field=0,win=null,low=null,b=0,pa=0,o=0,aced={};
  r.rows.forEach(function(row){field+=row.partners.length;if(low===null||row.rel<low)low=row.rel;if(row.win&&!win)win=row;
   var bird=0,holes=0,ace=false;(row.scores||[]).forEach(function(v,h){var s=Number(v);if(!s)return;var d=s-((r.pars&&r.pars[h])||3);holes++;if(d<0){bird++;b++}else if(d===0)pa++;else o++;if(s===1)ace=true});
   row.partners.forEach(function(n){var p=g(n);p.rds++;p.rel+=row.rel;p.series.push([i,p.rel/p.rds]);if(row.win)p.wins++;if(p.best===null||row.rel<p.best){p.best=row.rel;p.bestDate=r.date}if(holes){p.bird+=bird;p.holes+=holes;p.scored++}if(ace)aced[n]=1})});
  (r.ace||[]).forEach(function(n){aced[n]=1});Object.keys(aced).forEach(function(n){g(n).aces++});
  win=win||r.rows.filter(function(x){return x.place===1})[0]||r.rows[0];
  return{date:r.date,field:field,win:win,rel:win.rel,b:b,p:pa,o:o}});
 Object.keys(P).forEach(function(n){(S.profiles[n]?S.profiles[n].glow.history:[]).forEach(function(h){if(h.date.slice(0,4)===y)P[n].money+=h.pay||0})});
 (((window.HBDATA||{}).legacy||{}).events||[]).forEach(function(ev){var m=/^(\d+)\/(\d+)\/(\d+)$/.exec(ev.date);if(!m||(m[3].length<4?"20"+m[3]:m[3])!==y)return;(ev.winners||[]).forEach(function(w){var n=S.canon(w.name);if(P[n])P[n].money+=Number(w.payout)||0})});
 var T=Object.keys(S.trophy).map(function(n){var t=S.trophy[n];return{name:n,avg:t.avg,q:t.q,rounds:t.rounds,rank:t.rank,tie:t.tie}}).filter(function(t){return t.rounds})
  .sort(function(a,b){return(b.q-a.q)||a.avg-b.avg||b.rounds-a.rounds||a.name.localeCompare(b.name)});
 return{year:y,rounds:rounds,P:P,list:Object.keys(P).map(function(n){return P[n]}),trophy:T}}

/* competition ranking over a sorted list */
function ranked(list,get,asc,tieName){var a=list.filter(function(p){var v=get(p);return v!==null&&v!==undefined}).map(function(p){return{name:p.name,v:get(p)}});
 a.sort(function(x,y){return(asc?x.v-y.v:y.v-x.v)||x.name.localeCompare(y.name)});
 a.forEach(function(r,i){r.rk=i&&Math.abs(a[i-1].v-r.v)<1e-9?a[i-1].rk:i+1});
 a.forEach(function(r){r.tie=a.filter(function(o){return o.rk===r.rk}).length>1});return a}
function rk(r){return r.rk?(r.tie?"T":"")+r.rk:""}
/* one bar row used by every ranking on this screen; bar length is relative to the list's range */
function bars(rows,fmt,asc,sub,go){if(!rows.length)return'<p class="hbx-none">–</p>';
 var vals=rows.map(function(r){return r.v}),mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);
 return rows.map(function(r){var w=mx===mn?100:asc?18+82*(mx-r.v)/(mx-mn):mx<=0?18+82*(mx-r.v)/(mx-mn):Math.max(4,100*r.v/mx);
  return'<div class="hbx-r"><i>'+rk(r)+'</i><div class="hbx-m"><div class="hbx-n">'+nm(r.name)+(sub?"<small>"+sub(r)+"</small>":"")+'</div><div class="hbx-t"><u style="width:'+Math.round(w)+'%"></u></div></div>'+(go?'<button type="button" class="hbx-v" '+go(r)+'>'+fmt(r.v)+" \u203a</button>":"<b>"+fmt(r.v)+"</b>")+"</div>"}).join("")}
function more(id,n,cut){return n>cut?'<button type="button" class="hbx-more" data-hbx-more="'+id+'">'+(open[id]?"Show fewer":"Show all "+n)+"</button>":""}
function card(title,body,cls){return'<section class="hbx-card'+(cls?" "+cls:"")+'">'+(title?"<h3>"+title+"</h3>":"")+body+"</section>"}
function board(id,title,rows,fmt,asc,cut,sub,go){return card(title,bars(open[id]?rows:rows.slice(0,cut),fmt,asc,sub,go)+more(id,rows.length,cut))}
function prof(tabId){return function(r){return'data-hbx-prof="'+esc(r.name)+'" data-hbx-ptab="'+tabId+'"'}}

/* ---------- charts (inline SVG, drawn at a fixed 360 wide and scaled) ---------- */
function tx(x,y,s,c,a){return'<text x="'+x+'" y="'+y+'" text-anchor="'+(a||"middle")+'"'+(c?' class="'+c+'"':"")+">"+s+"</text>"}
/* a whole column is the button: it opens that round (or that week's skins) */
/* data-lg-ignore: a season of chart columns cannot be 40px each; the whole column is the target and the same rounds are full-size rows elsewhere */
function hit(x,w,h,it){return(it.go?'<g data-lg-ignore class="go" role="button" tabindex="0" aria-label="'+it.l+'" '+it.go+'>':"<g>")+'<rect x="'+x.toFixed(1)+'" y="0" width="'+w.toFixed(1)+'" height="'+h+'" fill="transparent"/>'}
function rd(d){return'data-hbx-round="'+d+'"'}
function columns(title,items,fmt){var n=items.length;if(!n)return"";var W=360,H=150,max=1,s="",step=W/n,every=Math.ceil(n/9);
 items.forEach(function(it){max=Math.max(max,Math.abs(it.v))});
 items.forEach(function(it,i){var h=Math.max(3,Math.abs(it.v)/max*98),x=i*step+step*.14,y=122-h;
  s+=hit(i*step,step,150,it)+'<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(step*.72).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="'+(it.hi?"#f0d58c":"#a9b985")+'"/>'+tx((i*step+step/2).toFixed(1),(y-4).toFixed(1),fmt(it.v),"v");
  if((n-1-i)%every===0)s+=tx((i*step+step/2).toFixed(1),140,it.l);s+="</g>"});
 return card(title,'<svg viewBox="-8 0 376 '+H+'" role="group" aria-label="'+esc(title)+'">'+s+"</svg>")}
function mix(rounds){var r=rounds.filter(function(x){return x.b+x.p+x.o>0});if(!r.length)return"";var W=360,n=r.length,step=W/n,s="",every=Math.ceil(n/9),tb=0,tp=0,to=0;
 r.forEach(function(x,i){s+=hit(i*step,step,146,{l:md(x.date),go:rd(x.date)});var t=x.b+x.p+x.o,y=4,X=(i*step+step*.14).toFixed(1),wd=(step*.72).toFixed(1);tb+=x.b;tp+=x.p;to+=x.o;
  [[x.b,"#a9d18e"],[x.p,"#6f6552"],[x.o,"#e08f72"]].forEach(function(q){var h=q[0]/t*118;if(h)s+='<rect x="'+X+'" y="'+y.toFixed(1)+'" width="'+wd+'" height="'+h.toFixed(1)+'" fill="'+q[1]+'"/>';y+=h});
  if((n-1-i)%every===0)s+=tx((i*step+step/2).toFixed(1),138,md(x.date));s+="</g>"});
 var T=tb+tp+to;function k(c,l,v){return'<span><u style="background:'+c+'"></u>'+l+" <b>"+Math.round(v/T*100)+"%</b></span>"}
 return card("Scoring mix",'<div class="hbx-key">'+k("#a9d18e","Birdie or better",tb)+k("#6f6552","Par",tp)+k("#e08f72","Bogey or worse",to)+'</div><svg viewBox="-8 0 376 146" role="group" aria-label="Scoring mix by round">'+s+"</svg>")}
function race(D){var top=D.trophy.filter(function(t){return t.q}).slice(0,5),n=D.rounds.length;if(top.length<2||n<2)return"";
 var vals=[];top.forEach(function(t){var p=D.P[t.name];if(p)p.series.forEach(function(q){if(q[0]>=2)vals.push(q[1])})});if(!vals.length)return"";
 var lo=Math.floor(Math.min.apply(null,vals)),hi=Math.ceil(Math.max.apply(null,vals));if(hi===lo)hi++;
 function X(i){return 30+(i-2)/Math.max(1,n-3)*322}function Y(v){return 10+(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)*150}
 var s="",st=Math.max(1,Math.round((hi-lo)/4)),v;for(v=lo;v<=hi;v+=st)s+='<line x1="30" x2="352" y1="'+Y(v)+'" y2="'+Y(v)+'"/>'+tx(24,Y(v)+4,rel(v),"","end");
 var every=Math.ceil((n-2)/7),i,hits="",cw=322/Math.max(1,n-3);for(i=2;i<n;i++)hits+=hit(X(i)-cw/2,cw,184,{l:md(D.rounds[i].date),go:rd(D.rounds[i].date)})+"</g>";for(i=2;i<n;i++)if((n-1-i)%every===0)s+=tx(X(i),178,md(D.rounds[i].date));
 top.slice().reverse().forEach(function(t){var k=top.indexOf(t),p=D.P[t.name];if(!p)return;var pts=p.series.filter(function(q){return q[0]>=2}).map(function(q){return X(q[0]).toFixed(1)+","+Y(q[1]).toFixed(1)});if(!pts.length)return;var end=pts[pts.length-1].split(",");
  s+='<polyline points="'+pts.join(" ")+'" fill="none" stroke="'+LINE[k]+'" stroke-width="'+(k?2.2:3.4)+'" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+end[0]+'" cy="'+end[1]+'" r="3.6" fill="'+LINE[k]+'"/>'});
 return card("The race",'<svg viewBox="0 0 372 184" role="group" aria-label="Season average by round, top five">'+s+hits+'</svg><div class="hbx-key">'+top.map(function(t,k){return'<span><u style="background:'+LINE[k]+'"></u>'+nm(t.name)+" <b>"+rel2(t.avg)+"</b></span>"}).join("")+"</div>","hbx-wide")}

/* ---------- views ---------- */
function av(n){return window.HBProfile&&HBProfile.avatar&&S.profiles[n]?'<span class="hbx-av">'+HBProfile.avatar(n)+"</span>":""}
function trophy(D){var T=D.trophy,q=T.filter(function(t){return t.q});if(!q.length)return"";
 var pod=q.slice(0,3),order=pod.length===3?[pod[1],pod[0],pod[2]]:pod;
 var h='<div class="hbx-pod">'+order.map(function(t){var p=D.P[t.name]||{wins:0};return'<div class="p'+Math.min(3,t.rank)+'"><i>'+(t.tie?"T":"")+t.rank+"</i>"+av(t.name)+nm(t.name)+'<button type="button" class="hbx-v" data-hbx-prof="'+esc(t.name)+'" data-hbx-ptab="rd">'+rel2(t.avg)+"</button><small>"+t.rounds+" rds · "+p.wins+(p.wins===1?" win":" wins")+"</small></div>"}).join("")+"</div>";
 var cut=q.length>8?q[7].avg:null,fin=q.filter(function(t,i){return i<8||(cut!==null&&Math.abs(t.avg-cut)<1e-9)}).length;
 var list=open.trophy?T:q.slice(0,Math.max(fin,8)),lead=q[0].avg,worst=q[q.length-1].avg;
 h+=list.slice(3).map(function(t,i){var at=i+3,w=worst===lead?100:Math.max(8,100-80*(t.avg-lead)/(worst-lead)),p=D.P[t.name]||{wins:0};
  return(at===fin?'<div class="hbx-cut">Finals cut</div>':"")+'<div class="hbx-r"><i>'+(t.q?(t.tie?"T":"")+t.rank:"")+'</i><div class="hbx-m"><div class="hbx-n">'+nm(t.name)+"<small>"+t.rounds+" rds · "+p.wins+(p.wins===1?" win":" wins")+(t.q?" · +"+(t.avg-lead).toFixed(2):"")+'</small></div><div class="hbx-t"><u style="width:'+(t.q?Math.round(w):0)+'%"></u></div></div><button type="button" class="hbx-v" data-hbx-prof="'+esc(t.name)+'" data-hbx-ptab="rd">'+rel2(t.avg)+" \u203a</button></div>"}).join("");
 return card(D.year+" Trophy Race",h+more("trophy",T.length,list.length===T.length&&!open.trophy?T.length:Math.max(fin,8)),"hbx-wide")}
function seasonView(D){var L=D.list;
 function sub(r){return r.rds+(r.rds===1?" round":" rounds")}
 var h=trophy(D)+race(D)+'<div class="hbx-grid">'+
  board("wins","Wins",ranked(L,function(p){return p.wins||null}),String,false,3,null,prof("rd"))+
  board("best","Best round",ranked(L,function(p){return p.best},true),rel,true,3,null,function(r){return'data-hbx-prof="'+esc(r.name)+'" data-hbx-date="'+D.P[r.name].bestDate+'"'})+
  board("bird","Birdies a round",ranked(L,function(p){return p.scored>=3?p.bird*18/p.holes:null}),f1,false,3,null,prof("ov"))+
  board("money","Winnings",ranked(L,function(p){return p.money||null}),money,false,3,null,prof("rd"))+
  board("rds","Rounds played",ranked(L,function(p){return p.rds}),String,false,3,null,prof("rd"))+
  board("aces","Aces",ranked(L,function(p){return p.aces||null}),String,false,3,null,prof("rd"))+"</div>";
 h+=card("Latest rounds",D.rounds.slice(-(open.latest?D.rounds.length:4)).reverse().map(function(r){return'<div class="hbx-r go" '+rd(r.date)+'><i class="d">'+md(r.date)+'</i><div class="hbx-m"><div class="hbx-n">'+names(r.win.partners)+"<small>"+r.field+" players</small></div></div><button type=\"button\" class=\"hbx-v\" "+rd(r.date)+">"+rel(r.rel)+" \u203a</button></div>"}).join("")+more("latest",D.rounds.length,4),"hbx-wide");
 return h}
function leagueView(D){var R=D.rounds,n=R.length;if(!n)return"";var w=0,f=0,best=R[0],big=R[0];
 R.forEach(function(r){w+=r.rel;f+=r.field;if(r.rel<best.rel)best=r;if(r.field>big.field)big=r});
 function t(l,v,s,go){var tag=go?"button":"div";return"<"+tag+(go?' type="button" '+go:"")+"><span>"+l+(go?" \u203a":"")+"</span><b>"+v+"</b>"+(s?"<small>"+s+"</small>":"")+"</"+tag+">"}
 return'<div class="hbx-tiles">'+t("Rounds",n,"",'data-hbx="season" data-hbx-open="latest"')+t("Players",D.list.length,"",'data-hbx="players"')+t("Avg field",f1(f/n))+t("Avg winning score",rel(w/n))+t("Best round",rel(best.rel),md(best.date),rd(best.date))+t("Biggest field",big.field,md(big.date),rd(big.date))+"</div>"+
  '<div class="hbx-grid two">'+columns("Winning score",R.map(function(r){return{v:r.rel,l:md(r.date),hi:r.rel===best.rel,go:rd(r.date)}}),rel)+columns("Players",R.map(function(r){return{v:r.field,l:md(r.date),hi:r.field===big.field,go:rd(r.date)}}),String)+mix(R)+
  board("lw","Most wins",ranked(D.list,function(p){return p.wins||null}),String,false,8,null,prof("rd"))+"</div>"}
var MET=[["avg","Average"],["wins","Wins"],["rds","Rounds"],["best","Best"],["bird","Birdies"],["money","Winnings"],["career","All-time wins"],["rate","Birdie rate"]];
function chips(list,cur,attr){return'<div class="hbx-chips">'+list.map(function(m){return'<button type="button" '+attr+'="'+m[0]+'" aria-pressed="'+(m[0]===cur)+'">'+m[1]+"</button>"}).join("")+"</div>"}
function stat(id){var b=window.HBStats.board(S,id);return b?b.rows.map(function(r){return{name:r.name,v:r.v,rk:r.place,tie:r.tie}}):[]}
function playersView(D){var L=D.list,rows,fmt=String,asc=false;
 if(metric==="avg"){rows=ranked(L,function(p){return p.rds>=3?p.rel/p.rds:null},true);fmt=rel2;asc=true}
 else if(metric==="wins")rows=ranked(L,function(p){return p.wins});
 else if(metric==="rds")rows=ranked(L,function(p){return p.rds});
 else if(metric==="best"){rows=ranked(L,function(p){return p.best},true);fmt=rel;asc=true}
 else if(metric==="bird"){rows=ranked(L,function(p){return p.scored?p.bird*18/p.holes:null});fmt=f1}
 else if(metric==="money"){rows=ranked(L,function(p){return p.money||null});fmt=money}
 else if(metric==="career")rows=stat("glow_wins");
 else{rows=stat("glow_birdierate");fmt=function(v){return Math.round(v*100)+"%"}}
 return chips(MET,metric,"data-hbx-met")+card("",bars(open.pl?rows:rows.slice(0,15),fmt,asc,null,metric==="best"?function(r){return'data-hbx-prof="'+esc(r.name)+'" data-hbx-date="'+D.P[r.name].bestDate+'"'}:prof(metric==="bird"||metric==="rate"?"ov":"rd"))+more("pl",rows.length,15),"hbx-wide")}
var SKM=[["skins","Skins"],["pay","Winnings"],["front","Front 9"],["back","Back 9"],["ace","Ace pots"]];
function skinsView(){var id={skins:"skins_total",pay:"skins_pay",front:"skins_front",back:"skins_back",ace:"skins_ace"}[smet],rows=stat(id),weeks={};
 Object.keys(S.profiles).forEach(function(k){S.profiles[k].skins.history.forEach(function(x){weeks[x.date]=(weeks[x.date]||0)+x.skins})});
 var w=Object.keys(weeks).sort().slice(-18);
 return chips(SKM,smet,"data-hbx-sk")+card("",bars(open.sk?rows:rows.slice(0,10),smet==="pay"?money:String,false,null,prof("sk"))+more("sk",rows.length,10),"hbx-wide")+columns("Most skins each week",w.map(function(d){var top=0;Object.keys(S.profiles).forEach(function(k){S.profiles[k].skins.history.forEach(function(x){if(x.date===d&&x.skins>top)top=x.skins})});return{v:top,l:md(d),hi:d===week,go:'data-hbx-week="'+d+'"'}}),String)+weekCard()}
function weekCard(){if(!week)return"";var rows=[],ix={};Object.keys(S.profiles).forEach(function(k){S.profiles[k].skins.history.forEach(function(x,i){if(x.date===week&&x.skins){rows.push({name:k,v:x.skins});ix[k]=i}})});
 return card("Skins "+md(week),bars(ranked(rows,function(p){return p.v}),String,false,null,function(r){return'data-hbx-prof="'+esc(r.name)+'" data-hbx-skin="'+ix[r.name]+'"'}),"hbx-wide")}

function year(){var td=today(),y="Season";S.rounds.forEach(function(r){if(r.date<=td&&r.rows.length)y=r.date.slice(0,4)});return y}
function view(){
 var h='<div class="hbx-tabs" role="tablist" aria-label="Stats">'+TABS.map(function(v){return'<button type="button" role="tab" data-hbx="'+v[0]+'" aria-selected="'+(v[0]===tab)+'">'+(v[0]==="season"&&S?year():v[1])+"</button>"}).join("")+"</div>";
 if(!S)return h+card("",'<p class="hbx-none">'+(failed?"Offline":"Loading")+"</p>");
 var D=season();
 return h+(tab==="season"?seasonView(D):tab==="league"?leagueView(D):tab==="players"?playersView(D):skinsView())}
function on(){var b=document.getElementById("t-season");return!!(b&&b.getAttribute("aria-selected")==="true"&&!/^#(tags|p\/)/.test(location.hash))}
function draw(){var cols=document.getElementById("cols");if(!cols)return;var show=on();
 if(document.body.classList.contains("hbx-on")!==show)document.body.classList.toggle("hbx-on",show);
 if(!show)return;
 if(!box||!box.parentNode){box=document.createElement("div");box.id="hbx";cols.parentNode.insertBefore(box,cols);last=""}
 var h=view();if(h===last)return;last=h;box.innerHTML=h;if(window.HBProfile&&HBProfile.syncAvatars)HBProfile.syncAvatars(box)}

var C="body.hbx-on #cols{display:none!important}body:not(.hbx-on) #hbx{display:none}"+
"#hbx{grid-column:1 / -1;box-sizing:border-box;margin:6px 8px 0;width:calc(100% - 16px);min-width:0;align-self:flex-start;display:flex;flex-direction:column;grid-gap:10px;gap:10px;padding-bottom:24px}#hbx>*{flex:none;min-width:0}"+
"#hbx .hbx-tabs{display:flex;border:1px solid var(--line);border-radius:999px;padding:3px}#hbx button{font:inherit;color:inherit;cursor:pointer;background:transparent;-webkit-appearance:none}"+
"#hbx .hbx-tabs button{flex:1 1 0;min-width:0;min-height:44px;border:0;border-radius:999px;font-weight:700;font-size:15px}#hbx .hbx-tabs button[aria-selected=true]{background:#b7c98f;color:#292119}"+
"#hbx .hbx-card{border:1px solid var(--line);border-radius:16px;background:rgba(255,238,205,.045);padding:12px 12px 8px;min-width:0}#hbx h3{margin:0 0 8px;font-size:15px;font-weight:700;color:#b7c98f}"+
"#hbx .hbx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));grid-gap:10px;gap:10px;align-items:start}#hbx .hbx-grid.two{grid-template-columns:repeat(auto-fill,minmax(330px,1fr))}@media(max-width:420px){#hbx .hbx-grid,#hbx .hbx-grid.two{grid-template-columns:minmax(0,1fr)}}"+
"#hbx .hbx-r{display:flex;align-items:center;grid-gap:10px;gap:10px;min-height:48px;border-top:1px solid var(--line);padding:3px 0}#hbx h3+.hbx-r{border-top:0}#hbx .hbx-r>i{flex:none;width:30px;font-style:normal;font-weight:700;font-size:14px;color:#b7c98f;text-align:center}#hbx .hbx-r>i.d{width:40px;font-size:12px}"+
"#hbx .hbx-m{flex:1;min-width:0}#hbx .hbx-n{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:8px;font-size:16px;font-weight:700;min-width:0}#hbx .hbx-n small{font-size:12px;font-weight:400;opacity:.75}"+
"#hbx .hbx-t{height:5px;border-radius:3px;background:rgba(255,238,205,.08);margin-top:4px;overflow:hidden}#hbx .hbx-t u{display:block;height:100%;border-radius:3px;background:#a9b985;text-decoration:none}"+
"#hbx .hbx-r>b{flex:none;min-width:56px;text-align:right;font-size:17px;font-variant-numeric:tabular-nums}"+
"#hbx .hbx-pod{display:flex;align-items:flex-end;grid-gap:8px;gap:8px;margin-bottom:8px}#hbx .hbx-pod>div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;border:1px solid var(--line);border-radius:14px;padding:8px 4px 10px;background:rgba(255,238,205,.05)}#hbx .hbx-pod>div.p1{padding-top:16px;padding-bottom:16px;border-color:#f0d58c;background:rgba(240,213,140,.1)}"+
"#hbx .hbx-pod i{font-style:normal;font-weight:700;font-size:14px;color:#f0d58c}#hbx .hbx-pod .hbp-n{font-size:16px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hbx .hbx-pod b{font-size:22px;color:#b7c98f;line-height:1.2}#hbx .hbx-pod small{font-size:11px;opacity:.75}"+
"#hbx .hbx-av{display:block;width:48px;height:48px;margin:4px 0}#hbx .hbx-av>*{width:48px!important;height:48px!important;border-radius:50%}"+
"#hbx .hbx-cut{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:#e2a066;padding:2px 0}#hbx .hbx-cut:before,#hbx .hbx-cut:after{content:'';flex:1;border-top:2px dashed #e2a066;opacity:.6}"+
"#hbx svg{display:block;width:100%;height:auto;max-height:260px}#hbx svg text{font-size:11px;fill:#d9cdb8;font-family:inherit}#hbx svg text.v{font-weight:700;fill:#f4e9d6}#hbx svg line{stroke:rgba(255,238,205,.12)}"+
"#hbx .hbx-key{display:flex;flex-wrap:wrap;column-gap:14px;font-size:13px;margin:4px 0}#hbx .hbx-key span{display:inline-flex;align-items:center;gap:5px;min-height:40px}#hbx .hbx-key u{width:10px;height:10px;border-radius:50%;text-decoration:none}"+
"#hbx .hbx-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));grid-gap:8px;gap:8px}#hbx .hbx-tiles>div{border:1px solid var(--line);border-radius:12px;padding:8px 10px;min-width:0}#hbx .hbx-tiles span{display:block;font-size:12px;opacity:.75}#hbx .hbx-tiles b{font-size:22px}#hbx .hbx-tiles small{margin-left:6px;font-size:12px;opacity:.75}"+
"#hbx .hbx-chips{display:flex;flex-wrap:wrap;grid-gap:8px;gap:8px}#hbx .hbx-chips button{min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:999px;font-weight:700;font-size:14px}#hbx .hbx-chips button[aria-pressed=true]{background:#b7c98f;border-color:#b7c98f;color:#292119}"+
"#hbx .hbx-more{display:block;width:100%;min-height:44px;border:0;border-top:1px solid var(--line);font-weight:700;font-size:14px;color:#b7c98f}#hbx .hbx-none{opacity:.6;text-align:center}";
C+="#hbx .hbx-more{margin-top:5px}#hbx .hbx-pod .hbp-n{align-self:center;text-align:center}#hbx .hbx-key .hbp-n{display:inline;min-height:0;height:auto;margin:0;padding:0;line-height:1.3;vertical-align:baseline}";
C+="#hbx .hbx-r>.hbx-v{flex:none;min-width:70px;min-height:44px;padding:0;border:0;text-align:right;font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}#hbx .hbx-pod .hbx-v{min-height:40px;min-width:60px;border:0;padding:0;font-size:22px;font-weight:700;color:#b7c98f}#hbx .hbx-r.go{cursor:pointer}#hbx g.go{cursor:pointer}#hbx g.go:hover rect+rect,#hbx g.go:active rect+rect{filter:brightness(1.2)}#hbx .hbx-tiles>button{text-align:left;border:1px solid var(--line);border-radius:12px;padding:8px 10px;min-width:0;min-height:44px}";
var css=document.createElement("style");css.textContent=C;document.head.appendChild(css);

window.HBMore={html:function(){return""},trophy:function(){return""},show:function(t){tab=t;draw()}};
/* old addresses: /standings#glow, /live#awards and friends open the matching view */
function route(){var h=location.hash.slice(1),q=/[?&]v=standings\b/.test(location.search),map={all:"players",overall:"players",glow:"players",skins:"skins",season:"season",awards:"season",trophy:"season"};
 if(map.hasOwnProperty(h))tab=map[h];else if(!(q&&(!h||h==="stats")))return;
 var n=0;(function go(){var b=document.querySelector('#tabs button[data-tab="season"]'),m=window.__HBNF_PUBLIC;if(b&&m&&m.S.model){b.click();draw();return}if(++n<60)setTimeout(go,250)})()}
function go(e){if(!e.target.closest||e.target.closest(".hbp")||e.target.closest("#hbx .hbp-n"))return;var t=e.target.closest("#hbx [data-hbx],#hbx [data-hbx-more],#hbx [data-hbx-met],#hbx [data-hbx-sk],#hbx [data-hbx-round],#hbx [data-hbx-prof],#hbx [data-hbx-week]");if(!t){setTimeout(draw,30);return}
 var v,P=window.HBProfile;
 if((v=t.getAttribute("data-hbx-round"))){if(P&&P.openRound)P.openRound(S,v);return}
 if((v=t.getAttribute("data-hbx-prof"))){if(!P||!P.openAt)return;var d=t.getAttribute("data-hbx-date"),sk=t.getAttribute("data-hbx-skin"),x={tab:t.getAttribute("data-hbx-ptab")||"ov"};
  if(d&&S.profiles[v])S.profiles[v].glow.history.some(function(h,i){if(h.date===d){x={round:["g",i]};return true}return false});if(sk!==null)x={round:["s",+sk]};P.openAt(S,v,x);return}
 if((v=t.getAttribute("data-hbx-week")))week=week===v?"":v;
 else if((v=t.getAttribute("data-hbx"))){tab=v;open={};if(t.getAttribute("data-hbx-open"))open[t.getAttribute("data-hbx-open")]=true;window.scrollTo(0,0)}
 else if((v=t.getAttribute("data-hbx-met"))){metric=v;open.pl=false}else if((v=t.getAttribute("data-hbx-sk"))){smet=v;open.sk=false}else{v=t.getAttribute("data-hbx-more");open[v]=!open[v]}draw()}
document.addEventListener("click",go);document.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.closest&&e.target.closest("#hbx g.go")){e.preventDefault();go(e)}});
window.addEventListener("hashchange",function(){route();setTimeout(draw,30)});

function stats(){window.HBStats.load().then(function(m){S=m;failed=false;draw()}).catch(function(){failed=true;draw()})}
var tries=0,base=(document.currentScript&&document.currentScript.src||"").replace(/[^\/]*$/,"")||"profile/";
function ready(){if(window.HBStats)return stats();
 if(++tries===12){["hbdata.js","hbseason.js","hbstats.js"].reduce(function(next,f){return function(){next();var s=document.createElement("script");s.src=base+f;s.async=false;document.head.appendChild(s)}},function(){})()}
 if(tries<80)setTimeout(ready,250);else{failed=true;draw()}}
function start(){var t=document.getElementById("tabs");if(t)new MutationObserver(draw).observe(t,{subtree:true,attributes:true,childList:true});route();ready();draw();setInterval(function(){draw();if(document.visibilityState!=="hidden"&&S&&Date.now()-S.generated>60000)stats()},2000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
