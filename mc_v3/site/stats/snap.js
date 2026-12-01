/* Loaded only by the saved copy of the public Stats page: answers its data requests from the files saved beside it. ES5 for iOS 12. */
(function(){
var MAP=[[/\/api\/public-league/,"public-league"],[/rest\/v1\/league_state/,"league_state"],[/rest\/v1\/player_avatars/,"player_avatars"],
 [/rpc\/(arcade_agg|hbnf_glow_event_public|hbnf_glow_tag_projection_v1)/,null],[/rpc\/hbnf_league_names/,"names.json"]];
function local(u){u=String(u);for(var i=0;i<MAP.length;i++){var m=MAP[i][0].exec(u);if(m)return"data/"+(MAP[i][1]||m[1])}return null}
function remote(u){return/^(https?:)?\/\//.test(String(u))&&String(u).indexOf(location.host)<0}
var XO=XMLHttpRequest.prototype.open,XS=XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.open=function(m,u){var f=local(u),a=[].slice.call(arguments);this.__f=f;if(f){a[0]="GET";a[1]=f}return XO.apply(this,a)};
XMLHttpRequest.prototype.send=function(body){var x=this;
 if(x.__f==="data/names.json"){var req=JSON.parse(body).p_names,r=new XMLHttpRequest();XO.call(r,"GET",x.__f,true);
  r.onloadend=function(){var map={};try{map=JSON.parse(r.responseText)}catch(e){}
   Object.defineProperty(x,"status",{configurable:true,value:200});Object.defineProperty(x,"responseText",{configurable:true,value:JSON.stringify(req.map(function(n){return map[n]||n}))});if(x.onload)x.onload();if(x.onloadend)x.onloadend()};
  return XS.call(r)}
 return XS.call(x,x.__f?null:body)};
if(window.fetch){var F=window.fetch;window.fetch=function(u,o){var s=u&&u.url||u,f=local(s);if(f)return F.call(window,f,{cache:"no-store"});if(remote(s))return Promise.reject(new TypeError("offline"));return F.call(window,u,o)}}
document.addEventListener("DOMContentLoaded",function(){var s=document.getElementById("msheet");if(!s)return;s.innerHTML='<a href="../../index.html">Cart</a><a href="../../play/index.html">Arcade</a>'});
/* the page's own footer says when the data was saved, not "Live" */
document.addEventListener("DOMContentLoaded",function(){var r=new XMLHttpRequest();XO.call(r,"GET","stamp",true);r.onload=function(){var t=+r.responseText.split("\n")[1],f=document.getElementById("foot");if(!t||!f)return;
 var l="Saved "+new Date(t*1000).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});function set(){if(f.textContent!==l)f.textContent=l}new MutationObserver(set).observe(f,{childList:true,characterData:true,subtree:true});set()};XS.call(r)});
})();
