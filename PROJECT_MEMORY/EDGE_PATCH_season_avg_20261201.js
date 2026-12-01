/* SUPERSEDED 2026-12-01 15:00 PT for the season block: hbnf-edge now calls HBSeason (mc_v3/site/stats/hbseason.js); the computation below is only the live fallback. See EDGE_PATCH_db_proxy_20261201.js and DB_OUTAGE_RUNBOOK.md. */
/* Season standings rank by average strokes to par per round, minimum rounds to qualify (decision 2026-11-21, confirmed 2026-12-01). All or nothing. */
function __hbAvg(x){var s=x,ok=true;
function rep(a,b){var i=s.indexOf(a);if(i<0||s.indexOf(a,i+a.length)>=0){ok=false;return}s=s.slice(0,i)+b+s.slice(i+a.length)}
rep('var season=Object.keys(tot).map(function(n){return tot[n]}).sort(function(a,b){return a.rel-b.rel||b.rds-a.rds||a.name.localeCompare(b.name)});\n var rk=0,pv=null;season.forEach(function(p,ix){if(pv===null||p.rel!==pv)rk=ix+1;p.rank=rk;pv=p.rel;p.avg=p.rds?p.rel/p.rds:0});',
'var __mn=Math.max(3,Math.ceil(rounds.length*2/5));var season=Object.keys(tot).map(function(n){var o=tot[n];o.avg=o.rds?o.rel/o.rds:0;o.min=__mn;o.q=o.rds>=__mn;return o}).sort(function(a,b){return (b.q-a.q)||(a.avg-b.avg)||b.rds-a.rds||a.name.localeCompare(b.name)});\n var rk=0,pv=null;season.forEach(function(p,ix){if(!p.q){p.rank="";return}if(pv===null||Math.abs(p.avg-pv)>1e-9)rk=ix+1;p.rank=rk;pv=p.avg});');
rep('function seasonHtml(m){','function __fa(v){v=Math.round(v*100)/100;return v===0?"E":(v<0?"\\u2212":"+")+Math.abs(v).toFixed(2)}\nfunction __fr(v){return v===0?"E":(v<0?"\\u2212":"+")+Math.abs(v)}\nfunction seasonHtml(m){');
rep('h+=HBBoard.head("Player","Par","Rounds");','h+=HBBoard.head("Player","Avg","Rounds");');
rep('var p=s[i],tie=(i>0&&s[i-1].rank===p.rank)||(i<s.length-1&&s[i+1].rank===p.rank);','var p=s[i],tie=p.q&&((i>0&&s[i-1].q&&s[i-1].rank===p.rank)||(i<s.length-1&&s[i+1].q&&s[i+1].rank===p.rank));');
rep('sub:"avg "+(p.avg<0?"\u2212":"+")+Math.abs(p.avg).toFixed(1)+" per round"+(p.wins?" \u00b7 "+p.wins+(p.wins===1?" win":" wins"):"")+(window.HBMore?HBMore.trophy(m,p):""),score:p.rel,tone:p.rel<0?"neg":"pos",extra:p.rds,toggle:""',
'sub:"total "+__fr(p.rel)+" \u00b7 "+p.wins+(p.wins===1?" win":" wins")+(window.HBMore?HBMore.trophy(m,p):""),text:__fa(p.avg),tone:p.avg<0?"neg":"pos",extra:p.q?p.rds:p.rds+"/"+p.min,toggle:""');
rep('var h="",n=Math.min(5,m.season.length);for(var i=0;i<n;i++){var p=m.season[i];','var h="",sq=m.season.filter(function(p){return p.q}),n=Math.min(5,sq.length);for(var i=0;i<n;i++){var p=sq[i];');
rep('score:p.rel,tone:p.rel<0?"neg":"pos",scoreStyle:"font-size:19px"','text:__fa(p.avg),tone:p.avg<0?"neg":"pos",scoreStyle:"font-size:19px"');
rep('/avg\\s+(\\S+)\\s+per round[^0-9]*(\\d+)\\s+win/i','/total\\s+(\\S+)\\s+\u00b7\\s+(\\d+)\\s+win/i');
rep('[["Par",pr.textContent,pr.className],["Avg",mm[1],""],','[["Avg",pr.textContent,pr.className],["Total",mm[1],""],');
return ok?s:x}
