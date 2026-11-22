/* Loads HBNF player profiles on the public site: tap any player name to open their stats card. Additive only. */
(function(){
if(document.documentElement.classList.contains("is-embedded"))return;
var base=(document.currentScript&&document.currentScript.src||"").replace(/[^\/]*$/,"")||"profile/";
var M=null,names={},busy=false;
function load(srcs,cb){var i=0;(function n(){if(i>=srcs.length)return cb();var s=document.createElement("script");s.src=base+srcs[i++]+"?v=1";s.onload=n;s.onerror=function(){};document.head.appendChild(s)})()}
function norm(t){return String(t||"").replace(/\s+/g," ").trim().toLowerCase()}
function mark(){if(!M||busy)return;busy=true;try{
 var els=document.body.querySelectorAll("td,li,span,strong,b,div,p,h3,h4,small");
 for(var i=0;i<els.length&&i<4000;i++){var el=els[i];
  if(el.children.length&&!el.dataset.hbpDone&&!el.closest(".hbp,a,button,input,select,textarea,label,[contenteditable]")){var ln=el.lastChild;if(ln&&ln.nodeType===3){var m3=/^([\s\S]*[\u2014\u2013]\s*)([^\u2014\u2013]+?)\s*$/.exec(ln.textContent);if(m3&&names[norm(m3[2])]){el.dataset.hbpDone="1";var sp=document.createElement("span");sp.className="hbp-n";sp.dataset.hbpName=names[norm(m3[2])];sp.textContent=m3[2];ln.textContent=m3[1];el.appendChild(sp);continue}}}
  if(el.children.length||el.dataset.hbpDone||el.closest(".hbp,a,button,input,select,textarea,option,label,[contenteditable],script,style"))continue;
  var t=el.textContent;if(!t||t.length>90)continue;
  var tm2=/^(.*?[\u2014\u2013]\s*)([^\u2014\u2013]+?)\s*$/.exec(t);
  if(tm2&&el.children.length===0&&names[norm(tm2[2])]){el.dataset.hbpDone="1";el.innerHTML=tm2[1].replace(/</g,"&lt;")+'<span class="hbp-n" data-hbp-name="'+names[norm(tm2[2])].replace(/"/g,"&quot;")+'">'+tm2[2].replace(/</g,"&lt;")+'</span>';continue}
  var parts=t.split(/\s*(?:\/|&| and )\s*/);var ok=parts.length<=3&&parts.every(function(x){return names[norm(x)]});
  if(!ok)continue;el.dataset.hbpDone="1";
  if(parts.length===1){el.classList.add("hbp-n");el.dataset.hbpName=names[norm(parts[0])]}
  else{el.innerHTML=t.split(/(\s*(?:\/|&| and )\s*)/).map(function(x,j){return j%2?x.replace(/</g,"&lt;"):'<span class="hbp-n" data-hbp-name="'+names[norm(x)].replace(/"/g,"&quot;")+'">'+x.replace(/</g,"&lt;")+'</span>'}).join("")}}
 }catch(e){}busy=false}
var tm=null;function later(){clearTimeout(tm);tm=setTimeout(mark,400)}
function openFor(k){HBProfile.open(M,k,{base:"",statsUrl:base.replace(/profile\/$/,"")+"mission-control-local/stats/",board:function(){}})}
function init(){HBStats.load().then(function(m){M=m;Object.keys(m.profiles).forEach(function(k){if(!m.profiles[k].arcadeOnly)names[norm(k)]=k});
 var pq=new URLSearchParams(location.search).get("player");if(pq&&names[norm(pq)])openFor(names[norm(pq)]);
 mark();new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
 document.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest("[data-hbp-name]");if(!el)return;e.preventDefault();e.stopPropagation();openFor(el.dataset.hbpName)},true);
 // discoverable entry: header link
 var hd=document.querySelector(".site-header .top-tools,.site-header nav,.site-header");if(hd&&!document.getElementById("hbp-entry")){var a=document.createElement("button");a.id="hbp-entry";a.type="button";a.textContent="Player stats";a.setAttribute("style","border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:inherit;border-radius:999px;padding:.55em 1em;font:inherit;font-weight:700;cursor:pointer");a.onclick=function(){HBProfile.picker(M,{base:""})};hd.appendChild(a)}
 }).catch(function(){})}
/* tab label: Season -> Stats */
(function(){function ren(){var els=document.querySelectorAll("button,a,[role=tab]");for(var i=0;i<els.length;i++){var el=els[i];if(!el.children.length&&el.textContent.trim()==="Season")el.textContent="Stats"}}function go(){ren();try{new MutationObserver(ren).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}}if(document.body)go();else document.addEventListener("DOMContentLoaded",go)})();
load(["hbdata.js","hbstats.js","hbusers.js","hbprofile.js"],init);
/* deep link: ?week=YYYY-MM-DD opens that week's scorecard (glow.html scoringPage, skins.html scorecards) */
var q=new URLSearchParams(location.search),wk=q.get("week");
if(wk){var tries=0,iv=setInterval(function(){var sel=document.getElementById("weekSelect");if(++tries>60){clearInterval(iv);var nb0=document.querySelector('[data-page="scoringPage"],[data-page="scorecards"]');if(nb0)nb0.click();return}
 if(!sel||!sel.querySelector('option[value="'+wk+'"]'))return;clearInterval(iv);sel.value=wk;sel.dispatchEvent(new Event("change",{bubbles:true}));
 var nb=document.querySelector('[data-page="scoringPage"],[data-page="scorecards"]');if(nb)nb.click()},300)}
})();
