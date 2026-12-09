/* Local foreground Mission Control only; reuse the GameBridge menu lease. */
(function(){
if(window.top!==window||location.protocol!=="http:"||
 !/^(192\.168\.77\.1|cart\.hbnightflyers\.com|arcade\.hbnightflyers\.com|control\.hbnightflyers\.com)$/.test(location.hostname))return;
var owner=1+Math.floor(Math.random()*999999998),boot=null,seq=0,owned=false,busy=false;
function visible(){var a=document.activeElement;return !document.hidden&&window.Cart&&Cart.ready&&!document.querySelector(".sheet.open,.pop.open")&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))}
function scores(){var d=window.Dash,h=Cart.state&&Cart.state.HBNF,b=d&&d.U&&d.U.mx;
 if(!h||h.allOff||!(h.matrixBrightness>0)){Cart.toast("Lights are off",true);return}
 if(!d||d.online!==true||!(Date.now()-d.lastOk>=0&&Date.now()-d.lastOk<=30000)||!(/^(GLOW|F9|B9|SCORES)$/.test(d.label))||!b||b.disabled||!d.entries.length){Cart.toast("No current scores",true);return}
 b.click();
}
function read(j){
 if(!visible()||!j||j.nav!==1||typeof j.boot!=="number"||typeof j.seq!=="number"||!Array.isArray(j.events)){owned=false;return}
 var latest=j.seq>>>0;
 if(!owned||boot!==j.boot){owned=true;boot=j.boot;seq=latest;return}
 var old=seq,span=(latest-old)>>>0;seq=latest;
 if(span>=0x80000000)return;
 var action="";
 j.events.forEach(function(e){if(!Array.isArray(e)||typeof e[0]!=="number"||typeof e[2]!=="number"||e[2]<0||e[2]>1000)return;
  var d=((e[0]>>>0)-old)>>>0;if(d>0&&d<=span&&(e[1]==="x"||e[1]==="y"))action=e[1];
 });
 if(action==="x")location.assign("http://arcade.hbnightflyers.com/");else if(action==="y")scores();
}
function poll(){
 if(!visible()){owned=false;setTimeout(poll,1000);return}
 if(busy)return;
 busy=true;var x=new XMLHttpRequest(),finished=false;
 function finish(delay){if(finished)return;finished=true;busy=false;setTimeout(poll,delay)}
 function fail(){owned=false;finish(1000)}
 x.open("GET","/gb/s?nav="+owner,true);x.timeout=1600;x.onerror=x.ontimeout=x.onabort=fail;
 x.onload=function(){if(x.status!==200){fail();return}var j;try{j=JSON.parse(x.responseText);read(j)}catch(e){fail();return}finish(j&&Array.isArray(j.c)&&(j.c[0]||j.c[1])?450:1500)};
 try{x.send()}catch(e){fail()}
}
document.addEventListener("visibilitychange",function(){if(document.hidden)owned=false});poll();
})();
