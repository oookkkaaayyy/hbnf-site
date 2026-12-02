/* HBBoard companion. hbnf-edge serves this file only while it contains the word HBBoard: do not remove. */
/* HBNF Stats screen (home Stats view): one sortable table per tab, season first. Reads the shared HBStats model.
   Owns #hbx beside the host's #cols. Host still calls HBMore.html/trophy, which now return nothing. ES5 for iOS 12. */
(function(){
if(window.HBMore)return;
var TABS=[["season","Season"],["league","League"],["skins","Skins"]];
var tab="season",sort={season:"avg",league:"wins",skins:"skins"},open={},S=null,failed=false,box=null,last="";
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
 function g(n){return P[n]||(P[n]={name:n,rds:0,rel:0,wins:0,best:null,bird:0,holes:0,scored:0,money:0,aces:0})}
 var rounds=R.map(function(r,i){var field=0,win=null,low=null,b=0,pa=0,o=0,aced={};
  r.rows.forEach(function(row){field+=row.partners.length;if(low===null||row.rel<low)low=row.rel;if(row.win&&!win)win=row;
   var bird=0,holes=0,ace=false;(row.scores||[]).forEach(function(v,h){var s=Number(v);if(!s)return;var d=s-((r.pars&&r.pars[h])||3);holes++;if(d<0){bird++;b++}else if(d===0)pa++;else o++;if(s===1)ace=true});
   row.partners.forEach(function(n){var p=g(n);p.rds++;p.rel+=row.rel;if(row.win)p.wins++;if(p.best===null||row.rel<p.best){p.best=row.rel;p.bestDate=r.date}if(holes){p.bird+=bird;p.holes+=holes;p.scored++}if(ace)aced[n]=1})});
  (r.ace||[]).forEach(function(n){aced[n]=1});Object.keys(aced).forEach(function(n){g(n).aces++});
  win=win||r.rows.filter(function(x){return x.place===1})[0]||r.rows[0];
  return{date:r.date,field:field,win:win,rel:win.rel,b:b,p:pa,o:o}});
 Object.keys(P).forEach(function(n){(S.profiles[n]?S.profiles[n].glow.history:[]).forEach(function(h){if(h.date.slice(0,4)===y)P[n].money+=h.pay||0})});
 (((window.HBDATA||{}).legacy||{}).events||[]).forEach(function(ev){var m=/^(\d+)\/(\d+)\/(\d+)$/.exec(ev.date);if(!m||(m[3].length<4?"20"+m[3]:m[3])!==y)return;(ev.winners||[]).forEach(function(w){var n=S.canon(w.name);if(P[n])P[n].money+=Number(w.payout)||0})});
 var T=Object.keys(S.trophy).map(function(n){var t=S.trophy[n];return{name:n,avg:t.avg,q:t.q,rounds:t.rounds,rank:t.rank,tie:t.tie}}).filter(function(t){return t.rounds})
  .sort(function(a,b){return(b.q-a.q)||a.avg-b.avg||b.rounds-a.rounds||a.name.localeCompare(b.name)});
 return{year:y,rounds:rounds,P:P,list:Object.keys(P).map(function(n){return P[n]}),trophy:T}}

/* one sortable table for every ranking on this screen. col: {k,label,get,fmt,asc,link,hide}. Competition ranking, ties labelled T. */
function table(id,people,cols,cut,line){var by=sort[id],c=cols.filter(function(x){return x.k===by})[0]||cols[0];
 function val(p,col){var v=col.get(p);return v===undefined?null:v}
 function ok(p){return val(p,c)!==null&&(!c.rank||c.rank(p))}
 var a=people.slice().sort(function(x,y){var qx=ok(x),qy=ok(y);if(qx!==qy)return qx?-1:1;var vx=val(x,c),vy=val(y,c);if(vx===null||vy===null)return(vx===null)-(vy===null)||x.name.localeCompare(y.name);return(c.asc?vx-vy:vy-vx)||x.name.localeCompare(y.name)});
 var ranks=[],count={};a.forEach(function(p,i){var r=!ok(p)?0:i&&ranks[i-1]&&Math.abs(val(a[i-1],c)-val(p,c))<1e-9?ranks[i-1]:i+1;ranks.push(r);if(r)count[r]=(count[r]||0)+1});
 var showLine=line&&c.k===line.k,n=cut;if(showLine){while(n<a.length&&ranks[n]&&ranks[n]===ranks[line.at-1])n++}
 var shown=open[id]?a:a.slice(0,n);
 var h='<table class="hbx-tb"><thead><tr><th class="r">#</th><th class="p">Player</th>'+cols.map(function(x){return'<th class="'+(x.hide||"")+'" aria-sort="'+(x===c?(x.asc?"ascending":"descending"):"none")+'"><button type="button" data-hbx-sort="'+id+":"+x.k+'">'+x.label+"</button></th>"}).join("")+"</tr></thead><tbody>";
 shown.forEach(function(p,i){
  if(showLine&&i&&ranks[i-1]&&ranks[i-1]<=line.at&&(!ranks[i]||ranks[i]>line.at))h+='<tr class="cut"><td colspan="'+(cols.length+2)+'"><span>'+line.label+"</span></td></tr>";
  h+='<tr class="go" '+prof("rd",p)+'><td class="r">'+(ranks[i]?(count[ranks[i]]>1?"T":"")+ranks[i]:"")+'</td><td class="p">'+nm(p.name)+"</td>"+cols.map(function(x){var v=val(p,x),t=v===null?"–":x.fmt(v),l=v!==null&&x.link&&x.link(p);
   return'<td class="'+(x.hide||"")+(x===c?" on":"")+'">'+(l?'<button type="button" '+l+">"+t+"</button>":t)+"</td>"}).join("")+"</tr>"});
 return h+"</tbody></table>"+more(id,a.length,shown.length)}
function more(id,n,shown){return open[id]||n>shown?'<button type="button" class="hbx-more" data-hbx-more="'+id+'">'+(open[id]?"Show fewer":"Show all "+n)+"</button>":""}
function card(title,body,cls,extra){return'<section class="hbx-card'+(cls?" "+cls:"")+'">'+(title?'<div class="hbx-h"><h3>'+title+"</h3>"+(extra||"")+"</div>":"")+body+"</section>"}
function prof(tabId,p){return'data-hbx-prof="'+esc(p.name)+'" data-hbx-ptab="'+tabId+'"'}

/* ---------- charts (inline SVG, drawn at a fixed 360 wide and scaled) ---------- */
function tx(x,y,s,c,a){return'<text x="'+x+'" y="'+y+'" text-anchor="'+(a||"middle")+'"'+(c?' class="'+c+'"':"")+">"+s+"</text>"}
/* a whole column is the button: it opens that round (or that week's skins) */
/* data-lg-ignore: a season of chart columns cannot be 40px each; the whole column is the target ; the same rounds are full-size rows in Round winners */
function hit(x,w,h,it){return(it.go?'<g data-lg-ignore class="go" role="button" tabindex="0" aria-label="'+it.l+'" '+it.go+'>':"<g>")+'<rect x="'+x.toFixed(1)+'" y="0" width="'+w.toFixed(1)+'" height="'+h+'" fill="transparent"/>'}
function rd(d){return'data-hbx-round="'+d+'"'}
/* last ten by default so every column stays readable and tappable; the whole season is one tap away */
function columns(id,title,all,fmt){if(!all.length)return"";var items=open[id]?all:all.slice(-10),n=items.length,W=360,H=150,max=1,s="",step=W/n,every=Math.ceil(n/10),dense=n>12;
 items.forEach(function(it){max=Math.max(max,Math.abs(it.v))});
 items.forEach(function(it,i){var h=Math.max(3,Math.abs(it.v)/max*98),x=i*step+step*.14,y=122-h,mid=(i*step+step/2).toFixed(1);
  s+=hit(i*step,step,150,it)+'<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(step*.72).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="'+(it.hi?"#f0d58c":"#a9b985")+'"/>'+tx(mid,(y-4).toFixed(1),dense?String(Math.abs(it.v)):fmt(it.v),"v");
  if((n-1-i)%every===0)s+=tx(mid,140,it.l);s+="</g>"});
 var tog=all.length>10?'<button type="button" class="hbx-tog" data-hbx-more="'+id+'">'+(open[id]?"Last 10":"All "+all.length)+"</button>":"";
 return card(title,'<svg viewBox="-4 0 368 '+H+'" role="group" aria-label="'+esc(title)+'">'+s+"</svg>","",tog)}
function mix(rounds){var r=rounds.filter(function(x){return x.b+x.p+x.o>0}).slice(-10);if(!r.length)return"";var W=360,n=r.length,step=W/n,s="",every=Math.ceil(n/9),tb=0,tp=0,to=0;
 r.forEach(function(x,i){s+=hit(i*step,step,146,{l:md(x.date),go:rd(x.date)});var t=x.b+x.p+x.o,y=4,X=(i*step+step*.14).toFixed(1),wd=(step*.72).toFixed(1);tb+=x.b;tp+=x.p;to+=x.o;
  [[x.b,"#a9d18e"],[x.p,"#6f6552"],[x.o,"#e08f72"]].forEach(function(q){var h=q[0]/t*118;if(h)s+='<rect x="'+X+'" y="'+y.toFixed(1)+'" width="'+wd+'" height="'+h.toFixed(1)+'" fill="'+q[1]+'"/>';y+=h});
  if((n-1-i)%every===0)s+=tx((i*step+step/2).toFixed(1),138,md(x.date));s+="</g>"});
 var T=tb+tp+to;function k(c,l,v){return'<span><u style="background:'+c+'"></u>'+l+" <b>"+Math.round(v/T*100)+"%</b></span>"}
 return card("Scoring mix, last "+n,'<div class="hbx-key">'+k("#a9d18e","Birdie or better",tb)+k("#6f6552","Par",tp)+k("#e08f72","Bogey or worse",to)+'</div><svg viewBox="-8 0 376 146" role="group" aria-label="Scoring mix by round">'+s+"</svg>")}
/* ---------- views ---------- */
function split(a,b){return'<div class="hbx-two"><div>'+a+"</div><div>"+b+"</div></div>"}
function seasonView(D){
 var people=D.list.map(function(p){var t=S.trophy[p.name];return{name:p.name,p:p,avg:t?t.avg:p.rel/p.rds,q:!!(t&&t.q)}});
 var cols=[{k:"avg",label:"Avg",asc:true,get:function(r){return r.avg},fmt:rel2,rank:function(r){return r.q}},
  {k:"rds",label:"Rds",get:function(r){return r.p.rds},fmt:String},
  {k:"wins",label:"Wins",get:function(r){return r.p.wins},fmt:String},
  {k:"best",label:"Best",asc:true,get:function(r){return r.p.best},fmt:rel,hide:"x",link:function(r){return'data-hbx-prof="'+esc(r.name)+'" data-hbx-date="'+r.p.bestDate+'"'}},
  {k:"won",label:"Won",get:function(r){return r.p.money||null},fmt:money}];
 var latest=D.rounds.slice(-(open.latest?D.rounds.length:5)).reverse().map(function(r){return'<div class="hbx-r go" '+rd(r.date)+'><i>'+md(r.date)+'</i><div class="hbx-m">'+names(r.win.partners)+'</div><button type="button" class="hbx-v" '+rd(r.date)+">"+rel(r.rel)+"</button></div>"}).join("");
 var best=Math.min.apply(null,D.rounds.map(function(r){return r.rel}));
 return split(card("Standings",table("season",people,cols,8,{k:"avg",at:8,label:"Finals cut"})),
  card("Round winners",latest+more("latest",D.rounds.length,Math.min(5,D.rounds.length)))+
  columns("ws","Winning score",D.rounds.map(function(r){return{v:r.rel,l:md(r.date),hi:r.rel===best,go:rd(r.date)}}),rel))}
function leagueView(D){var R=D.rounds,n=R.length;if(!n)return"";var w=0,f=0,best=R[0],big=R[0];
 R.forEach(function(r){w+=r.rel;f+=r.field;if(r.rel<best.rel)best=r;if(r.field>big.field)big=r});
 function t(l,v,go){var tag=go?"button":"div";return"<"+tag+(go?' type="button" '+go:"")+"><span>"+l+"</span><b>"+v+"</b></"+tag+">"}
 var tiles='<div class="hbx-tiles">'+t(year()+" rounds",n)+t(year()+" players",D.list.length)+t("Avg winning score",rel(w/n))+t("Best, "+md(best.date),rel(best.rel),rd(best.date))+"</div>";
 var people=Object.keys(S.profiles).map(function(k){var g=S.profiles[k].glow,h=(g.birdies||0)+(g.pars||0)+(g.bogeys||0)+(g.doubles||0);return{name:k,wins:g.totalWins||0,rds:g.totalRounds||g.history.length,rate:h>=18?g.birdies/h:null}}).filter(function(p){return p.rds});
 var cols=[{k:"wins",label:"Wins",get:function(p){return p.wins},fmt:String},{k:"rds",label:"Rounds",get:function(p){return p.rds},fmt:String},{k:"rate",label:"Birdie %",get:function(p){return p.rate},fmt:function(v){return Math.round(v*100)+"%"}}];
 return tiles+split(card("All time",table("league",people,cols,10)),
  columns("pl",year()+" turnout",R.map(function(r){return{v:r.field,l:md(r.date),hi:r.field===big.field,go:rd(r.date)}}),String)+mix(R))}
function skinsView(){
 var P={};[["skins","skins_total"],["front","skins_front"],["back","skins_back"],["pay","skins_pay"]].forEach(function(m){var b=window.HBStats.board(S,m[1]);if(b)b.rows.forEach(function(r){(P[r.name]||(P[r.name]={name:r.name}))[m[0]]=r.v})});
 var people=Object.keys(P).map(function(k){return P[k]});
 function col(k,l,fmt,hide){return{k:k,label:l,get:function(p){return p[k]},fmt:fmt,hide:hide}}
 var weeks={};Object.keys(S.profiles).forEach(function(k){S.profiles[k].skins.history.forEach(function(x,i){if(!x.skins)return;var w=weeks[x.date];if(!w||x.skins>w.v)weeks[x.date]={v:x.skins,who:[[k,i]]};else if(x.skins===w.v)w.who.push([k,i])})});
 var d=Object.keys(weeks).sort().reverse(),rows=(open.weeks?d:d.slice(0,8)).map(function(date){var w=weeks[date],go='data-hbx-prof="'+esc(w.who[0][0])+'" data-hbx-skin="'+w.who[0][1]+'"';
  return'<div class="hbx-r go" '+go+"><i>"+md(date)+'</i><div class="hbx-m">'+names(w.who.map(function(x){return x[0]}))+'</div><button type="button" class="hbx-v" '+go+">"+w.v+"</button></div>"}).join("");
 return split(card("All time",table("skins",people,[col("skins","Skins",String),col("front","Front",String,"x"),col("back","Back",String,"x"),col("pay","Won",money)],10)),
  card("Most skins by night",rows+more("weeks",d.length,Math.min(8,d.length))))}

function year(){var td=today(),y="Season";S.rounds.forEach(function(r){if(r.date<=td&&r.rows.length)y=r.date.slice(0,4)});return y}
function view(){
 var h='<div class="hbx-tabs" role="tablist" aria-label="Stats">'+TABS.map(function(v){return'<button type="button" role="tab" data-hbx="'+v[0]+'" aria-selected="'+(v[0]===tab)+'">'+(v[0]==="season"&&S?year():v[1])+"</button>"}).join("")+"</div>";
 if(!S)return h+card("",'<p class="hbx-none">'+(failed?"Offline":"Loading")+"</p>");
 return h+(tab==="season"?seasonView(season()):tab==="league"?leagueView(season()):skinsView())}
function on(){var b=document.getElementById("t-season");return!!(b&&b.getAttribute("aria-selected")==="true"&&!/^#(tags|p\/)/.test(location.hash))}
function draw(){var cols=document.getElementById("cols");if(!cols)return;var show=on();
 if(document.body.classList.contains("hbx-on")!==show)document.body.classList.toggle("hbx-on",show);
 if(!show)return;
 if(!box||!box.parentNode){box=document.createElement("div");box.id="hbx";cols.parentNode.insertBefore(box,cols);last=""}
 var h=view();if(h===last)return;last=h;box.innerHTML=h;if(window.HBProfile&&HBProfile.syncAvatars)HBProfile.syncAvatars(box)}

var C="body.hbx-on #cols{display:none!important}body:not(.hbx-on) #hbx{display:none}"+
"#hbx{grid-column:1 / -1;box-sizing:border-box;margin:6px 8px 0;width:calc(100% - 16px);min-width:0;align-self:flex-start;display:flex;flex-direction:column;grid-gap:10px;gap:10px;padding-bottom:24px;font-variant-numeric:tabular-nums}#hbx>*{flex:none;min-width:0}"+
"#hbx .hbx-tabs{display:flex;border:1px solid var(--line);border-radius:999px;padding:3px}#hbx button{font:inherit;color:inherit;cursor:pointer;background:transparent;border:0;padding:0;-webkit-appearance:none}"+
"#hbx .hbx-tabs button{flex:1 1 0;min-width:0;min-height:44px;border-radius:999px;font-weight:700;font-size:15px}#hbx .hbx-tabs button[aria-selected=true]{background:#b7c98f;color:#292119}"+
"#hbx .hbx-two{display:grid;grid-template-columns:minmax(0,1fr);grid-gap:10px;gap:10px;align-items:start}#hbx .hbx-two>div{display:flex;flex-direction:column;grid-gap:10px;gap:10px;min-width:0}@media(min-width:760px){#hbx .hbx-two{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}}"+
"#hbx .hbx-card{border:1px solid var(--line);border-radius:16px;background:rgba(255,238,205,.045);padding:6px 13px 6px 10px;min-width:0}#hbx .hbx-h{display:flex;align-items:center;justify-content:space-between;min-height:40px}#hbx h3{margin:0;font-size:15px;font-weight:700;color:#b7c98f}"+
"#hbx .hbx-tog{min-height:40px;min-width:64px;text-align:right;font-weight:700;font-size:13px;color:#b7c98f}"+
"#hbx .hbx-tb{width:100%;border-collapse:collapse;table-layout:fixed;font-size:15px}#hbx .hbx-tb th,#hbx .hbx-tb td{padding:0;text-align:right;white-space:nowrap;overflow:hidden;width:48px}#hbx .hbx-tb .r{width:28px;text-align:left;color:#b7c98f;font-weight:700;font-size:13px}#hbx .hbx-tb .p{width:auto;text-align:left;padding-left:2px;font-weight:700;text-overflow:ellipsis}"+
"#hbx .hbx-tb thead th{padding-bottom:3px}#hbx .hbx-tb th{font-size:12px;font-weight:700;color:rgba(244,233,214,.7)}#hbx .hbx-tb th.r{color:rgba(244,233,214,.7)}#hbx .hbx-tb th button{width:calc(100% - 4px);margin-left:4px;min-height:44px;text-align:right;font-weight:700;font-size:12px}#hbx .hbx-tb th[aria-sort=ascending] button,#hbx .hbx-tb th[aria-sort=descending] button{color:#f0d58c;box-shadow:inset 0 -2px 0 #f0d58c}"+
"#hbx .hbx-tb td{height:48px;border-top:1px solid var(--line)}#hbx .hbx-tb tr.go{cursor:pointer}#hbx .hbx-tb td.on{font-weight:700;color:#f4e9d6}#hbx .hbx-tb td button{width:calc(100% - 4px);margin-left:4px;min-height:44px;text-align:right;font-weight:inherit}"+
"#hbx .hbx-tb tr.cut td{height:20px;border:0;text-align:center;font-size:11px;font-weight:700;color:#e2a066;width:auto}#hbx .hbx-tb tr.cut span{display:block;border-top:2px dashed rgba(226,160,102,.55)}"+
"#hbx .hbx-r{display:flex;align-items:center;grid-gap:8px;gap:8px;min-height:48px;border-top:1px solid var(--line)}#hbx .hbx-r.go{cursor:pointer}#hbx .hbx-r>i{flex:none;width:40px;font-style:normal;font-size:13px;font-weight:700;color:#b7c98f}#hbx .hbx-m{flex:1;min-width:0;font-weight:700;font-size:15px}#hbx .hbx-r>.hbx-v{flex:none;min-width:48px;min-height:44px;text-align:right;font-weight:700;font-size:17px}"+
"#hbx svg{display:block;width:100%;height:auto;max-height:240px;margin:2px 0}#hbx svg text{font-size:11px;fill:#d9cdb8;font-family:inherit}#hbx svg text.v{font-weight:700;fill:#f4e9d6}#hbx g.go{cursor:pointer}#hbx g.go:hover rect+rect,#hbx g.go:active rect+rect{filter:brightness(1.2)}"+
"#hbx .hbx-key{display:flex;flex-wrap:wrap;column-gap:14px;font-size:13px;margin:2px 0}#hbx .hbx-key span{display:inline-flex;align-items:center;gap:5px}#hbx .hbx-key u{width:10px;height:10px;border-radius:50%;text-decoration:none}"+
"#hbx .hbx-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-gap:8px;gap:8px}#hbx .hbx-tiles>*{border:1px solid var(--line);border-radius:12px;padding:6px 8px;min-width:0;text-align:left}#hbx .hbx-tiles span{display:block;font-size:12px;opacity:.75}#hbx .hbx-tiles b{font-size:22px}#hbx .hbx-tiles>button b{color:#f0d58c}@media(max-width:480px){#hbx .hbx-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}"+
"#hbx .hbx-more{display:block;width:100%;min-height:44px;margin-top:5px;border-top:1px solid var(--line);font-weight:700;font-size:14px;color:#b7c98f}#hbx .hbx-none{opacity:.6;text-align:center}"+
"#hbx .hbx-tb th:last-child,#hbx .hbx-tb td:last-child{width:66px}"+
"@media(max-width:374px){#hbx .hbx-tb .x{display:none}}@media(max-width:420px){#hbx .hbx-tb th,#hbx .hbx-tb td{width:44px}#hbx .hbx-tb .r{width:26px}#hbx .hbx-tb td.p{font-size:14px}#hbx .hbx-tb th:last-child,#hbx .hbx-tb td:last-child{width:58px;font-size:13px}}";
var css=document.createElement("style");css.textContent=C;document.head.appendChild(css);

window.HBMore={html:function(){return""},trophy:function(){return""},show:function(t){tab=t;draw()}};
/* old addresses: /standings#glow, /live#awards and friends open the matching view */
function route(){var h=location.hash.slice(1),q=/[?&]v=standings\b/.test(location.search),map={all:"league",overall:"league",glow:"league",players:"league",skins:"skins",season:"season",awards:"season",trophy:"season"};
 if(map.hasOwnProperty(h))tab=map[h];else if(!(q&&(!h||h==="stats")))return;
 var n=0;(function go(){var b=document.querySelector('#tabs button[data-tab="season"]'),m=window.__HBNF_PUBLIC;if(b&&m&&m.S.model){b.click();draw();return}if(++n<60)setTimeout(go,250)})()}
function go(e){if(!e.target.closest||e.target.closest(".hbp")||e.target.closest("#hbx .hbp-n"))return;var t=e.target.closest("#hbx [data-hbx],#hbx [data-hbx-more],#hbx [data-hbx-sort],#hbx [data-hbx-round],#hbx [data-hbx-prof]");if(!t){setTimeout(draw,30);return}
 var v,P=window.HBProfile;
 if((v=t.getAttribute("data-hbx-round"))){if(P&&P.openRound)P.openRound(S,v);return}
 if((v=t.getAttribute("data-hbx-prof"))){if(!P||!P.openAt)return;var d=t.getAttribute("data-hbx-date"),sk=t.getAttribute("data-hbx-skin"),x={tab:t.getAttribute("data-hbx-ptab")||"ov"};
  if(d&&S.profiles[v])S.profiles[v].glow.history.some(function(h,i){if(h.date===d){x={round:["g",i]};return true}return false});if(sk!==null)x={round:["s",+sk]};P.openAt(S,v,x);return}
 if((v=t.getAttribute("data-hbx"))){tab=v;open={};window.scrollTo(0,0)}
 else if((v=t.getAttribute("data-hbx-sort"))){v=v.split(":");sort[v[0]]=v[1]}else{v=t.getAttribute("data-hbx-more");open[v]=!open[v]}draw()}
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
