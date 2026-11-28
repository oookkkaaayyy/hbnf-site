/* Cart client: plain HTTP polling + POST to the cart. No WebSocket, no strict release gating. */
/* zoom lock: iOS Safari ignores user-scalable=no, so block pinch and double-tap zoom explicitly */
(function(){["gesturestart","gesturechange","gestureend"].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
document.addEventListener("touchmove",function(e){if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false})})();
(function(){
var IP="192.168.77.10",BASE=(location.protocol==="https:"?location.origin+"/hbnf-cart":"http://"+IP),MAC="20500d55e0d0";
var C=window.Cart={BASE:BASE,state:null,link:"connecting",ready:false,subs:[],identity:false};
var q=Promise.resolve();
function enq(fn){var r=q.then(fn,fn);q=r.catch(function(){});return r}
function xhr(method,url,body,timeout){return new Promise(function(res,rej){var x=new XMLHttpRequest();x.open(method,url,true);x.timeout=timeout||2500;
 if(body!==undefined)x.setRequestHeader("Content-Type","text/plain");
 x.onload=function(){if(x.status<200||x.status>=300)return rej(new Error("HTTP "+x.status));try{res(JSON.parse(x.responseText))}catch(e){rej(new Error("Bad response"))}};
 x.onerror=function(){rej(new Error("No connection"))};x.ontimeout=function(){rej(new Error("Timed out"))};x.send(body)})}
function emit(){C.subs.forEach(function(f){try{f(C.state,C.link)}catch(e){}})}
function setLink(l){var was=C.link;C.link=l;C.ready=(l==="ok");if(was!==l)emit()}
C.subscribe=function(f){C.subs.push(f);try{f(C.state,C.link)}catch(e){}};
function accept(s){if(!s||!s.HBNF||typeof s.HBNF!=="object")throw new Error("Not a cart");C.state=s;if(C.identity)setLink("ok");emit()}
function checkIdentity(){return enq(function(){return xhr("GET",BASE+"/json/info",undefined,2500)}).then(function(i){
 if(String(i&&i.mac||"").toLowerCase()!==MAC){C.identity=false;setLink("wrong");return false}C.identity=true;return true})}
var fails=0,lastId=0;
C.poll=function(){if(C.polling)return;C.polling=true;
 var need=!C.identity||Date.now()-lastId>20000;
 (need?checkIdentity().then(function(ok){lastId=Date.now();return ok}):Promise.resolve(true)).then(function(ok){if(!ok)throw new Error("wrong");
  return enq(function(){return xhr("GET",BASE+"/json/state?_="+(Date.now()%100000),undefined,2500)})}).then(function(s){fails=0;accept(s);setLink("ok")})
 .catch(function(e){if(e&&e.message==="wrong")return;if(++fails>=2){C.identity=false;setLink("offline")}})
 .then(function(){C.polling=false})};
C.start=function(ms){if(C.timer)return;C.poll();C.timer=setInterval(function(){if(!document.hidden)C.poll()},ms||2000);
 document.addEventListener("visibilitychange",function(){if(!document.hidden)C.poll()});window.addEventListener("pageshow",C.poll);window.addEventListener("online",C.poll)};
C.post=function(patch){if(!C.ready)return Promise.reject(new Error("Not connected"));
 return enq(function(){return xhr("POST",BASE+"/json/state",JSON.stringify({v:true,HBNF:patch}),3000)}).then(function(s){accept(s);return s})};
var tp={},tt=0;
C.tune=function(k,v){tp[k]=v;if(tt)return;tt=setTimeout(function(){tt=0;var p=tp;tp={};C.post(p).catch(function(e){C.toast("Not applied",true)})},70)};
var VIBES=["chill","groove","heavy","psychedelic","cosmic","auto"],SCENES=["course-flow","field-mix","hbnf-signature","quiet-cosmos"];
C.VIBES=VIBES;C.SCENES=SCENES;
C.vibe=function(n){return C.post({vibe:VIBES.indexOf(n)})};
C.scene=function(n){return C.post({scene:n})};
C.palette=function(id){var m=/^profile-([0-7])$/.exec(id),s=/^solid-([0-9a-f]{6})$/i.exec(id),p;
 if(m)p={mode:"profile",profile:+m[1]};else if(s)p={mode:"solid",rgb:[0,2,4].map(function(i){return parseInt(s[1].slice(i,i+2),16)})};else p={mode:"legacy",id:"hbnf-balanced"};return C.post({palette:p})};
C.uvLamp=function(which,mode){var o={mode:mode,level:255,base:mode==="follow"?64:0,gain:128},u={smooth:60};u[which]=o;return C.post({uv:u})};
C.uv=function(mode){var l=function(){return {mode:mode,level:255,base:mode==="follow"?64:0,gain:128}};return C.post({uv:{rim:l(),bar:l(),smooth:60}})};
C.next=function(){return C.post({next:Date.now()%100000})};
C.allOff=function(on){return C.post({allOff:!!on})};
C.overlay=function(o){return C.post({overlay:o})};
C.sceneName=function(h){return typeof h.scene==="number"?SCENES[h.scene]:String(h.scene||"")};
/* feedback */
var tel,tto;
C.toast=function(msg,bad){if(!tel){tel=document.createElement("div");tel.className="toast";tel.setAttribute("role","status");tel.setAttribute("aria-live","polite");document.body.appendChild(tel)}
 tel.textContent=msg;tel.classList.toggle("bad",!!bad);tel.classList.add("show");clearTimeout(tto);tto=setTimeout(function(){tel.classList.remove("show")},bad?3000:1400)};
C.run=function(label,p){return p.then(function(){C.toast(label)}).catch(function(e){C.toast(e&&e.message==="Not connected"?"Not connected":"Not applied",true)})};
var LBL={connecting:"Connecting",ok:"Connected",offline:"Offline",wrong:"Wrong device"};
C.bindPill=function(el){C.subscribe(function(s,l){el.textContent=LBL[l]||l;el.className=(el.className.replace(/\b(good|bad)\b/g,"").trim()+" "+(l==="ok"?"good":l==="connecting"?"":"bad")).trim();el.title=LBL[l]||l})};
})();
