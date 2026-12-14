/* Shared sheet behaviour: close button, tap outside, Escape, one open at a time. */
(function(){
var X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function sheets(){return[].slice.call(document.querySelectorAll(".sheet"))}
function close(sh){sh.classList.remove("open");var f=sh.__sfocus;if(f&&f.isConnected&&typeof f.focus==='function')setTimeout(function(){f.focus()},0);sh.__sfocus=null}
function closeAll(){sheets().forEach(close)}
function wire(sh){if(sh.__sw)return;sh.__sw=1;var sp=sh.querySelector(".sp");if(!sp)return;
 sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
 var x=document.createElement("button");x.type="button";x.className="sx";x.setAttribute("aria-label","Close");x.innerHTML=X;x.onclick=function(e){e.stopPropagation();close(sh)};sp.insertBefore(x,sp.firstChild);sp.classList.add("hasx");
 var hd=sp.querySelector(".hd");if(hd&&sp.dataset.title){var t=document.createElement("div");t.className="stt";t.textContent=sp.dataset.title;sp.insertBefore(t,x)}
 var down=false;function pd(e){down=e.target===sh}function pu(e){if(down&&e.target===sh)close(sh);down=false}
 sh.addEventListener("pointerdown",pd);sh.addEventListener("pointerup",pu);sh.addEventListener("pointercancel",function(){down=false});
 sh.addEventListener("click",function(e){if(e.target===sh&&e.detail===0)close(sh)}); /* keyboard/AT clicks */
 new MutationObserver(function(){if(sh.classList.contains("open")){if(!sh.__sfocus)sh.__sfocus=document.activeElement;sheets().forEach(function(o){if(o!==sh)close(o)});try{document.documentElement.classList.add("sheet-open")}catch(e){}setTimeout(function(){var f=sh.querySelector("button,input,select,textarea,a[href],[tabindex]:not([tabindex=\"-1\"])");if(f&&f.offsetParent!==null)f.focus()},0)}else if(!sheets().some(function(o){return o.classList.contains("open")}))document.documentElement.classList.remove("sheet-open")}).observe(sh,{attributes:true,attributeFilter:["class"]})}
function init(){sheets().forEach(wire)}
document.addEventListener("keydown",function(e){var sh=sheets().filter(function(x){return x.classList.contains("open")})[0];if(!sh)return;if(e.key==="Escape"){e.preventDefault();close(sh);return}if(e.key!=="Tab")return;var f=[].slice.call(sh.querySelectorAll("button,input,select,textarea,a[href],[tabindex]:not([tabindex=\"-1\"])")).filter(function(x){return !x.disabled&&x.offsetParent!==null});if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
window.Sheets={closeAll:closeAll,wire:wire};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
