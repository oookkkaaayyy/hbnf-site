/* Shared round board: per-player score and holes completed from the UDisc leaderboard. */
(function(){
var API="https://hbnf-udisc-layout.azworker.workers.dev/?board=1&event=";
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e}
function fmt(s){return s==null?"-":s===0?"E":(s>0?"+":"-")+Math.abs(s)}
var B=window.Board={
 get:function(ev,cb){var x=new XMLHttpRequest();x.open("GET",API+encodeURIComponent(ev),true);x.timeout=15000;
  x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}cb(d&&d.rows?d:null)};x.onerror=x.ontimeout=function(){cb(null)};x.send()},
 fill:function(l,rows){rows.forEach(function(r){var e=el("div","e");e.appendChild(el("span","r",(r.tie?"T":"")+(r.rk||"")));e.appendChild(el("span","n",r.name));
  e.appendChild(el("span","th","thru "+r.thru));e.appendChild(el("span","v"+(r.sc<0?" u":r.sc>0?" o":""),fmt(r.sc)));l.appendChild(e)})}
};
})();
