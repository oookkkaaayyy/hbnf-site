/* HBMAP_UNIFIED: the one hole map for Mission Control and hbnightflyers.com. Hosts differ only through M.sync data. */
/* Hole map for an active round (Glow event or one-off). Mirrors the Layout Builder map: satellite imagery, hole lines colored by relative difficulty, numbered pads and cups.
   Layout comes straight from UDisc via the hbnf-udisc-layout worker. Collapsed: zoomed on one hole (current by default, tap a chip or hole to view another).
   Expanded: whole course, pinch/drag/zoom, tap a hole for its details. Needs holedata.js (window.HBD) and Leaflet (loaded from M.leaf). */
(function(){
var API="https://hbnf-udisc-layout.azworker.workers.dev/?event=";
var TILE="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
var M=window.HoleMap={L:null,cur:-1,sel:-1,man:false,exp:false,ev:"",P:null,map:null,leaf:"./leaflet.js?v=1",edit:"https://layout.hbnightflyers.com",zoomed:false,marks:[]};
/* Trees/OB/mando course marks: fetched once (course-wide, not per-event) from the same table Layout Builder edits. Two independent hideable layers (trees; OB+mando); the shot-shape lines they inform stay visible either way. */
var LYK="hmp_layers_v1";M.showTrees=true;M.showMarks=true;
(function(){try{var o=JSON.parse(localStorage.getItem(LYK)||"{}");if(o.trees===false)M.showTrees=false;if(o.marks===false)M.showMarks=false}catch(e){}})();
function saveLayers(){try{localStorage.setItem(LYK,JSON.stringify({trees:M.showTrees,marks:M.showMarks}))}catch(e){}}
var TREE_SVG='<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><circle cx="11" cy="8.5" r="7" fill="#2f5d3a" stroke="#f4e9d6" stroke-width="1.2"/><rect x="9.6" y="14" width="2.8" height="6" fill="#5a4330"/></svg>';
var MARKICON={tree:TREE_SVG,ob:"OB",mando:"M"};
var marksLoaded=false;
function loadMarks(){if(marksLoaded)return;marksLoaded=true;var x=new XMLHttpRequest();x.open("POST","https://hbnightflyers.com/_sb/rest/v1/rpc/hbnf_course_marks",true);
 x.setRequestHeader("apikey","sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC");x.setRequestHeader("Authorization","Bearer sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC");
 x.setRequestHeader("Content-Type","application/json");x.timeout=10000;
 x.onload=function(){try{var d=JSON.parse(x.responseText);if(Array.isArray(d)){M.marks=d;if(M.map)render()}}catch(e){}};x.onerror=function(){marksLoaded=false};x.send("{}")}
/* Local flat-plane projection (meters) around an origin lat/lon, good at course scale. */
function proj(o,k){return function(a){return[(a[1]-o[1])*111320*k,(a[0]-o[0])*111320]}}
function unproj(o,k){return function(p){return[o[0]+p[1]/111320,o[1]+p[0]/(111320*k)]}}
/* Distance from point p to segment a-b, all in projected meters. */
function distSeg(p,a,b){var dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2)):0,qx=a[0]+dx*t,qy=a[1]+dy*t;return Math.hypot(p[0]-qx,p[1]-qy)}
/* Natural shot-shape curve from tee to basket, tee/basket as [lat,lon]. hand: "R" (RHBH, standard/prominent) or "L" (LHBH, secondary). trees: nearby tree [lat,lon] marks only (OB/mando don't bend the line).
   Distance bands (feet): <35 putt, straight. 35-150 slight hyzer fade. 150-300 moderate hyzer line. 300+ full turn-then-fade S-curve. LHBH is the exact mirror. Trees push the curve further from themselves in its existing direction, capped so it stays smooth rather than a zigzag. */
