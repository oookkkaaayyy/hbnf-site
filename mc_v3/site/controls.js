(function(){
var STYLES=[["chill","Chill"],["groove","Groove"],["heavy","Heavy"],["psychedelic","Trippy"],["cosmic","Cosmic"],["auto","Auto"]];
var PROFILES=[["Sunset",["#ff2878","#ff5a14","#ffbe28","#7814c8"]],["Ocean",["#0028c8","#00aae6","#14e6be","#0a5aa0"]],["Aurora",["#14ff78","#00c8c8","#783cff","#1ea0ff"]],["Ember",["#ff1400","#ff6400","#ffbe1e","#960028"]],["Neon",["#ff00c8","#00e6ff","#5a3cff","#ff3ca0"]],["Forest",["#14c83c","#96e628","#e6c832","#0a785a"]],["Ice",["#c8f0ff","#50a0ff","#a078ff","#28d2e6"]],["Candy",["#ff5aaa","#b45aff","#50c8ff","#ffaac8"]]];
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e}
function paint(e){e.style.setProperty("--p",((+e.value-+e.min)/(+e.max-+e.min)*100)+"%")}
window.CartControls={mount:function(root,o){o=o||{};var guest=!!o.guest,dash=!!o.dash,bare=dash||guest;root.className=dash?"dash":"cc";root.style.setProperty("--n",guest?3:4);
 var left=el("div","left"),right=el("div","right"),touched={},btns=[],inputs=[];
 function card(title,out){var c=el("section","card"),h=el("div","hd",title+(out?"<output></output>":""));c.appendChild(h);return c}
 var cs=card("Style"),gs=el("div","grid g3");cs.appendChild(gs);
 STYLES.forEach(function(s){var b=el("button","t",s[1]);b.dataset.vibe=s[0];b.onclick=function(){Cart.run(s[1],Cart.vibe(s[0]))};gs.appendChild(b);btns.push(b)});
 var nb=el("button","t nx","Next look");nb.onclick=function(){Cart.run("Next look",Cart.next())};if(bare){gs.appendChild(nb);cs.removeChild(cs.firstChild)}else cs.firstChild.appendChild(nb);btns.push(nb);
 var cc=card("Color"),gc=el("div","grid g3");cc.appendChild(gc);
 var defs=[["hbnf-balanced","Original","linear-gradient(90deg,#ff2878,#27b9ff,#ffbe28)"]].concat([3,1,5,4,6].map(function(i){var p=PROFILES[i];return["profile-"+i,p[0],"linear-gradient(90deg,"+p[1].join(",")+")"]}));
 defs.forEach(function(d){var b=el("button","t sw",d[1]);b.dataset.pal=d[0];b.style.backgroundImage="linear-gradient(rgba(21,13,7,.45),rgba(21,13,7,.45)),"+d[2];b.onclick=function(){Cart.run(d[1],Cart.palette(d[0]))};gc.appendChild(b);btns.push(b)});
 if(bare)cc.removeChild(cc.firstChild);cs.style.gridArea="style";cs.classList.add("style");cc.style.gridArea="color";cc.classList.add("color");if(dash){root.appendChild(cs);root.appendChild(cc)}else{left.appendChild(cs);left.appendChild(cc)}
 var lc=null;function lightCard(){if(!lc){lc=el("section","card light");lc.style.gridArea="light";if(!dash)lc.appendChild(el("div","hd","Light"));root.appendChild(lc)}return lc}
 function slider(title,id,min,max,keys,fmt){var c=card(bare&&id==="bri"?"":title,1),w=el("div","sl"),i=el("input");i.type="range";i.min=min;i.max=max;i.value=Math.round((+min+ +max)/2);i.setAttribute("aria-label",title);w.appendChild(i);c.appendChild(w);c.classList.add("slc");c.style.gridArea=id;if(dash){c.classList.add("sub");lightCard().appendChild(c)}else right.appendChild(c);
  var out=c.querySelector("output");paint(i);out.textContent="—";
  function down(){touched[id]=Date.now()+1e9}function up(){touched[id]=Date.now()}
  i.addEventListener("pointerdown",down);i.addEventListener("touchstart",down,{passive:true});["pointerup","pointercancel","touchend","touchcancel"].forEach(function(n){i.addEventListener(n,up)});
  i.addEventListener("input",function(){if(!Cart.ready)return;touched[id]=touched[id]>Date.now()?touched[id]:Date.now();paint(i);out.textContent=fmt(+i.value);keys.forEach(function(k){Cart.tune(k,+i.value)})});
  inputs.push(i);return{i:i,out:out,keys:keys,fmt:fmt,id:id}}
 var pc255=function(v){return Math.round(v/2.55)+"%"},pc=function(v){return v+"%"};
 var sb=slider("Brightness","bri",0,255,["matrixBrightness","auxBrightness"],pc255),ss=slider("Speed","spd",0,100,["motion"],pc);
 var uvb=[];if(!guest){var cu=card("UV"),uw=el("div","uvwrap");if(dash)cu.removeChild(cu.firstChild);cu.appendChild(uw);[["bar","Bar"],["rim","Rim"]].forEach(function(L){var row=el("div","uvrow");var lb=el("span","lb",dash?"UV "+L[0]:L[1]);row.appendChild(lb);[["off","Off"],["beat","Beat"],["on","On"]].forEach(function(u){var b=el("button","t",u[1]);b.dataset.u=u[0];b.dataset.l=L[0];b.onclick=function(){Cart.run("UV "+L[1]+" "+u[1],Cart.uvLamp(L[0],u[0]==="off"?"off":u[0]==="on"?"solid":"follow"))};row.appendChild(b);btns.push(b);uvb.push(b)});uw.appendChild(row)});cu.style.gridArea="uv";cu.classList.add("uvc");if(dash){cu.classList.add("sub");lightCard().appendChild(cu)}else right.appendChild(cu)}
 if(!dash){root.appendChild(left);root.appendChild(right);[].forEach.call(root.querySelectorAll('.card'),function(c){c.style.gridArea=''})}
 function setSl(s,v){if(!isFinite(v))return;if(touched[s.id]&&Date.now()-touched[s.id]<2500)return;s.i.value=v;paint(s.i);s.out.textContent=s.fmt(v)}
 function render(st,link){var h=st&&st.HBNF;var on=!!(h&&link==="ok");btns.concat(inputs).forEach(function(n){n.disabled=!on});if(!h)return;
  var vi=Cart.VIBES[+h.vibe];btns.forEach(function(b){if(b.dataset.vibe)b.setAttribute("aria-pressed",String(b.dataset.vibe===vi))});
  var p=h.palette||{},pid=p.mode==="profile"?"profile-"+p.profile:p.mode==="legacy"?"hbnf-balanced":"";btns.forEach(function(b){if(b.dataset.pal)b.setAttribute("aria-pressed",String(b.dataset.pal===pid))});
  setSl(sb,+h.matrixBrightness);setSl(ss,+h.motion);ss.i.closest(".card").style.display=(vi==="auto")?"none":"";
  if(uvb.length&&h.uv&&h.uv.rim&&h.uv.bar){uvb.forEach(function(b){var m=(h.uv[b.dataset.l]||{}).mode,k=m==="off"?"off":m==="solid"?"on":"beat";b.setAttribute("aria-pressed",String(b.dataset.u===k))})}}
 Cart.subscribe(render);return{render:render}}};
})();
