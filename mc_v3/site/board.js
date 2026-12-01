/* HBBOARD_UNIFIED: the one leaderboard row view and league-name resolver for hbnightflyers.com and Mission Control.
   Names come only from the database function hbnf_league_names. Hosts add context through row options and their own CSS. ES5 for iOS 12. */
(function(){
if(window.HBBoard)return;
var SB="https://hbnightflyers.com/_sb/rest/v1/rpc/hbnf_league_names",KEY="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC",STORE="hbnf_names_v1",map={},seen={},seenAt=Date.now();
try{map=JSON.parse(localStorage.getItem(STORE)||"{}")||{}}catch(e){}
function clean(v){return String(v==null?"":v).replace(/\s+/g," ").replace(/^ | $/g,"")}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
var N={get:function(n){var c=clean(n);if(!has(map,c))return c;var r=map[c];
  return r!==c&&has(map,r)&&map[r]===c&&c.length<r.length?c:r}, /* two aliases pointing at each other resolve to the shorter (first-name) form */
 /* every player string in a league_state document, plus any extra names */
 collect:function(doc,extra){var out=[],got={};function add(v){String(v).split(/\s*[&\/+,;|]\s*/).forEach(function(x){x=clean(x);if(x&&x.length<=40&&!has(got,x)){got[x]=1;out.push(x)}})}
  function walk(o,k,d){if(d>9||o==null)return;if(typeof o==="string"){if(/^(partner[12]|name|player|partners|players|aceWinner|aceWinners|tiebreakerWinnerName|hbnf_name)$/.test(k))add(o);return}
   if(typeof o!=="object")return;if(Array.isArray(o)){o.forEach(function(x){walk(x,k,d+1)});return}for(var p in o){if(p==="__backups")continue;if(p==="playerAliases"){for(var a in o[p]){add(a);add(o[p][a])}continue}walk(o[p],p,d+1)}}
  walk(doc,"",0);(extra||[]).forEach(function(v){if(v)add(v)});return out},
 /* resolve unknown names, then call back; never fails (last good map is kept) */
 prime:function(list,cb){if(Date.now()-seenAt>600000){seen={};seenAt=Date.now()}
  var need=[],q={};(list||[]).forEach(function(n){n=clean(n);if(n&&!has(seen,n)&&!has(q,n)){q[n]=1;need.push(n)}});
  if(!need.length)return cb&&cb();
  var waitFor=need.some(function(n){return!has(map,n)}),called=false,left=0;function done(){if(!called){called=true;cb&&cb()}}
  if(!waitFor)done();
  for(var i=0;i<need.length;i+=80)(function(part){left++;var x=new XMLHttpRequest();x.open("POST",SB,true);x.setRequestHeader("apikey",KEY);x.setRequestHeader("Authorization","Bearer "+KEY);x.setRequestHeader("Content-Type","application/json");x.timeout=8000;
   x.onloadend=function(){try{if(x.status>=200&&x.status<300){var r=JSON.parse(x.responseText);part.forEach(function(n,j){if(r[j]){map[n]=r[j];seen[n]=1}})}}catch(e){}if(!--left){try{localStorage.setItem(STORE,JSON.stringify(map))}catch(e){}done()}};
   x.send(JSON.stringify({p_names:part}))})(need.slice(i,i+80))}};
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function rel(n){return n==null||n===""||isNaN(n)?"–":+n===0?"E":(n>0?"+"+(+n):"−"+Math.abs(n))}
function tone(n){return n<0?"neg":n>0?"pos":""}
/* one row: {rank,tie,names:[..],link,sub,score,text,extra,button,attrs,style,nameStyle,scoreStyle,toggle} */
function row(o){var tag=o.button?"button":"div",names=(o.names||[]).map(function(n){return o.link?'<span data-pl="'+esc(n)+'">'+esc(n)+"</span>":esc(n)}).join(" &amp; "),val=o.text!=null?esc(o.text):rel(o.score),cls=o.tone!=null?o.tone:tone(o.score);
 return "<"+tag+(o.button?' type="button"':"")+' class="row"'+(o.attrs||"")+(o.style?' style="'+o.style+'"':"")+'><span class="rk">'+(o.rank===""||o.rank==null?"":(o.tie?"T":"")+esc(o.rank))+'</span><span class="nm"><b'+(o.nameStyle?' style="'+o.nameStyle+'"':"")+">"+names+"</b>"+(o.sub?"<small>"+esc(o.sub)+"</small>":"")+'</span><span class="sc '+cls+'"'+(o.scoreStyle?' style="'+o.scoreStyle+'"':"")+">"+val+"</span>"+(o.extra!=null?'<span class="sc2">'+esc(o.extra)+"</span>":"")+(o.toggle!=null?'<span class="chev">'+o.toggle+"</span>":"")+"</"+tag+">"}
function head(a,b,c){return '<div class="head"><span class="rk"></span><span class="nm">'+a+'</span><span class="sc">'+b+'</span><span class="sc2">'+c+'</span><span class="chev"></span></div>'}
window.HBBoard={names:N,row:row,head:head,rel:rel,esc:esc};

/* Mission Control layer: live UDisc board and tap-a-name profile */
var API="https://hbnf-udisc-layout.azworker.workers.dev/?board=1&event=";
window.Board={
 get:function(ev,cb){var x=new XMLHttpRequest();x.open("GET",API+encodeURIComponent(ev),true);x.timeout=15000;
  x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}cb(d&&d.rows?d:null)};x.onerror=x.ontimeout=function(){cb(null)};x.send()},
 fill:function(l,rows){l.innerHTML=rows.map(function(r){return row({rank:r.rk||"",tie:r.tie,names:String(r.name).split(/\s*&\s*/),link:true,sub:"thru "+r.thru,score:r.sc})}).join("")}
};
(function(){var cs=document.currentScript,base=cs&&cs.src?cs.src.replace(/[^\/]*(\?.*)?$/,"")+"stats/":"stats/",PUB="https://hbnightflyers.com/profile/",st=0;
function ld(root,a,cb,fail){var i=0;(function n(){if(i>=a.length)return cb();var s=document.createElement("script");s.src=root+a[i++]+"?v=118";s.onload=n;s.onerror=fail;document.head.appendChild(s)})()}
function go(name){var f=function(){window.HBStats.load().then(function(m){window.HBProfile.open(m,name,{base:"",statsUrl:"",board:function(){}})}).catch(function(){})};
 if(window.HBProfile&&window.HBStats)return f();if(st)return;st=1;var files=["hbdata.js","hbseason.js","hbstats.js","hbusers.js","hbprofile.js"],ok=function(){st=0;f()};
 ld(PUB,files,ok,function(){ld(base,files,ok,function(){st=0})})}
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-pl]");if(t){e.preventDefault();go(t.getAttribute("data-pl"))}},false)})();
})();