function shotCurve(tee,basket,trees,hand){
 var k=Math.cos(tee[0]*Math.PI/180),toXY=proj(tee,k),toLL=unproj(tee,k);
 var A=[0,0],B=toXY(basket),dx=B[0]-A[0],dy=B[1]-A[1],dist=Math.hypot(dx,dy);
 if(!dist)return[tee,basket];
 var ux=dx/dist,uy=dy/dist,nx=-uy,ny=ux,mir=hand==="L"?-1:1,ft=dist*3.28084,bandMax;
 if(ft<35)bandMax=0;else if(ft<150)bandMax=dist*.05;else if(ft<300)bandMax=dist*.09;else bandMax=dist*.14;
 var n=10,pts=[],i,t,lat;
 for(i=0;i<=n;i++){t=i/n;if(!bandMax)lat=0;else if(ft<300)lat=(-.3*Math.sin(Math.PI*t)*mir+Math.pow(t,2)*.8*mir)*bandMax;else lat=(-.6*Math.sin(Math.PI*t)*mir+Math.pow(t,3)*mir)*bandMax;
  pts.push([A[0]+ux*dist*t+nx*lat,A[1]+uy*dist*t+ny*lat])}
 (trees||[]).forEach(function(tr){var T=toXY(tr),tp=((T[0]-A[0])*ux+(T[1]-A[1])*uy)/dist;if(tp<.05||tp>.95)return;
  var tlat=(T[0]-A[0])*nx+(T[1]-A[1])*ny,idx=Math.max(0,Math.min(n,Math.round(tp*n))),cur=pts[idx],curlat=(cur[0]-A[0])*nx+(cur[1]-A[1])*ny,gap=curlat-tlat,buf=6;
  if(Math.abs(gap)<buf){var away=gap>=0?1:-1,shift=Math.min(bandMax*.6+buf,buf-Math.abs(gap)+buf),j,w;
   for(j=0;j<=n;j++){w=Math.exp(-Math.pow((j-idx)/2.2,2));pts[j][0]+=nx*away*shift*w*.6;pts[j][1]+=ny*away*shift*w*.6}}});
 return pts.map(toLL)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e}
