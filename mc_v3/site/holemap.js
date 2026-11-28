/* Layout map for the active round (Glow event or one-off). Layout comes straight from UDisc via the hbnf-udisc-layout worker. Map above, scores below, tap a hole for details, expand for map-first. Needs holedata.js (window.HBD). */
(function(){
var API="https://hbnf-udisc-layout.azworker.workers.dev/?event=";
var NS="http://www.w3.org/2000/svg",M=window.HoleMap={L:null,cur:-1,sel:-1,exp:false,ev:"",P:null};
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e}
function sv(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function f1(x,s){return x==null?"-":(s&&x>0?"+":"")+x.toFixed(1)}
function pct(x){return x==null?"-":Math.round(x)+"%"}
var IDX=null;
function index(){if(IDX)return IDX;IDX={};var d=window.HBD;if(!d)return IDX;for(var id in d.h){var h=d.h[id],k=d.K[h[0]];(IDX[k]=IDX[k]||[]).push({id:id,b:d.n[h[1]]})}return IDX}
function mdist(a,b){var k=Math.cos(a[0]*Math.PI/180);return Math.hypot((a[0]-b[0])*111320,(a[1]-b[1])*111320*k)}
function stat(h){var d=window.HBD;if(!d)return null;var c=index()[h.hid+"|"+h.tid],best=null,bd=9;(c||[]).forEach(function(x){var m=mdist(x.b,h.basket);if(m<bd){bd=m;best=x}});if(!best)return null;var t=d.S[best.id];return t?{label:t[0],avg:t[3],bird:t[4],parp:t[5],bog:t[6],aces:t[7],rk:t[8],of:t[9],plays:t[1]}:null}
function rows(){return M.L?M.L.holes.map(function(h,i){var s=stat(h)||{};return{i:i,n:i+1,p:h.tee,b:h.basket,dog:h.dog||[],par:h.par,ft:h.ft,s:s}}):[]}
function proj(r,W,H,pad){var la=[],lo=[];r.forEach(function(x){[x.p,x.b].concat(x.dog).forEach(function(q){la.push(q[0]);lo.push(q[1])})});
 var a0=Math.min.apply(0,la),a1=Math.max.apply(0,la),o0=Math.min.apply(0,lo),o1=Math.max.apply(0,lo),k=Math.cos(a0*Math.PI/180);
 var w=Math.max((o1-o0)*k,1e-6),h=Math.max(a1-a0,1e-6),s=Math.min((W-2*pad)/w,(H-2*pad)/h),ox=(W-w*s)/2,oy=(H-h*s)/2;
 return function(p){return[ox+(p[1]-o0)*k*s,oy+(a1-p[0])*s]}}
function render(){var P=M.P;if(!P)return;var r=rows(),W=P.map.clientWidth||400,H=P.map.clientHeight||200;P.map.innerHTML="";
 var s=sv("svg",{viewBox:"0 0 "+W+" "+H,width:"100%",height:"100%"});P.map.appendChild(s);
 if(r.length){var pr=proj(r,W,H,M.exp?30:16);
  r.forEach(function(x){var a=pr(x.p),b=pr(x.b),pts=[a].concat(x.dog.map(pr)).concat([b]),sel=x.i===M.sel,cur=x.i===M.cur,done=M.cur>=0&&x.i<M.cur,c=sel?"#f4ece0":cur?"#ffd400":done?"#5f7f74":"#8fb7a8",g=sv("g",{}),d=pts.map(function(q){return q[0]+","+q[1]}).join(" ");
   g.appendChild(sv("polyline",{points:d,fill:"none",stroke:"transparent","stroke-width":18}));
   g.appendChild(sv("polyline",{points:d,fill:"none",stroke:c,"stroke-width":sel?3.2:cur?2.6:1.5,opacity:done&&!sel?.7:1}));
   g.appendChild(sv("rect",{x:a[0]-3.5,y:a[1]-3.5,width:7,height:7,fill:"#dccfb6"}));
   g.appendChild(sv("circle",{cx:b[0],cy:b[1],r:sel?6:4.5,fill:c}));
   var t=sv("text",{x:b[0]+7,y:b[1]-6,fill:c,"font-size":12,"font-weight":700});t.textContent=x.n;g.appendChild(t);
   g.style.cursor="pointer";g.addEventListener("click",function(e){e.stopPropagation();pick(x.i)});s.appendChild(g)})}
 P.ch.innerHTML="";r.forEach(function(x){var b=el("button","hmp-c"+(x.i===M.sel?" sel":"")+(x.i===M.cur?" cur":""),String(x.n));b.type="button";b.onclick=function(){pick(x.i)};P.ch.appendChild(b)});
 var x=r.filter(function(q){return q.i===M.sel})[0];P.dt.hidden=!x;P.dt.innerHTML="";
 if(x){var h=el("div","hmp-h");h.appendChild(el("b","","Hole "+x.n));if(x.s.label)h.appendChild(el("span","",x.s.label));P.dt.appendChild(h);
  var g=el("div","hmp-g"),q=x.s,it=[["Par",x.par],["Ft",x.ft]];if(q.avg!=null){it.push(["Avg",f1(q.avg,1)],["Birdie",pct(q.bird)],["Par",pct(q.parp)],["Bogey+",pct(q.bog)],["Aces",q.aces==null?"-":q.aces],["Rank",q.rk?q.rk+"/"+q.of:"-"])}
  it.forEach(function(z){var c=el("span","hmp-k");c.appendChild(el("i","",z[0]+" "));c.appendChild(el("b","",String(z[1])));g.appendChild(c)});P.dt.appendChild(g)}}
function pick(i){M.sel=M.sel===i?-1:i;render()}
function getLayout(ev,cb){var k="hbnf_ul_"+ev,c=null;try{c=JSON.parse(localStorage.getItem(k)||"null")}catch(e){}if(c)cb(c);
 var x=new XMLHttpRequest();x.open("GET",API+encodeURIComponent(ev),true);x.timeout=15000;x.onload=function(){try{var d=JSON.parse(x.responseText);if(d&&d.holes){try{localStorage.setItem(k,JSON.stringify(d))}catch(e){}if(!c||JSON.stringify(c)!==JSON.stringify(d))cb(d)}}catch(e){}};x.send()}
M.attach=function(card,before){if(M.P)return;var w=el("div","hmp"),mp=el("div","hmp-map"),ex=el("button","hmp-ex","Expand"),dt=el("div","hmp-dt"),ch=el("div","hmp-ch");ex.type="button";dt.hidden=true;w.hidden=true;
 w.appendChild(mp);w.appendChild(ex);w.appendChild(dt);w.appendChild(ch);card.insertBefore(w,before);M.P={w:w,map:mp,ch:ch,dt:dt,ex:ex,card:card};
 mp.addEventListener("click",function(){if(M.sel>=0){M.sel=-1;render()}});
 ex.onclick=function(){M.exp=!M.exp;card.classList.toggle("hm-exp",M.exp);ex.textContent=M.exp?"Collapse":"Expand";render()};
 if(window.ResizeObserver)new ResizeObserver(function(){if(!w.hidden)render()}).observe(mp)};
/* info: {active, event, cur} - map shows only while a round is active and its layout is known */
M.sync=function(i){var P=M.P;if(!P)return;if(!i||!i.active||!i.event){if(!P.w.hidden){P.w.hidden=true;P.card.classList.remove("hm","hm-exp");M.exp=false;P.ex.textContent="Expand";M.L=null;M.ev="";M.sel=-1}return}
 var cur=Math.max(0,Math.min(17,i.cur|0));
 function show(){P.w.hidden=false;P.card.classList.add("hm");M.cur=cur;render()}
 if(M.ev===i.event&&M.L){if(M.cur!==cur){M.cur=cur;render()}return}
 M.ev=i.event;getLayout(i.event,function(L){if(M.ev!==i.event)return;M.L=L;M.sel=-1;show()})};
M.next=function(n){var r=rows()[n];return r?{n:r.n,par:r.par,ft:r.ft}:null};
})();
