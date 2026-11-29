/* Shared round board: per-player score and holes completed from the UDisc leaderboard. */
(function(){
var API="https://hbnf-udisc-layout.azworker.workers.dev/?board=1&event=";
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e}
function fmt(s){return s==null?"-":s===0?"E":(s>0?"+":"-")+Math.abs(s)}
var B=window.Board={
 get:function(ev,cb){var x=new XMLHttpRequest();x.open("GET",API+encodeURIComponent(ev),true);x.timeout=15000;
  x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}cb(d&&d.rows?d:null)};x.onerror=x.ontimeout=function(){cb(null)};x.send()},
 fill:function(l,rows){rows.forEach(function(r){var e=el("div","e");e.appendChild(el("span","r",(r.tie?"T":"")+(r.rk||"")));var nn=el("span","n",r.name);nn.setAttribute("data-pl",r.name);nn.style.cursor="pointer";e.appendChild(nn);
  e.appendChild(el("span","th","thru "+r.thru));e.appendChild(el("span","v"+(r.sc<0?" u":r.sc>0?" o":""),fmt(r.sc)));l.appendChild(e)})}
};

(function(){var cs=document.currentScript,base=cs&&cs.src?cs.src.replace(/[^\/]*(\?.*)?$/,"")+"stats/":"stats/",st=0,mdl=null;
function ld(a,cb){var i=0;(function n(){if(i>=a.length)return cb();var s=document.createElement("script");s.src=base+a[i++]+"?v=116";s.onload=n;s.onerror=function(){st=0};document.head.appendChild(s)})()}
function go(name){var f=function(){window.HBStats.load().then(function(m){mdl=m;window.HBProfile.open(m,name,{base:"",statsUrl:"",board:function(){}})}).catch(function(){})};
 if(window.HBProfile&&window.HBStats)return f();if(st)return;st=1;ld(["hbdata.js","hbstats.js","hbusers.js","hbprofile.js"],function(){st=0;f()})}
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-pl]");if(t){e.preventDefault();go(t.getAttribute("data-pl"))}},false)})();
})();
