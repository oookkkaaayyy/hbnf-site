/* On-device cart arcade: runs the cart's own game code (engine.js) and draws the 32x16 matrix. */
(function(){
var cv=document.getElementById('mx'),ctx=cv.getContext('2d'),buf=document.createElement('canvas');buf.width=32;buf.height=16;
var bx=buf.getContext('2d'),img=bx.createImageData(32,16),X=null,last=0,T0=Date.now(),holdAt=0;
function clock(){return((holdAt||Date.now())-T0+1000)>>>0}
function bytes(b){var s=atob(b),a=new Uint8Array(s.length),i;for(i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function cmd(o,id,q){if(!X)return null;X.clear();var m=new Uint8Array(X.memory.buffer),a={o:o};(q||'').split('&').forEach(function(p){var k=p.split('=');if(k[0])a[k[0]]=k[1]||''});
 ['o','g','d','p','t','s','e','h','v'].forEach(function(k,i){if(a[k]===undefined)return;var at=X.arg(i),v=String(a[k]).slice(0,15),j;for(j=0;j<v.length;j++)m[at+j]=v.charCodeAt(j)});
 var p=X.cmd(id>>>0,clock()),s='';m=new Uint8Array(X.memory.buffer);while(m[p])s+=String.fromCharCode(m[p++]);return JSON.parse(s)}
function paint(){var W=cv.width,H=cv.height,c=W/32,x,y,d=img.data;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 for(y=0;y<16;y++)for(x=0;x<32;x++){var i=(y*32+x)*4;if(!(d[i]|d[i+1]|d[i+2]))continue;ctx.fillStyle='rgb('+d[i]+','+d[i+1]+','+d[i+2]+')';ctx.beginPath();ctx.arc((x+.5)*c,(y+.5)*c,c*.42,0,6.2832);ctx.fill()}}
function size(){var r=cv.getBoundingClientRect(),k=Math.min(window.devicePixelRatio||1,3),w=Math.max(320,Math.round(r.width*k/32)*32);if(cv.width!==w){cv.width=w;cv.height=w/2;paint()}}
function tick(){requestAnimationFrame(tick);if(!X||holdAt)return;var n=Date.now();if(n-last<28)return;last=n;
 var p=X.frame(clock()),f=new Uint8Array(X.memory.buffer,p,2048),i,same=true;for(i=0;i<2048;i++)if(img.data[i]!==f[i]){img.data[i]=f[i];same=false}if(!same)paint()}
/* the device id lives in a server-set cookie so it survives Safari storage cleanup */
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
var L=window.__arcadeLocal={device:null,
 send:function(o,id,q){cmd(o,id,q)},status:function(id){var s=cmd('st',id);if(s&&s.s===3&&s.g===20&&X&&typeof X.putt_wind==='function'){var w=X.putt_wind();if(w>=-4&&w<=4)s.wind=w}return s},pad:function(){return document.getElementById('stage')},
 pause:function(on){if(on&&!holdAt)holdAt=Date.now();else if(!on&&holdAt){T0+=Date.now()-holdAt;holdAt=0}},
 saved:function(){if(window.HBMe)window.HBMe.refresh()},debug:function(){return img.data}};
window.addEventListener('resize',size);window.addEventListener('orientationchange',function(){setTimeout(size,250)});
function boot(dev){L.device=dev;ls('hbnfd',dev);
 WebAssembly.instantiate(bytes(window.HBNF_ENGINE.b64),{}).then(function(r){X=r.instance.exports;X.__wasm_call_ctors();size();tick();
  var s=document.createElement('script');s.src='/arcade/arcade.js?v=__V__';document.body.appendChild(s)}).catch(function(){document.getElementById('v').textContent='Unavailable'})}
window.HBMe.device(boot);
})();