function sgn(x){return(x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(1)}
function ord(n){var s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
var IDX=null;
var VP={"1":[[33.699274,-118.007606],[33.699306,-118.007841],[33.699208,-118.00797],[33.699198,-118.00829],[33.699097,-118.00789]],"2":[[33.699473,-118.008558],[33.699368,-118.008612],[33.699337,-118.008589]],"3":[[33.698852,-118.00862],[33.698833,-118.008659],[33.698767,-118.00866],[33.698728,-118.008613]],"4":[[33.698488,-118.008985],[33.698331,-118.009141],[33.698213,-118.009087]],"5":[[33.698139,-118.009371],[33.698081,-118.009433],[33.698054,-118.009502]],"6":[[33.698313,-118.008814],[33.698411,-118.008639],[33.698294,-118.008948]],"7":[[33.698611,-118.00761],[33.698599,-118.007385],[33.698561,-118.007267]],"8":[[33.698829,-118.008137],[33.698763,-118.00833],[33.698776,-118.008496],[33.698895,-118.00849],[33.698915,-118.008233]],"9":[[33.698954,-118.007445],[33.699033,-118.007428],[33.698973,-118.007367],[33.698916,-118.007168]],"10":[[33.697679,-118.006795],[33.697597,-118.00685],[33.697598,-118.006625],[33.697605,-118.006911]],"11":[[33.697599,-118.007656],[33.697529,-118.007733],[33.69751,-118.008008]],"12":[[33.697599,-118.007964],[33.697572,-118.008187],[33.697486,-118.008138]],"13":[[33.697522,-118.00938],[33.697526,-118.009538]],"14":[[33.697909,-118.008651],[33.697908,-118.008479]],"15":[[33.69774,-118.008553],[33.697686,-118.008795]],"16":[[33.69805,-118.007275],[33.698166,-118.007319],[33.698163,-118.007204],[33.698177,-118.00701]],"17":[[33.698118,-118.008466],[33.698033,-118.008668],[33.698022,-118.008514]],"18":[[33.698374,-118.007596],[33.698326,-118.007386],[33.698327,-118.007108]]};function index(){if(IDX)return IDX;IDX={};var d=window.HBD;if(!d)return IDX;for(var id in d.h){var h=d.h[id],k=d.K[h[0]];(IDX[k]=IDX[k]||[]).push({id:id,b:d.n[h[1]]});var mN=/>(\d+)$/.exec(id);if(mN&&VP[mN[1]])VP[mN[1]].forEach(function(c){IDX[k].push({id:id,b:c})})}return IDX}
function mdist(a,b){var k=Math.cos(a[0]*Math.PI/180);return Math.hypot((a[0]-b[0])*111320,(a[1]-b[1])*111320*k)}
function stat(h){if(h._s)return h._s;var d=window.HBD;if(!d)return null;var c=index()[h.hid+"|"+h.tid],best=null,bd=9;(c||[]).forEach(function(x){var m=mdist(x.b,h.basket);if(m<bd){bd=m;best=x}});if(!best)return null;var t=d.S[best.id];return t?{label:t[0],rel:t[3],plays:t[1]}:null}
/* Historical round (predates UDisc Glow GPS event tracking, 2026-11-03): every round's exact hole-by-hole
   pad/basket library ids are already recorded per date in HBD.L (holedata.js), so the map is built straight
   from that library -- no event, no network call, no GPS matching needed. Root cause of the "map/team missing
   on old rounds" report: this path previously did not exist at all, so the map box was hidden whenever a round
   had no UDisc Glow eventId, even though the hole-by-hole data was already on hand. */
function getDateLayout(date,cb){var d=window.HBD;if(!d||!d.L||!d.L[date])return cb(null);
 var holes=d.L[date].map(function(pair){var id=pair[0],par=pair[1],h=d.h[id];if(!h)return null;var t=d.S[id];
  return{tee:d.n[h[0]],basket:d.n[h[1]],par:par||h[2],ft:h[3],hid:id,tid:id,_s:t?{label:t[0],rel:t[3],plays:t[1]}:null}}).filter(Boolean);
 cb(holes.length?{holes:holes}:null)}
var LV=[["Hard","#e2a066"],["Medium","#e9d39b"],["Easy","#8fcf8f"]];
var FIT=null;
/* holes with no library match (a new tee/basket pairing): estimate strokes vs par from length, fitted per par on every library hole with 3+ plays */
function fit(){if(FIT)return FIT;FIT={};var d=window.HBD;if(!d)return FIT;var by={};for(var id in d.h){var e=d.h[id],t=d.S[id];if(t&&t[3]!=null&&(t[1]||0)>=3){(by[e[2]]=by[e[2]]||[]).push([e[3],t[3]])}}
 for(var par in by){var a=by[par],n=a.length,sx=0,sy=0,sxx=0,sxy=0,i;if(n<4)continue;for(i=0;i<n;i++){sx+=a[i][0];sy+=a[i][1];sxx+=a[i][0]*a[i][0];sxy+=a[i][0]*a[i][1]}
  var den=n*sxx-sx*sx;if(!den)continue;var b=(n*sxy-sx*sy)/den;FIT[par]=[(sy-b*sx)/n,b]}return FIT}
function est(par,m){var f=fit()[par];return f?Math.max(-1,Math.min(1.5,f[0]+f[1]*m)):null}
function nm(h){var d=window.HBD;if(!d)return"";var c=index()[h.hid+"|"+h.tid],best=null,bd=45;(c||[]).forEach(function(x){var m=mdist(x.b,h.basket);if(m<bd){bd=m;best=x}});var t=best&&bd<8&&d.S[best.id];return t?String(t[0]).replace(/\s*\([^)]*\)\s*$/,""):""}
function pretty(raw,kind){raw=String(raw||"");if(!raw)return"";if(/^\d+$/.test(raw))return(kind==="pad"?"Pad ":"Basket ")+raw;var t=raw.replace(/-/g," ").replace(/\s+/g," ").trim();return t.charAt(0).toUpperCase()+t.slice(1)}
/* course names of a layout hole's pad and basket (from the library id "H:pad>basket"), not the layout hole number */
function ident(h){var d=window.HBD,o={pn:"",bn:""};if(!d)return o;var c=index()[h.hid+"|"+h.tid],best=null,bd=45;(c||[]).forEach(function(x){var m=mdist(x.b,h.basket);if(m<bd){bd=m;best=x}});if(!best)return o;var m=/^H:(.*?)>(.*)$/.exec(best.id);if(!m)return o;o.pn=pretty(m[1],"pad");o.bn=pretty(m[2],"basket");return o}
function nm2(h){var d=window.HBD;if(!d||!d.h)return"";var pad="",bk="",bd=40;for(var id in d.h){var e=d.h[id],k=d.K[e[0]]||"",t=d.S[id];if(!t)continue;var l=String(t[0]),q=l.indexOf(" ("),a;if(q>0)l=l.slice(0,q);a=l.split(" to ");if(a.length<2)continue;if(!pad&&k.split("|")[0]===h.hid){pad=a[0];var w=["Short ","Main ","Near pad "];for(var j=0;j<3;j++)if(pad.indexOf(w[j])===0)pad="Pad "+pad.slice(w[j].length)}var m=mdist(d.n[e[1]],h.basket);if(m<bd){bd=m;bk=a[1]}}return pad&&bk?pad+" to "+bk:""}
function rows(){var r=M.L?M.L.holes.map(function(h,i){var s=M.glow?(stat(h)||{}):{},ok=(s.plays||0)>=3&&s.rel!=null,rel=s.rel==null?null:s.rel,es=false;if(!ok&&M.glow){var e=est(h.par,h.m);if(e!=null){rel=e;ok=true;es=true}}return{i:i,n:i+1,p:h.tee,b:h.basket,dog:h.dog||[],par:h.par,ft:h.ft,rel:rel,ok:ok,es:es,label:s.label||nm(h)||nm2(h),pn:ident(h).pn,bn:ident(h).bn}}):[];
 var t=r.filter(function(x){return x.ok}).sort(function(a,b){return b.rel-a.rel});t.forEach(function(x,k){x.rk=k+1;x.rn=t.length;x.lv=k<t.length/3?0:k<2*t.length/3?1:2});
 r.forEach(function(x){x.col=x.ok?LV[x.lv][1]:(M.glow?"#9a9a9a":"#d8c9a8")});
 r.forEach(function(x,i){x.pk=0;x.bk=0;for(var j=i+1;j<r.length;j++){if(!x.pk&&mdist(x.p,r[j].p)<4)x.pk=r[j].n;if(!x.bk&&mdist(x.b,r[j].b)<4)x.bk=r[j].n}});return r}
function need(cb){if(window.L)return cb();if(!M._q){M._q=[];var s=document.createElement("script");s.src=M.leaf;s.onload=function(){var q=M._q;M._q=null;q.forEach(function(f){f()})};s.onerror=function(){M._q=null};document.head.appendChild(s)}M._q.push(cb)}
function ll(a){return[a[0],a[1]]}
function inter(on){var m=M.map;if(!m)return;["dragging","touchZoom","doubleClickZoom","scrollWheelZoom","boxZoom"].forEach(function(k){if(m[k])m[k].enable()});
 if(on){if(!M.zc)M.zc=L.control.zoom({position:"bottomleft"});M.zc.addTo(m)}else if(M.zc)M.zc.remove()}
function initMap(){var P=M.P;if(M.map||!P||!window.L)return;
 M.map=M.base(P.map,{zoomControl:false,attributionControl:false,dragging:true,touchZoom:true,doubleClickZoom:true,scrollWheelZoom:true,boxZoom:true,keyboard:false});
 M.g=L.layerGroup().addTo(M.map);/* deliberate guard exception: tiles and pins pan beyond the map frame by design */M.map.getPane("mapPane").setAttribute("data-lg-ignore","");M.map.setView([33.6985,-118.0075],17);if(window.ResizeObserver){var rt=0,hw="";new ResizeObserver(function(){var k=P.map.offsetWidth+"x"+P.map.offsetHeight;if(k===hw||!P.map.offsetHeight)return;hw=k;clearTimeout(rt);rt=setTimeout(function(){if(M.map){M.map.invalidateSize();M._fk="";render()}},150)}).observe(P.map)}
 if(window.MapX)M.mx=MapX.attach(M.map,P.map,{holes:function(){return rows().map(function(x){return{n:x.n,p:x.p,b:x.b,pn:x.pn,bn:x.bn}})},ctx:function(){return{event:M.ev,layout:M.glow?"glow":"oneoff"}}})}
function pin(g,cls,html,sz,ll0,o){o=o||{};var m=L.marker(ll0,{icon:L.divIcon({className:"hmp-pin "+cls,html:html,iconSize:[sz,sz],iconAnchor:[sz/2-(o.dx||0),sz/2-(o.dy||0)]}),keyboard:false,draggable:!!o.drag,interactive:o.interactive!==false,zIndexOffset:o.z||0}).addTo(g);if(o.on)m.on("click",o.on);if(o.drag)m.on("dragend",function(e){var q=e.target.getLatLng();setTimeout(function(){o.drag(q.lat,q.lng)},0)});return m}
/* Shared drawing kit: every hole map (Mission Control, public site, Layout Builder) builds its map and holes here; hosts add context layers and editing hooks only. */
var COL=M.colors={easy:"#8fcf8f",mid:"#e9d39b",hard:"#e2a066",none:"#9a9a9a",ghost:"#c9b4f0"};
M.relColor=function(r,ok){if(!ok)return COL.none;return r<-0.15?COL.easy:r<0.15?COL.mid:COL.hard};
M.base=function(host,o){var opt={zoomSnap:.5,maxZoom:20},k;for(k in o||{})opt[k]=o[k];var m=L.map(host,opt);L.tileLayer(TILE,{maxNativeZoom:19,maxZoom:20,attribution:opt.attributionControl===false?"":"Esri"}).addTo(m);return m};
M.pin=pin;
/* Selected hole length, floating beside the middle of its line in the line's difficulty colour. h.ft (number or text) wins so the map matches the host's figure. */
function len(g,h,pts,col){var k=Math.cos(pts[0][0]*Math.PI/180),d=[],T=0,i,e,n;for(i=1;i<pts.length;i++){e=(pts[i][1]-pts[i-1][1])*111320*k;n=(pts[i][0]-pts[i-1][0])*111320;d.push([e,n,Math.sqrt(e*e+n*n)]);T+=d[i-1][2]}
 var ft=h.ft||Math.round(T*3.28084);if(!T||!ft)return;var at=T/2;for(i=0;i<d.length-1&&at>d[i][2];i++)at-=d[i][2];var s=d[i],f=s[2]?at/s[2]:0,a=pts[i],b=pts[i+1],txt=ft+" ft",
 nx=s[1]/s[2],ny=s[0]/s[2];if(nx<0||(nx===0&&ny>0)){nx=-nx;ny=-ny}var off=9+nx*txt.length*3.8+Math.abs(ny)*9;
 L.marker([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],{icon:L.divIcon({className:"hmp-ft",html:"<span style=\"position:absolute;left:"+Math.round(nx*off)+"px;top:"+Math.round(ny*off)+"px;-webkit-transform:translate(-50%,-50%);transform:translate(-50%,-50%);white-space:nowrap;font-weight:700;font-size:14px;line-height:16px;color:"+col+";text-shadow:-1px -1px 2px #14100b,1px -1px 2px #14100b,-1px 1px 2px #14100b,1px 1px 2px #14100b,0 0 6px #14100b\">"+txt+"</span>",iconSize:[0,0]}),interactive:false,keyboard:false,zIndexOffset:500}).addTo(g)}
/* h {p,b,dog,col,n}; o {sel,dim,ghost,pad,cup (extra classes),on (click),hit,dx,dy,dragPad,dragCup,marks (nearby tree/ob/mando marks for this hole)} */
M.hole=function(g,h,o){var sel=!!o.sel,dim=!!o.dim,col=o.ghost?COL.ghost:h.col,pts=[ll(h.p)].concat((h.dog||[]).map(ll)).concat([ll(h.b)]),on=o.on?function(e){if(e&&e.originalEvent)L.DomEvent.stopPropagation(e);o.on()}:null;
 if(!dim&&!o.ghost)L.polyline(pts,{color:sel?"#f4e9d6":"#1d1812",weight:sel?11:7,opacity:.9,lineCap:"round",interactive:false}).addTo(g);
 L.polyline(pts,{color:col,weight:sel?6:4,opacity:dim?.3:.95,dashArray:o.ghost?"8 6":null,lineCap:"round",interactive:false}).addTo(g);
 if(on&&o.hit!==false)L.polyline(pts,{color:"#000",weight:24,opacity:0,lineCap:"round",bubblingMouseEvents:false}).addTo(g).on("click",on);
 if(sel&&!dim&&!o.ghost&&o.curveTrees){
  L.polyline(shotCurve(ll(h.p),ll(h.b),o.curveTrees,"R"),{color:"#f4e9d6",weight:3,opacity:.85,lineCap:"round",interactive:false}).addTo(g);
  L.polyline(shotCurve(ll(h.p),ll(h.b),o.curveTrees,"L"),{color:"#f4e9d6",weight:2,opacity:.4,dashArray:"2 7",lineCap:"round",interactive:false}).addTo(g)}
 if(sel&&!dim&&!o.ghost&&o.markIcons){
  o.markIcons.forEach(function(m){if(m.kind==="tree"&&!M.showTrees)return;if(m.kind!=="tree"&&!M.showMarks)return;
   pin(g,"mk "+m.kind,"<span>"+MARKICON[m.kind]+"</span>",18,[m.lat,m.lon],{interactive:false})})}
 var cs=(dim?" dim":"")+(sel?" sel":"")+(o.ghost?" gh":"");
 var cup=pin(g,"cup"+cs+(o.cup||""),sel?"<span style=\"border-color:"+col+"\">"+h.n+"</span>":"<span style=\"border-color:"+col+"\"></span>",sel?30:18,ll(h.b),{on:on,z:sel?900:0,drag:o.dragCup,interactive:!o.ghost});
 var pad=pin(g,"pad"+cs+(o.pad||""),"<span style=\"background:"+col+"\">"+h.n+"</span>",sel?30:24,ll(h.p),{on:on,z:sel?1000:100,drag:o.dragPad,dx:o.dx,dy:o.dy,interactive:!o.ghost});
 if(sel&&!dim&&!o.ghost&&!o.noft)len(g,h,pts,col);
 return{pad:pad,cup:cup}};
function nearbyMarks(x){if(!M.marks.length)return[];var k=Math.cos(x.p[0]*Math.PI/180),toXY=proj(x.p,k),a=[0,0],b=toXY(x.b);
 return M.marks.filter(function(m){return distSeg(toXY([m.lat,m.lon]),a,b)<12})}
function render(){var P=M.P;if(!P||!M.map||!M.L)return;var r=rows(),m=M.map;m.invalidateSize();M.g.clearLayers();loadMarks();
 r.forEach(function(x){var sel=x.i===M.sel,cur=x.i===M.cur,dim=!M.exp&&M.sel>=0&&!sel,live=M.glow&&!M.done&&x.n===M.cur,now=cur&&!M.done?" now":"",nb=sel?nearbyMarks(x):null;
  M.hole(M.g,x,{sel:sel,dim:dim,noft:M.exp&&!M.zoomed,on:function(){pick(x.i)},pad:now,cup:now+(live&&physicalClear(x.i,x.bk)===true?" pull":""),markIcons:nb,curveTrees:nb?nb.filter(function(q){return q.kind==="tree"}).map(function(q){return[q.lat,q.lon]}):null})});
 var key=((M.exp&&!M.zoomed)?"x":"c"+M.sel)+"|"+M.ev;
 if(M._fk!==key){M._fk=key;var pts2=[];if((M.exp&&!M.zoomed)||M.sel<0){r.forEach(function(x){pts2.push(ll(x.p),ll(x.b));x.dog.forEach(function(q){pts2.push(ll(q))})})}else{var x=r[M.sel];if(x){pts2.push(ll(x.p),ll(x.b));x.dog.forEach(function(q){pts2.push(ll(q))})}}
  if(pts2.length)m.fitBounds(L.latLngBounds(pts2),(M.exp&&!M.zoomed)?{padding:[30,30],maxZoom:19,animate:false}:m.getSize().y<220?{paddingTopLeft:[96,18],paddingBottomRight:[96,14],maxZoom:19,animate:false}:{paddingTopLeft:[40,60],paddingBottomRight:[40,44],maxZoom:19,animate:false})}
 chips(r);det(r)}
function chips(r){var P=M.P;P.ch.innerHTML="";if(M.exp){var al=el("button","hmp-c all"+(M.zoomed?"":" sel"),"All");al.type="button";al.setAttribute("aria-label","All holes");al.setAttribute("aria-pressed",String(!M.zoomed));al.onclick=function(){M.zoomed=false;M._fk="";render()};P.ch.appendChild(al)}var cg=el("div","hmp-cg");P.ch.appendChild(cg);r.forEach(function(x){var hs=x.i===M.sel&&(!M.exp||M.zoomed),b=el("button","hmp-c"+(hs?" sel":"")+(x.i===M.cur&&!M.done?" cur":""),String(x.n));b.type="button";b.setAttribute("aria-label","Hole "+x.n);b.setAttribute("aria-pressed",String(hs));b.onclick=function(){pick(x.i)};cg.appendChild(b)});
 var s=P.ch.querySelector(".sel");if(s){try{P.ch.scrollLeft=Math.max(0,s.offsetLeft-P.ch.clientWidth/2+s.offsetWidth/2)}catch(e){}}}
function cell(lab,val,unit,sub,col){var c=el("div","hmp-k"),v=el("b","",val);if(col)v.style.color=col;if(unit){v.appendChild(el("i","",unit))}c.appendChild(el("span","",lab));c.appendChild(v);c.appendChild(el("em","",sub||""));return c}
/* A completed-hole count cannot identify a hole on a shotgun-start card.
   This helper operates only on explicit, layout-indexed score slots. A unique
   next score slot is not a claim of physical position. */
function scoreSlots(scores,n){if(!Array.isArray(scores)||!Number.isInteger(n)||n<1||n>36||scores.length!==n)return null;var a=[];for(var i=0;i<n;i++){var v=scores[i];if(v===null||v===""){a.push(false);continue}if((typeof v==="number"&&Number.isInteger(v)&&v>=1&&v<=99)||(typeof v==="string"&&/^[1-9][0-9]?$/.test(v))){a.push(true);continue}return null}return a}
function scoreProgress(scores,n){var a=scoreSlots(scores,n);if(!a)return{state:"unknown",next:null};var count=a.filter(Boolean).length;if(count===n)return{state:"finished",next:null};if(!count)return{state:"unknown",next:null};var next=[];for(var i=0;i<n;i++)if(a[i]&&!a[(i+1)%n])next.push((i+1)%n);return next.length===1?{state:"next-score-slot",next:next[0]}:{state:"unknown",next:null}}
M.scoreProgress=scoreProgress;
/* Tee pads are now semi-permanent markers, never placed or collected during a round,
   so this only ever evaluates a BASKET. Numeric board counts, approximate coordinate
   matches and a selected hole are not safety evidence. This is the event-bound
   verified feed: M.cards is set by the host page (me.js) to {n,teams:[{nm,scores}]}
   straight from hbnf_glow_live_slots_v1 -- explicit, layout-indexed, event-bound
   accepted scores, never a thru count or a coordinate match. One physical basket can
   serve more than one layout hole (x.bk below, from rows(): the OTHER hole number
   sharing it within 4m, or 0). It is safe to say a basket may be collected only once
   EVERY card that must still play ANY layout hole using it has an accepted score
   there. A card whose status cannot be read with confidence (missing, malformed,
   wrong length) makes the whole physical location unknown for everyone -- fail
   closed, never a guess. */
function physicalClear(i,other){
 var c=M.cards;if(!c||!Array.isArray(c.teams)||!c.teams.length||!c.n)return null;
 if(!M.L||c.n!==M.L.holes.length)return null; /* slot feed not for this layout: unknown */
 for(var k=0;k<c.teams.length;k++){
  var a=scoreSlots(c.teams[k].scores,c.n);if(!a)return null;
  if(!a[i])return false;
  if(other&&!a[other-1])return false}
 return true}
function pulls(x){
 if(!M.glow||M.done)return null;
 if(physicalClear(x.i,x.bk)!==true)return null;
 var f=document.createDocumentFragment();
 f.appendChild(cell("Basket "+x.n,"Clear","","safe to collect"));
 return f}
function det(r){var P=M.P,x=r[M.sel>=0?M.sel:Math.max(M.cur,0)];P.dt.innerHTML="";if(!x)return;
 var sub=x.rk?(x.es?"est. hardest":"hardest"):"No data";
 P.dt.appendChild(cell("Hole",String(x.n),"",x.i===M.cur&&!M.done?"Current":""));
 P.dt.appendChild(cell("Par",String(x.par),"",""));
 P.dt.appendChild(cell("Distance",String(x.ft),"ft",""));
 P.dt.classList.toggle("n3",!M.glow);if(M.glow)P.dt.appendChild(cell("Difficulty",x.rk?ord(x.rk):"-","",sub,x.ok?x.col:null));
 var pw=pulls(x);if(pw)P.dt.appendChild(pw);
 if(!M.glow||!x.label)return;var nb=el("div","hmp-nm"),t=el("span","",x.label);nb.appendChild(t);P.dt.appendChild(nb)}
function pick(i){M.sel=i;M.man=true;M.zoomed=true;render()}
/* Quick Round layout: no UDisc event behind it, so pull tee/basket positions straight from Supabase (same proxy path as me.js's rpc()) instead of the UDisc worker. */
function getQuickLayout(cb){var x=new XMLHttpRequest();x.open("POST","https://hbnightflyers.com/_sb/rest/v1/rpc/hbnf_quick_round_layout",true);
 x.setRequestHeader("apikey","sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC");x.setRequestHeader("Authorization","Bearer sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC");
 x.setRequestHeader("Content-Type","application/json");x.timeout=10000;
 x.onload=function(){try{var d=JSON.parse(x.responseText);if(d&&d.holes&&d.holes.length)cb(d)}catch(e){}};x.send("{}")}
function getLayout(ev,cb){if(/^quick:/.test(ev))return getQuickLayout(cb);if(/^hist:/.test(ev))return getDateLayout(ev.slice(5),cb);
 var k="hbnf_ul_"+ev,c=null;try{c=JSON.parse(localStorage.getItem(k)||"null")}catch(e){}if(c)cb(c);
 var x=new XMLHttpRequest();x.open("GET",API+encodeURIComponent(ev),true);x.timeout=15000;x.onload=function(){try{var d=JSON.parse(x.responseText);if(d&&d.holes){try{localStorage.setItem(k,JSON.stringify(d))}catch(e){}if(!c||JSON.stringify(c)!==JSON.stringify(d))cb(d)}}catch(e){}};x.send()}
M.attach=function(card,before,opts){if(M.P)return;opts=opts||{};if(M.map){try{M.map.remove()}catch(e){}M.map=null;M.g=null;M.mx=null;M._fk=""}var w=el("div","hmp"),mp=el("div","hmp-map"),ex=el("button","hmp-ex","Expand"),ch=el("div","hmp-ch"),dt=el("div","hmp-dt");ex.type="button";w.hidden=true;if(!document.querySelector(".dash"))w.classList.add("page");
 var ed=el("a","hmp-ex hmp-ed","Layout");ed.href=M.edit;
 /* Trees/OB layer toggles are editing-surface controls (Quick Round, Layout Builder, Mission Control):
    the read-only home/current-round view passes {layers:false} to keep them off that screen. */
 if(opts.layers!==false){
  var ly=el("div","hmp-ly"),lyt=el("button","hmp-lyb",""),lym=el("button","hmp-lyb","");
  lyt.type="button";lym.type="button";lyt.innerHTML=TREE_SVG;lym.textContent="OB";lyt.title="Trees";lym.title="OB / mando";
  function syncLy(){lyt.setAttribute("aria-pressed",String(M.showTrees));lym.setAttribute("aria-pressed",String(M.showMarks))}
  lyt.onclick=function(){M.showTrees=!M.showTrees;syncLy();saveLayers();render()};lym.onclick=function(){M.showMarks=!M.showMarks;syncLy();saveLayers();render()};
  syncLy();ly.appendChild(lyt);ly.appendChild(lym);
  /* ly anchors inside the map pane itself (not the outer card) so "bottom/left" means the bottom-left of the MAP, not the bottom of the whole card (which runs through the chip row and stat tiles below the map and was landing on top of them). */
  mp.appendChild(ly);
 }
 w.appendChild(mp);w.appendChild(ed);w.appendChild(ex);w.appendChild(ch);w.appendChild(dt);card.insertBefore(w,before);M.P={w:w,map:mp,ch:ch,dt:dt,ex:ex,card:card};
 function full(on){M.exp=on;M.zoomed=false;if(on){M.home=w.parentNode;M.nx=w.nextSibling;document.body.appendChild(w);document.documentElement.classList.add("hmfull")}else{document.documentElement.classList.remove("hmfull");if(M.home)M.home.insertBefore(w,M.nx&&M.nx.parentNode===M.home?M.nx:null)}
  w.classList.toggle("full",on);ex.textContent=on?"✕":"Expand";ex.setAttribute("aria-label",on?"Close":"Expand");inter(on);M._fk="";setTimeout(function(){if(M.map)M.map.invalidateSize();render()},60)}
 M.full=full;ex.onclick=function(){full(!M.exp)};document.addEventListener("keydown",function(e){if(e.key==="Escape"&&M.exp)full(false)});
 if(window.ResizeObserver)new ResizeObserver(function(){if(!w.hidden&&M.map){M.map.invalidateSize()}}).observe(mp);
 need(function(){initMap();if(M.L&&!w.hidden)render()})};
M.sync=function(i){var P=M.P;if(!P)return;M.glow=!!(i&&i.glow);M.done=!!(i&&i.done);var hl=i&&i.live&&window.HBLive&&HBLive(),cards=i&&i.cards||(hl&&hl.cards)||null,ck=cards?JSON.stringify(cards):"",cc=ck!==M.ck;M.ck=ck;M.cards=cards;P.w.classList.toggle("live",!!(M.glow&&!M.done&&cards));if(!i||!i.active||!i.event){if(!P.w.hidden){P.w.hidden=true;P.card.classList.remove("hm","hm-exp");if(M.exp)M.full(false);P.ex.textContent="Expand";if(M.map)inter(false);M.L=null;M.ev="";M.sel=-1;M.man=false;M._fk=""}return}
 var cur=i.cur<0?-1:Math.max(0,Math.min(17,i.cur|0));
 function show(){P.w.hidden=false;P.card.classList.add("hm");if(M.cur!==cur){M.cur=cur;M.man=false}if(!M.man)M.sel=cur;need(function(){initMap();render()})}
 if(M.ev===i.event&&M.L){if(M.cur!==cur){M.cur=cur;M.man=false;if(!M.man)M.sel=cur;render()}else if(cc)render();return}
 M.ev=i.event;M._fk="";getLayout(i.event,function(L2){if(M.ev!==i.event)return;if(!L2){M.L=null;if(!P.w.hidden){P.w.hidden=true;P.card.classList.remove("hm","hm-exp");if(M.exp)M.full(false);P.ex.textContent="Expand";if(M.map)inter(false);M.ev="";M.sel=-1;M.man=false;M._fk=""}return}M.L=L2;show()})};
M.next=function(n){var r=rows()[n];return r?{n:r.n,par:r.par,ft:r.ft}:null};
})();
