/* Shared sheet behaviour: close button, tap outside, Escape, one open at a time. */
(function(){
var X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function sheets(){return[].slice.call(document.querySelectorAll(".sheet"))}
function close(sh){sh.classList.remove("open")}
function closeAll(){sheets().forEach(close)}
function wire(sh){if(sh.__sw)return;sh.__sw=1;var sp=sh.querySelector(".sp");if(!sp)return;
 sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
 var x=document.createElement("button");x.type="button";x.className="sx";x.setAttribute("aria-label","Close");x.innerHTML=X;x.onclick=function(e){e.stopPropagation();close(sh)};sp.insertBefore(x,sp.firstChild);sp.classList.add("hasx");
 var hd=sp.querySelector(".hd");if(hd&&sp.dataset.title){var t=document.createElement("div");t.className="stt";t.textContent=sp.dataset.title;sp.insertBefore(t,x)}
 var down=false;function pd(e){down=e.target===sh}function pu(e){if(down&&e.target===sh)close(sh);down=false}
 sh.addEventListener("pointerdown",pd);sh.addEventListener("pointerup",pu);sh.addEventListener("pointercancel",function(){down=false});
 sh.addEventListener("click",function(e){if(e.target===sh&&e.detail===0)close(sh)}); /* keyboard/AT clicks */
 new MutationObserver(function(){if(sh.classList.contains("open")){sheets().forEach(function(o){if(o!==sh)close(o)});try{document.documentElement.classList.add("sheet-open")}catch(e){}}else if(!sheets().some(function(o){return o.classList.contains("open")}))document.documentElement.classList.remove("sheet-open")}).observe(sh,{attributes:true,attributeFilter:["class"]})}
function init(){sheets().forEach(wire)}
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});
window.Sheets={closeAll:closeAll,wire:wire};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
