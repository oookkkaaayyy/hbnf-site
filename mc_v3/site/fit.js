/* Button labels never wrap and never break inside a word: CSS keeps them on one line (white-space:nowrap); when a label is still wider
   than its button (narrow column, big type, zoom, a wider system font) this shrinks that one label's font until it fits. ES5, iOS 12 safe. */
(function(){
var SEL="button.t,button.pill,a.pill,a.t,.pill,.btn,.col,.tabs .t,[role=tab]",MIN=.6,timer=0,busy=false;
function textW(e){var r=document.createRange();r.selectNodeContents(e);var b=r.getBoundingClientRect();return b.width}
function avail(e){var cs=getComputedStyle(e);return e.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0)}
function fitOne(e){
 if(e.children.length&&e.querySelector("svg,img,canvas"))return;
 if(e.style.fontSize)e.style.fontSize="";
 if(!e.clientWidth)return;
 var a=avail(e),w=textW(e);
 if(w<=a+.5)return;
 var base=parseFloat(getComputedStyle(e).fontSize)||16,s=base;
 var floor=Math.max(base*MIN,11);while(w>a+.5&&s>floor){s=Math.max(s-.5,floor);e.style.fontSize=s+"px";w=textW(e)}
}
/* sibling labels share one size: when any label in a group was shrunk, every text label in that group takes the smallest size */
function equalize(n){var g=[],i,p;for(i=0;i<n.length;i++){p=n[i].parentNode;if(!p)continue;if(!p.__fg){p.__fg=[];g.push(p)}p.__fg.push(n[i])}
 for(i=0;i<g.length;i++){var m=g[i].__fg,j,min=0,any=false;g[i].__fg=null;if(m.length<3)continue;
  for(j=0;j<m.length;j++){if(m[j].style.fontSize){any=true;var f=parseFloat(m[j].style.fontSize);if(!min||f<min)min=f}}
  if(any)for(j=0;j<m.length;j++){if(!(m[j].children.length&&m[j].querySelector("svg,img,canvas")))m[j].style.fontSize=min+"px"}}}
function run(){busy=true;try{var n=document.querySelectorAll(SEL);for(var i=0;i<n.length;i++)fitOne(n[i]);equalize(n)}catch(x){}busy=false}
function later(){if(busy)return;clearTimeout(timer);timer=setTimeout(run,60)}
window.FitLabels={run:run};
window.addEventListener("resize",later);window.addEventListener("orientationchange",later);
function init(){run();try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(run)}catch(x){}
 if(window.MutationObserver)new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","hidden","aria-pressed"]});
 setTimeout(run,400)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
