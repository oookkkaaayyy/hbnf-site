/* HBNF stats engine: one profile per player from Glow, Skins, bag tags and Arcade.
   Pure functions on the league_state JSON (same rules as the HBNF site) plus the arcade aggregates.
   Works in the browser (window.HBStats) and in Node (module.exports) for testing. */
(function(root){
"use strict";
var D=(root.HBDATA)||(typeof require!=="undefined"?require("./hbdata.js"):{});
var LEG=D.legacy||{payouts:{},wins:{},events:[]},SEED=D.seed||{},REMOVED=new Set(D.removed||[]);
var SB={url:"https://hbnightflyers.com/_sb",key:"sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC"};
var GAMES=[["snake","Snake"],["pong","Pong"],["breakout","Breakout"],["tetris","Tetris"],["flappy","Flappy"],["invaders","Invaders"],["frogger","Frogger"],["maze","Night Maze"],["racer","Grand Prix"],["four","Connect Four"],["dino","Dino Run"],["tron","Tron"],["hockey","Air Hockey"],["putt","Putting"],["lander","Lunar Lander"]];
var UNIT={snake:"apples",pong:"points",breakout:"bricks",tetris:"points",flappy:"pipes",invaders:"points",frogger:"points",maze:"points",racer:"points",four:"wins",dino:"cacti",tron:"rounds",hockey:"goals",putt:"putts",lander:"points"};
var ENTRY_POT=7; // per player: $10 entry less $3 to the ace pot

function ak(n){return String(n||"").trim().toLowerCase().replace(/\s+/g," ")}
function round1(v){return Math.round(v*10)/10}
function round2(v){return Math.round(v*100)/100}
function mean(a){return a.length?a.reduce(function(s,x){return s+x},0)/a.length:null}
function sd(a){if(a.length<2)return null;var m=mean(a);return Math.sqrt(a.reduce(function(s,x){return s+(x-m)*(x-m)},0)/(a.length-1))}

/* ---------- identity ---------- */
/* names: the shared resolver (board.js, database function hbnf_league_names); identity in Node tests */
function makeCanon(){var N=root.HBBoard&&root.HBBoard.names;return function(name){return N?N.get(name):String(name||"").trim().replace(/\s+/g," ")}}
function resolved(state,arc){
 if(typeof document==="undefined")return Promise.resolve();
 return new Promise(function(ok){function go(){if(!root.HBBoard)return ok();var extra=Object.keys(LEG.payouts||{}).concat(Object.keys(LEG.wins||{}));
  (LEG.events||[]).forEach(function(ev){(ev.winners||[]).forEach(function(w){extra.push(w.name)})});Object.keys(SEED).forEach(function(d){SEED[d].forEach(function(r){extra=extra.concat(r.partners)})});
  ((arc&&arc.players)||[]).forEach(function(p){extra.push(p.hbnf_name)});root.HBBoard.names.prime(root.HBBoard.names.collect(state,extra),ok)}
  if(root.HBBoard)return go();var s=document.createElement("script");s.src="https://hbnightflyers.com/hbboard.js";s.onload=s.onerror=go;document.head.appendChild(s)})}

/* ---------- Glow ---------- */
function scoreArr(p){if(!p)return[];var c=[p.scores,p.holeScores,p.scorecard,p.holes];for(var i=0;i<c.length;i++){var x=c[i];if(Array.isArray(x))return Array.from({length:18},function(_,k){return String(x[k]==null?"":x[k])});if(x&&typeof x==="object")return Array.from({length:18},function(_,k){var v=x[String(k+1)];if(v==null)v=x[k];return String(v==null?"":v)})}return[]}
function hasScore(a){return a.some(function(v){return String(v||"").trim()!==""})}
function partsOf(p,canon){var a=[];if(p&&Array.isArray(p.partners))a=p.partners;if(p&&("partner1" in p||"partner2" in p))a=[p.partner1,p.partner2];if(!a.length)a=String(p&&p.name||"").split("/");var seen={},out=[];a.map(canon).filter(Boolean).forEach(function(n){var k=ak(n);if(!seen[k]){seen[k]=1;out.push(n)}});return out}
function liveRows(w,canon){
 var byId={},ents=[];
 ((w&&w.players)||[]).forEach(function(p){if(hasScore(scoreArr(p))){ents.push(p);if(p&&p.id)byId[p.id]=1}});
 ((w&&w.cards)||[]).forEach(function(c){((c&&c.players)||[]).forEach(function(p){if(p&&p.id&&byId[p.id])return;if(hasScore(scoreArr(p)))ents.push(p)})});
 return ents.map(function(p){var sc=scoreArr(p);return{id:p&&p.id,partners:partsOf(p,canon),scores:sc,total:sc.reduce(function(a,b){return a+(Number(b)||0)},0),removed:!!p.removed}}).filter(function(r){return r.partners.length&&hasScore(r.scores)&&!r.removed})}
function parFor(w,i){var v=String(((w&&w.scorecardText&&w.scorecardText.holePars)||{})[String(i+1)]||"").trim();var n=Number(v);return v===""||!n?3:n}
function ranksOf(rows,key){var s=rows.slice().sort(function(a,b){return a[key]-b[key]});rows.forEach(function(r){r.place=1+rows.filter(function(o){return o[key]<r[key]}).length});return rows}

var HISTWIN={"2026-01-20":["Andrew","Matt"],"2026-03-03":["Ben","Dylan"]};
function histWin(d,rows){var hw=HISTWIN[d];if(!hw)return;var tw=rows.filter(function(r){return r.win&&!r.extra});if(tw.length<2)return;var m=tw.filter(function(r){return hw.every(function(n){return r.partners.indexOf(n)>=0})});if(m.length!==1)return;tw.forEach(function(r){if(r!==m[0]){r.win=false;r.place=2}})}
function buildGlow(state,canon){
 var weeks=(state&&state.glow&&state.glow.weeks)||{},rounds=[],hist=(state&&state.glow&&state.glow.trophyHistory)||{};
 var dates=new Set(Object.keys(weeks).concat(Object.keys(SEED)));
 Array.from(dates).sort().forEach(function(d){
  var w=weeks[d]||null,rows=w?liveRows(w,canon):[];
  if(rows.length){
   var pars=[];for(var i=0;i<18;i++)pars.push(parFor(w,i));
   rows.forEach(function(r){var played=0,par=0;r.scores.forEach(function(v,i){if(String(v||"").trim()!==""){played++;par+=pars[i]}});r.holes=played;r.rel=r.total-par;var __u=null;try{((((w.udiscSync||{}).latest||{}).rows)||[]).forEach(function(q){if(__u===null&&q.glowTeamId&&r.id&&q.glowTeamId===r.id&&typeof q.relativeScore==="number")__u=q.relativeScore})}catch(e){}if(__u!==null)r.rel=__u});
   if(SEED[d]){var sm={};SEED[d].forEach(function(r){sm[r.partners.map(canon).sort().join("|")]=r});var used={};rows.forEach(function(r){var k=r.partners.slice().sort().join("|"),q=sm[k];if(q){r.total=q.raw;r.rel=q.rel;used[k]=1}});Object.keys(sm).forEach(function(k){if(!used[k])rows.push({partners:sm[k].partners.map(canon),total:sm[k].raw,rel:sm[k].rel,scores:null,holes:0,extra:true})})}
   ranksOf(rows,"rel");
   var best=Math.min.apply(null,rows.filter(function(r){return !r.extra}).map(function(r){return r.total}));rows.forEach(function(r){r.win=!r.extra&&r.total===best});histWin(d,rows);
   var tbk=w.tiebreakerWinner;if(tbk){var tw=rows.filter(function(r){return r.win});if(tw.length>1&&tw.some(function(r){return r.id===tbk})){tw.forEach(function(r){if(r.id!==tbk){r.win=false;r.place=2}})}}
   var pc=rows.reduce(function(s,r){return s+r.partners.length},0);
   rounds.push({date:d,src:"live",legacy:d<="2026-03-03",rows:rows,pars:pars,players:pc,ace:String(w.aceWinner||"").split(",").map(canon).filter(Boolean),locked:!!w.scoresLocked,eventId:w.eventId||""});
  }else if(SEED[d]){
   var sr=SEED[d].map(function(r){return{partners:r.partners.map(canon),total:r.raw,rel:r.rel,scores:null}});
   ranksOf(sr,"rel");var bt=Math.min.apply(null,sr.map(function(r){return r.total}));sr.forEach(function(r){r.win=r.total===bt});histWin(d,sr);
   rounds.push({date:d,src:"seed",legacy:d<="2026-03-03",rows:sr,players:sr.reduce(function(s,r){return s+r.partners.length},0),ace:[]});
  }else if(hist[d]&&String(d).slice(0,4)==="2026"&&!REMOVED.has(d)){
   var hr=hist[d].map(function(r){return{partners:(r.partners||[]).map(canon),total:Number(r.raw)||0,rel:Number(r.rel)||0,scores:null}}).filter(function(r){return r.partners.length});
   if(hr.length){ranksOf(hr,"rel");var b2=Math.min.apply(null,hr.map(function(r){return r.total}));hr.forEach(function(r){r.win=r.total===b2});histWin(d,hr);rounds.push({date:d,src:"seed",rows:hr,players:hr.reduce(function(s,r){return s+r.partners.length},0),ace:[]})}}
 });
 return rounds}

function emptyGlow(){return{rounds:0,live:0,wins:0,podiums:0,places:[],totalRel:0,rels:[],raws:[],bestRaw:null,worstRaw:null,bestRel:null,worstRel:null,money:0,aces:0,dates:[],
 holes:0,birdies:0,pars:0,bogeys:0,doubles:0,eagles:0,holeAces:0,sumRel:0,byHole:{},streakB:0,streakPar:0,bounce:{n:0,d:0},front:[],back:[],close:[],par4:{n:0,rel:0},par3:{n:0,rel:0},partners:{},history:[],legacyWins:0,legacyMoney:0,trophyRel:0,trophyRounds:0}}

function glowStats(state,canon,rounds){
 var P={};function G(n){if(!P[n])P[n]=emptyGlow();return P[n]}
 // legacy 2025 events (wins + payouts only)
 var legWins=LEG.wins||{},legPay=LEG.payouts||{};
 Object.keys(legPay).forEach(function(n){var c=canon(n),g=G(c);g.legacyWins+=Number(legWins[n]||0);g.legacyMoney+=Number(legPay[n]||0)});
 (LEG.events||[]).forEach(function(ev){(ev.winners||[]).forEach(function(w){var g=G(canon(w.name));g.legacyEvents=(g.legacyEvents||0)+1})});
 rounds.forEach(function(r){
  var winTeams=r.rows.filter(function(x){return x.win}),winners=[];winTeams.forEach(function(x){x.partners.forEach(function(p){winners.push(p)})});
  var pool=(r.src==="live"&&!r.legacy)?r.players*ENTRY_POT:0,share=winners.length?pool/winners.length:0;
  r.rows.forEach(function(row){
   row.partners.forEach(function(name){
    var g=G(name);g.rounds++;g.dates.push(r.date);g.wins+=(row.win&&!r.legacy)?1:0;g.podiums+=row.place<=3?1:0;g.places.push(row.place);g.rels.push(row.rel);g.raws.push(row.total);g.totalRel+=row.rel;
    if(g.bestRaw==null||row.total<g.bestRaw)g.bestRaw=row.total;if(g.worstRaw==null||row.total>g.worstRaw)g.worstRaw=row.total;
    if(g.bestRel==null||row.rel<g.bestRel)g.bestRel=row.rel;if(g.worstRel==null||row.rel>g.worstRel)g.worstRel=row.rel;
    if(row.win&&!r.legacy)g.money+=share;
    var pt=row.partners.filter(function(o){return o!==name});
    pt.forEach(function(o){var q=g.partners[o]||(g.partners[o]={rounds:0,wins:0,rel:0});q.rounds++;q.wins+=row.win?1:0;q.rel+=row.rel});
    var h={date:r.date,place:row.place,of:r.rows.length,total:row.total,rel:row.rel,win:row.win,partner:pt.join(" / "),src:r.src,scores:row.scores||null,pars:r.pars||null,eventId:r.eventId||"",pay:(row.win&&!r.legacy)?share:0,legacy:!!r.legacy};g.history.push(h);
    if(row.scores){g.live++;
     var pr=0,run=0,runPar=0,prevBad=false;
     row.scores.forEach(function(v,i){v=String(v||"").trim();if(v==="")return;var s=Number(v);if(!s)return;var par=r.pars[i],d=s-par;
      g.holes++;g.sumRel+=d;var bh=g.byHole[i+1]||(g.byHole[i+1]={n:0,rel:0,b:0,p:0,o:0});bh.n++;bh.rel+=d;
      if(s===1&&par>1)g.holeAces++;
      if(d<=-2)g.eagles++;
      if(d<0){g.birdies++;bh.b++;run++}else run=0;
      if(d===0){g.pars++;bh.p++}else if(d===1){g.bogeys++;bh.o++}else if(d>=2){g.doubles++;bh.o++}
      if(d<=0)runPar++;else runPar=0;
      if(run>g.streakB)g.streakB=run;if(runPar>g.streakPar)g.streakPar=runPar;
      if(prevBad){g.bounce.d++;if(d<0)g.bounce.n++}prevBad=d>=1;
      (i<9?g.front:(i>=15?g.close:g.back)).push(d);if(i>=9&&i<15&&false)0;
      if(i>=9&&i<18&&i<15)0;
      (par>=4?g.par4:g.par3).n++;(par>=4?g.par4:g.par3).rel+=d});
    }
   })});
  r.ace.forEach(function(n){G(n).aces++});
 });
 return P}

/* ---------- Skins (Tuesday) ---------- */
function pLines(t){return String(t||"").split("\n").map(function(s){return s.trim()}).filter(Boolean)}
function pTeams(t,id){return pLines(t).map(function(line,i){var parts=line.split("/").map(function(s){return s.trim()}).filter(Boolean);return{id:id+"_team_"+i,name:parts.length>1?parts.join(" / "):line,players:parts.length?parts:[line]}})}
function sCards(round,type){var f=type==="front"?"playersText":"teamsText";var cards=Array.isArray(round&&round.cards)&&round.cards.length?round.cards:null;if(!cards){var o={id:"card_1",name:"Card 1",winners:(round&&round.winners)||{}};o[f]=String((round&&round[f])||"");cards=[o]}return cards.map(function(c,i){var o={id:c.id||("card_"+(i+1)),name:c.name||("Card "+(i+1)),winners:(c.winners&&typeof c.winners==="object")?c.winners:{}};o[f]=String(c[f]||"");return o})}
function sRows(card,type){return type==="front"?pLines(card.playersText).map(function(n,i){return{id:card.id+"_p_"+i,name:n,players:[n]}}):pTeams(card.teamsText,card.id)}
function sWinner(w,rows,type){w=String(w||"");if(!w)return null;var r=rows.find(function(x){return x.id===w});if(r)return r.id;if(type==="front"){r=rows.find(function(x){return x.name===w});if(r)return r.id}else{var lg=/^team_(\d+)$/.exec(w);if(lg&&rows[Number(lg[1])])return rows[Number(lg[1])].id;r=rows.find(function(x){return x.name===w});if(r)return r.id}return null}
function calcCard(card,type,start){
 var rows=sRows(card,type),count=rows.reduce(function(a,r){return a+(r.players?r.players.length:1)},0),totals={},counts={},holes=[];rows.forEach(function(r){totals[r.id]=0;counts[r.id]=0});
 var carry=1;
 for(var i=0;i<9;i++){var key=String(start+i),wid=sWinner((card.winners||{})[key],rows,type),row=rows.find(function(r){return r.id===wid});
  if(row){var val=carry*Math.max(count-(row.players?row.players.length:1),0);totals[wid]+=val;counts[wid]+=carry;holes.push({hole:start+i,id:wid,skins:carry,value:val});carry=1}else carry++}
 var tb=sWinner((card.winners||{}).tb,rows,type),tr=rows.find(function(r){return r.id===tb});
 if(tr&&carry>1){var sk=carry-1,v=sk*Math.max(count-(tr.players?tr.players.length:1),0);totals[tb]+=v;counts[tb]+=sk;holes.push({hole:"TB",id:tb,skins:sk,value:v})}
 return{rows:rows,totals:totals,counts:counts,count:count,holes:holes}}
function emptySkins(){return{events:0,skins:0,front:0,back:0,payout:0,acePayout:0,aceWins:0,bigCarry:0,bestWeek:0,weeksWithSkin:0,dates:[],history:[],dry:0,curDry:0,maxDry:0,tbWins:0}}
function skinsStats(state,canon){
 var S={},acePot=0,weeks=(state&&state.skins&&state.skins.weeks)||{};
 function G(n){if(!S[n])S[n]=emptySkins();return S[n]}
 Object.keys(weeks).sort().forEach(function(k){
  var w=weeks[k]||{},front=w.front||{},back=w.back||{},wk={};
  function wkp(n){return wk[n]||(wk[n]={sk:0,pay:0,ace:0,f:0,b:0})}
  var fc=sCards(front,"front"),bc=sCards(back,"back"),fcount=0,bcount=0;
  fc.forEach(function(card){var cc=calcCard(card,"front",1);fcount+=cc.count;cc.rows.forEach(function(r){wkp(canon(r.name))});
   cc.holes.forEach(function(h){var row=cc.rows.find(function(r){return r.id===h.id});if(!row)return;var n=canon(row.name),g=G(n);if(h.skins>1)g.bigCarry++;if(h.hole==="TB")g.tbWins++;wkp(n).sk+=h.skins;wkp(n).f+=h.skins;wkp(n).pay+=h.value;(wkp(n).h=wkp(n).h||[]).push({n:"F",hole:h.hole,skins:h.skins,v:h.value})});});
  if(fcount)acePot+=fcount;
  var fa=String(front.aceWinner||"").trim();if(fa&&fcount){var names=fa.split("/").map(canon).filter(Boolean),sh=names.length?acePot/names.length:0;names.forEach(function(n){wkp(n).ace+=sh;wkp(n).pay+=sh;G(n).aceWins++});acePot=0}
  bc.forEach(function(card){var cc=calcCard(card,"back",10);bcount+=cc.count;cc.rows.forEach(function(t){t.players.forEach(function(p){wkp(canon(p))})});
   cc.holes.forEach(function(h){var team=cc.rows.find(function(t){return t.id===h.id});if(!team)return;var seen={};var pl=team.players.map(canon).filter(function(p){if(seen[p])return false;seen[p]=1;return true});pl.forEach(function(p){var g=G(p);if(h.skins>1)g.bigCarry++;if(h.hole==="TB")g.tbWins++;var q=wkp(p);q.sk+=h.skins;q.b+=h.skins;(q.h=q.h||[]).push({n:"B",hole:h.hole,skins:h.skins,v:h.value/(pl.length||1)});q.pay+=h.value/(pl.length||1)})})});
  if(bcount)acePot+=bcount;
  var ba=String(back.aceWinner||"").trim();if(ba&&bcount){var nm=ba.split("/").map(canon).filter(Boolean),sh2=nm.length?acePot/nm.length:0;nm.forEach(function(n){wkp(n).ace+=sh2;wkp(n).pay+=sh2;G(n).aceWins++});acePot=0}
  Object.keys(wk).forEach(function(n){var g=G(n),q=wk[n];g.events++;g.skins+=q.sk;g.front+=q.f;g.back+=q.b;g.payout+=q.pay;g.acePayout+=q.ace;g.dates.push(k);if(q.sk>0){g.weeksWithSkin++;g.curDry=0}else{g.curDry++;if(g.curDry>g.maxDry)g.maxDry=g.curDry}if(q.sk>g.bestWeek)g.bestWeek=q.sk;g.history.push({date:k,skins:q.sk,front:q.f,back:q.b,payout:round2(q.pay),ace:round2(q.ace),holes:q.h||[]})});
 });
 return{players:S,acePot:acePot}}

/* ---------- Arcade ---------- */
var MODES={snake:{solo:"Solo",vs:"2 players"},pong:{cpu:"Vs CPU",vs:"2 players"},breakout:{solo:"Solo",vs:"Duo"},tetris:{solo:"Solo",vs:"2 players"},flappy:{solo:"Solo",vs:"2 players"},invaders:{solo:"Solo",vs:"2 players"},frogger:{solo:"Solo"},maze:{solo:"Solo"},racer:{solo:"Solo"},four:{cpu:"Vs CPU",vs:"2 players"},dino:{solo:"Solo"},tron:{cpu:"Vs CPU",vs:"2 players"},hockey:{cpu:"Vs CPU",vs:"2 players"},putt:{solo:"Solo",vs:"2 players"},lander:{solo:"Solo"}};
function arcadeStats(arc,canon){
 var out={},byId={};
 (arc&&arc.players||[]).forEach(function(p){var key=p.hbnf_name?canon(p.hbnf_name):("arc:"+p.name);byId[p.id]={key:key,name:p.name,status:p.status,hbnf:p.hbnf_name};});
 (arc&&arc.agg||[]).forEach(function(a){var m=byId[a.pid];if(!m)return;var A=out[m.key]||(out[m.key]={games:{},names:{},plays:0,dur:0,wins:0,losses:0,last:null});A.names[m.name]=1;
  if(a.mode==='practice'){A.practice=A.practice||{plays:0,dur:0};A.practice.plays+=+a.plays;A.practice.dur+=+a.dur;A.dur+=+a.dur;if(!A.last||a.last_at>A.last)A.last=a.last_at;return}
  var g=A.games[a.game]||(A.games[a.game]={});var cur=g[a.mode];
  if(!cur){g[a.mode]={plays:+a.plays,best:+a.best,sum:+a.sum,wins:+a.wins,losses:+a.losses,draws:+a.draws,pts_against:+a.pts_against,dur:+a.dur,last_at:a.last_at,best_at:a.best_at,streak:+a.streak,streak_now:+a.streak_now,extra_best:a.extra_best,last_score:a.last_score}}
  else{cur.plays+=+a.plays;cur.sum+=+a.sum;cur.wins+=+a.wins;cur.losses+=+a.losses;cur.draws+=+a.draws;cur.pts_against+=+a.pts_against;cur.dur+=+a.dur;if(+a.best>cur.best){cur.best=+a.best;cur.best_at=a.best_at}if(a.last_at>cur.last_at){cur.last_at=a.last_at;cur.last_score=a.last_score}cur.streak=Math.max(cur.streak,+a.streak);if(a.extra_best!=null)cur.extra_best=Math.max(cur.extra_best||0,a.extra_best)}
  A.plays+=+a.plays;A.dur+=+a.dur;A.wins+=+a.wins;A.losses+=+a.losses;if(!A.last||a.last_at>A.last)A.last=a.last_at});
 return{byKey:out,players:byId}}

/* ---------- Profiles ---------- */
function build(state,arc,opts){
 opts=opts||{};var canon=makeCanon(state);
 var rounds=buildGlow(state,canon),gl=glowStats(state,canon,rounds),sk=skinsStats(state,canon),ar=arcadeStats(arc,canon);
 // tags
 var tags={};(((state&&state.bagTags&&state.bagTags.players)||[])).forEach(function(t){if(t&&t.name)tags[canon(t.name)]=Number(t.tag)});
 // trophy (2026 season) exactly like the site
 var trophy=trophyRace(state,canon,rounds);
 var keys=new Set(Object.keys(gl).concat(Object.keys(sk.players),Object.keys(tags),Object.keys(ar.byKey)));
 var legPlayers=new Set();Object.keys(LEG.payouts||{}).forEach(function(n){legPlayers.add(canon(n))});
 var profiles={};
 keys.forEach(function(key){
  var g=gl[key]||emptyGlow(),s=sk.players[key]||emptySkins(),a=ar.byKey[key]||null;
  var isArcOnly=key.indexOf("arc:")===0;
  var p={key:key,name:isArcOnly?key.slice(4):key,arcadeOnly:isArcOnly,tag:tags[key]==null?null:tags[key],glow:finishGlow(g,trophy[key]),skins:finishSkins(s),arcade:a};
  profiles[key]=p});
 var model={profiles:profiles,rounds:rounds,acePots:{skins:sk.acePot},trophy:trophy,generated:Date.now(),canon:canon,arcadePlayers:ar.players};
 model.stats=makeStats(model);
 return model}

function trophyRace(state,canon,rounds){
 /* single source: HBSeason (stats/hbseason.js); the loop below is only a fallback if that file did not load */
 if(root.HBSeason){var HT={};root.HBSeason.season(root.HBSeason.rounds((state&&state.glow)||{},{canon:canon})).forEach(function(p){HT[p.name]={rel:p.rel,raw:p.raw,rounds:p.rds,avg:p.avg,q:p.q,min:p.min,rank:p.rank,tie:p.tie}});return HT}
 var T={},seen={};function add(n,rel,raw){if(!T[n])T[n]={rel:0,raw:0,rounds:0};T[n].rel+=rel;T[n].raw+=raw;T[n].rounds++}
 // seed dates (authoritative) and live-scored dates not in the seed; archived history for the rest.
 var weeks=(state&&state.glow&&state.glow.weeks)||{};
 rounds.forEach(function(r){if(String(r.date).slice(0,4)!=="2026"||REMOVED.has(r.date))return;seen[r.date]=1;r.rows.forEach(function(row){row.partners.forEach(function(n){add(n,row.rel,row.total)})})});
 /* season rule: average vs par per round; qualify at max(3, ceil(40% of season rounds)) rounds */
 var mn=Math.max(3,Math.ceil(Object.keys(seen).length*2/5));Object.keys(T).forEach(function(n){var o=T[n];o.avg=o.rounds?o.rel/o.rounds:0;o.q=o.rounds>=mn;o.min=mn});
 return T}

function finishGlow(g,tr){
 var o=g;o.trophyRel=tr?tr.rel:0;o.trophyRounds=tr?tr.rounds:0;o.trophyAvg=tr?tr.avg:null;o.trophyQ=!!(tr&&tr.q);o.trophyMin=tr?tr.min:null;
 o.totalRounds=o.rounds+(o.legacyEvents||0);
 o.avgPlace=o.places.length?mean(o.places):null;o.bestPlace=o.places.length?Math.min.apply(null,o.places):null;
 o.avgRel=o.rels.length?mean(o.rels):null;o.avgRaw=o.raws.length?mean(o.raws):null;o.sdRel=sd(o.rels);
 o.winRate=o.rounds?(o.wins+o.legacyWins)/o.rounds:null;o.podiumRate=o.rounds?o.podiums/o.rounds:null;
 o.totalWins=o.wins+o.legacyWins;o.totalMoney=o.money+o.legacyMoney;
 var h=o.holes;o.birdieRate=h?o.birdies/h:null;o.parRate=h?o.pars/h:null;o.bogeyRate=h?o.bogeys/h:null;o.doubleRate=h?o.doubles/h:null;o.parOrBetter=h?(o.birdies+o.pars)/h:null;o.relPerHole=h?o.sumRel/h:null;
 o.bounceRate=o.bounce.d?o.bounce.n/o.bounce.d:null;
 o.frontAvg=o.front.length?mean(o.front)*9:null;o.closeAvg=o.close.length?mean(o.close):null;
 o.par3Avg=o.par3.n?o.par3.rel/o.par3.n:null;o.par4Avg=o.par4.n?o.par4.rel/o.par4.n:null;
 var best=null,worst=null;Object.keys(o.byHole).forEach(function(k){var b=o.byHole[k];if(b.n<2)return;var v=b.rel/b.n;if(best==null||v<best.v)best={hole:+k,v:v};if(worst==null||v>worst.v)worst={hole:+k,v:v}});
 o.bestHole=best;o.worstHole=worst;
 // recent form: last 4 rounds vs career
 var rr=o.rels.slice(-4);o.formRel=rr.length>=2?mean(rr):null;o.formDelta=(o.formRel!=null&&o.avgRel!=null)?o.formRel-o.avgRel:null;
 // partner highlights
 var ps=Object.keys(o.partners).map(function(n){var q=o.partners[n];return{name:n,rounds:q.rounds,wins:q.wins,avgRel:q.rel/q.rounds}});
 o.partnerList=ps.sort(function(a,b){return b.rounds-a.rounds||a.avgRel-b.avgRel});
 var fil=ps.filter(function(x){return x.rounds>=2});o.bestPartner=fil.length?fil.slice().sort(function(a,b){return a.avgRel-b.avgRel})[0]:null;o.topPartner=ps.length?o.partnerList[0]:null;
 o.history.sort(function(a,b){return a.date<b.date?1:-1});
 // attendance streak (consecutive glow dates attended)
 return o}
function finishSkins(s){var o=s;o.skinsPerEvent=o.events?o.skins/o.events:null;o.winRate=o.events?o.weeksWithSkin/o.events:null;o.payPerEvent=o.events?o.payout/o.events:null;o.history.sort(function(a,b){return a.date<b.date?1:-1});return o}

/* ---------- Stat registry: every stat links to a leaderboard ---------- */
function fmtInt(v){return String(Math.round(v))}
function fmtRel(v){v=Math.round(v*10)/10;return v===0?"E":(v>0?"+"+v:String(v))}
function fmtRel2(v){v=Math.round(v*100)/100;return v===0?"E":(v>0?"+":"\u2212")+Math.abs(v).toFixed(2)}
function fmtPct(v){return Math.round(v*100)+"%"}
function fmt1(v){return (Math.round(v*10)/10).toFixed(1)}
function fmt2(v){return (Math.round(v*100)/100).toFixed(2)}
function money(v){return "$"+(Math.round(v*100)/100).toFixed(2).replace(/\.00$/,"")}
function dur(v){v=Math.round(v);if(v<60)return v+"s";var m=Math.floor(v/60);if(m<60)return m+"m";return Math.floor(m/60)+"h "+(m%60)+"m"}
function makeStats(model){
 var S=[];
 function add(id,group,label,get,o){o=o||{};S.push({id:id,group:group,label:label,get:get,fmt:o.fmt||fmtInt,dir:o.dir||"desc",min:o.min||null,hint:o.hint||"",sub:o.sub||"",unit:o.unit||""})}
 var gl=function(f){return function(p){return p.glow.rounds||p.glow.legacyWins?f(p.glow,p):null}};
 var glr=function(n,f){return function(p){return p.glow.rounds>=n?f(p.glow,p):null}};
 var gh=function(n,f){return function(p){return p.glow.holes>=n?f(p.glow,p):null}};
 // Glow: results
 add("glow_wins","Glow","Wins",function(p){var g=p.glow;return g.totalWins||g.rounds?g.totalWins:null},{hint:"Rounds won (ties count), including 2025",sub:"Results"});
 add("glow_rounds","Glow","Rounds played",function(p){var g=p.glow;return g.totalRounds>0?g.totalRounds:null},{sub:"Results"});
 add("glow_winrate","Glow","Win rate",glr(3,function(g){return g.winRate}),{fmt:fmtPct,hint:"Min 3 rounds with scores",sub:"Results"});
 add("glow_podiums","Glow","Podium finishes",function(p){return p.glow.rounds?p.glow.podiums:null},{hint:"Top 3 finishes",sub:"Results"});
 add("glow_podiumrate","Glow","Podium rate",glr(3,function(g){return g.podiumRate}),{fmt:fmtPct,hint:"Min 3 rounds",sub:"Results"});
 add("glow_avgplace","Glow","Average finish",glr(3,function(g){return g.avgPlace}),{fmt:fmt1,dir:"asc",hint:"Lower is better. Min 3 rounds",sub:"Results"});
 add("glow_bestplace","Glow","Best finish",function(p){return p.glow.bestPlace},{dir:"asc",sub:"Results"});
 add("glow_money","Glow","Winnings",function(p){var g=p.glow;return g.totalMoney>0?g.totalMoney:null},{fmt:money,hint:"Prize money, 2025 and later",sub:"Results"});
 add("glow_aces","Glow","Aces",function(p){return p.glow.aces+p.glow.holeAces>0?p.glow.aces+p.glow.holeAces:null},{sub:"Results",hint:"Ace pot wins and holes in one"});
 add("glow_trophy","Glow","Trophy race",function(p){return p.glow.trophyRounds&&p.glow.trophyQ?p.glow.trophyAvg:null},{fmt:fmtRel2,dir:"asc",hint:"Average vs par per round this season. Minimum 40% of the season's rounds (at least 3)",sub:"Results"});
 // scoring
 add("glow_avgrel","Glow","Average vs par",glr(3,function(g){return g.avgRel}),{fmt:fmtRel,dir:"asc",hint:"Per round, min 3 rounds",sub:"Scoring"});
 add("glow_bestrel","Glow","Best round vs par",function(p){return p.glow.bestRel},{fmt:fmtRel,dir:"asc",sub:"Scoring"});
 add("glow_birdiesround","Glow","Birdies per round",gh(36,function(g){return g.birdies*18/g.holes}),{fmt:fmt1,hint:"Min 2 scored rounds",sub:"Scoring"});
 add("glow_avgraw","Glow","Average strokes",glr(3,function(g){return g.avgRaw}),{fmt:fmt1,dir:"asc",sub:"Scoring"});
 add("glow_consistency","Glow","Consistency",glr(4,function(g){return g.sdRel}),{fmt:fmt2,dir:"asc",hint:"Spread of round scores. Lower is steadier. Min 4 rounds",sub:"Scoring"});
 add("glow_form","Glow","Recent form",glr(4,function(g){return g.formRel}),{fmt:fmtRel,dir:"asc",hint:"Average vs par, last 4 rounds",sub:"Scoring"});
 // holes
 add("glow_birdierate","Glow","Birdie rate",gh(36,function(g){return g.birdieRate}),{fmt:fmtPct,hint:"Holes under par. Min 2 scored rounds",sub:"Holes"});
 add("glow_birdies","Glow","Birdies",gh(1,function(g){return g.birdies}),{sub:"Holes"});
 add("glow_parrate","Glow","Par or better",gh(36,function(g){return g.parOrBetter}),{fmt:fmtPct,sub:"Holes"});
 add("glow_bogeyrate","Glow","Bogey avoidance",gh(36,function(g){return 1-g.bogeyRate-g.doubleRate}),{fmt:fmtPct,hint:"Holes without a bogey or worse",sub:"Holes"});
 add("glow_doubles","Glow","Doubles or worse",gh(36,function(g){return g.doubleRate}),{fmt:fmtPct,dir:"asc",sub:"Holes"});
 add("glow_streak","Glow","Longest birdie streak",gh(1,function(g){return g.streakB}),{sub:"Holes"});
 add("glow_parstreak","Glow","Longest par-or-better run",gh(1,function(g){return g.streakPar}),{sub:"Holes"});
 add("glow_bounce","Glow","Bounce-back rate",gh(36,function(g){return g.bounceRate}),{fmt:fmtPct,hint:"Birdies right after a bogey or worse",sub:"Holes"});
 add("glow_relhole","Glow","Strokes vs par per hole",gh(36,function(g){return g.relPerHole}),{fmt:fmt2,dir:"asc",sub:"Holes"});
 add("glow_par3","Glow","Par 3 scoring",gh(36,function(g){return g.par3Avg}),{fmt:fmt2,dir:"asc",sub:"Holes"});
 add("glow_par4","Glow","Par 4 scoring",function(p){return p.glow.par4.n>=6?p.glow.par4Avg:null},{fmt:fmt2,dir:"asc",sub:"Holes"});
 add("glow_close","Glow","Closing holes (16 to 18)",gh(36,function(g){return g.closeAvg}),{fmt:fmt2,dir:"asc",hint:"Average vs par on the last 3 holes",sub:"Holes"});
 // Skins
 var sg=function(f,n){return function(p){return p.skins.events>=(n||1)?f(p.skins,p):null}};
 add("skins_total","Skins","Skins won",sg(function(s){return s.skins}),{sub:"Results"});
 add("skins_pay","Skins","Skins winnings",sg(function(s){return s.payout}),{fmt:money,sub:"Results"});
 add("skins_events","Skins","Events played",sg(function(s){return s.events}),{sub:"Results"});
 add("skins_perevent","Skins","Skins per event",sg(function(s){return s.skinsPerEvent},3),{fmt:fmt2,hint:"Min 3 events",sub:"Results"});
 add("skins_winrate","Skins","Events with a skin",sg(function(s){return s.winRate},3),{fmt:fmtPct,hint:"Min 3 events",sub:"Results"});
 add("skins_best","Skins","Best week",sg(function(s){return s.bestWeek}),{sub:"Results"});
 add("skins_front","Skins","Front 9 skins",sg(function(s){return s.front}),{sub:"Results"});
 add("skins_back","Skins","Back 9 skins",sg(function(s){return s.back}),{sub:"Results"});
 add("skins_carry","Skins","Carryover skins",sg(function(s){return s.bigCarry}),{hint:"Skins won on a carried hole",sub:"Results"});
 add("skins_ace","Skins","Ace pot wins",sg(function(s){return s.aceWins||null}),{sub:"Results"});
 // Arcade
 GAMES.forEach(function(gm){var k=gm[0],n=gm[1];Object.keys(MODES[k]).forEach(function(m){
   var lab=n+(m==="solo"?"":" ("+MODES[k][m]+")");
   var base=function(f){return function(p){var a=p.arcade;var x=a&&a.games[k]&&a.games[k][m];return x?f(x):null}};
   if(m==="solo"){
     add("arc_"+k+"_best","Arcade",n+" high score",base(function(x){return x.best}),{unit:UNIT[k],sub:n,hint:"Best "+UNIT[k]});
     add("arc_"+k+"_avg","Arcade",n+" average",function(p){var x=p.arcade&&p.arcade.games[k]&&p.arcade.games[k].solo;return x&&x.plays>=3?x.sum/x.plays:null},{fmt:fmt1,sub:n,hint:"Min 3 plays"});
     add("arc_"+k+"_plays","Arcade",n+" plays",base(function(x){return x.plays}),{sub:n});
   }else{
     add("arc_"+k+"_"+m+"_wins","Arcade",lab+" wins",base(function(x){return x.wins}),{sub:n});
     add("arc_"+k+"_"+m+"_rate","Arcade",lab+" win rate",function(p){var x=p.arcade&&p.arcade.games[k]&&p.arcade.games[k][m];return x&&x.plays>=3?x.wins/x.plays:null},{fmt:fmtPct,sub:n,hint:"Min 3 games"});
     add("arc_"+k+"_"+m+"_streak","Arcade",lab+" best win streak",base(function(x){return x.streak}),{sub:n});
   }});
 });
 add("arc_plays","Arcade","Games played",function(p){return p.arcade&&p.arcade.plays>0?p.arcade.plays:null},{sub:"Overall",hint:"Ranked rounds"});
 add("arc_practice","Arcade","Practice time",function(p){return p.arcade&&p.arcade.practice?p.arcade.practice.dur:null},{fmt:dur,sub:"Overall",hint:"Practice rounds are not scored"});
 add("arc_time","Arcade","Time played",function(p){return p.arcade?p.arcade.dur:null},{fmt:dur,sub:"Overall"});
 add("arc_wins","Arcade","Total wins",function(p){return p.arcade&&p.arcade.wins>0?p.arcade.wins:null},{sub:"Overall"});
 var by={};S.forEach(function(s){by[s.id]=s});model.statById=by;return S}

/* ranking */
function board(model,statId){
 var st=model.statById[statId];if(!st)return null;var rows=[];
 Object.keys(model.profiles).forEach(function(k){var p=model.profiles[k],v=st.get(p);if(v==null||!isFinite(v))return;rows.push({key:k,name:p.name,v:v,tag:p.tag})});
 var dir=st.dir==="asc"?1:-1;rows.sort(function(a,b){return dir*(a.v-b.v)||a.name.localeCompare(b.name)});
 var prev=null,place=0;rows.forEach(function(r,i){if(r.v!==prev){place=i+1;prev=r.v}r.place=place;r.tie=rows.filter(function(o){return o.v===r.v}).length>1});
 return{stat:st,rows:rows}}
function rankOf(model,statId,key){var b=board(model,statId);if(!b)return null;var r=b.rows.find(function(x){return x.key===key});return r?{place:r.place,tie:r.tie,of:b.rows.length}:null}

/* ---------- Loading ---------- */
function rpc(fn,body,ms){var ctl=typeof AbortController!=="undefined"?new AbortController():null,t=ctl&&setTimeout(function(){ctl.abort()},ms||9000);
 return fetch(SB.url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"},body:JSON.stringify(body||{}),cache:"no-store",signal:ctl?ctl.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw Error("x");return r.json()})}
function getState(){var ctl=typeof AbortController!=="undefined"?new AbortController():null,t,url=SB.url+"/rest/v1/league_state?id=eq.1&select=state_json,updated_at";
 var req=fetch(url,{headers:{apikey:SB.key,Authorization:"Bearer "+SB.key},cache:"no-store",signal:ctl?ctl.signal:undefined});
 /* Promise.race: old iOS has no AbortController */
 var cap=new Promise(function(_,no){t=setTimeout(function(){if(ctl)ctl.abort();no(Error("timeout"))},12000)});
 return Promise.race([req.then(function(r){if(!r.ok)throw Error("x");return r.json()}).then(function(a){clearTimeout(t);return a&&a[0]}),cap])}
var cache={rev:null,state:null};
/* last good copy: stats still open when the database or the internet is down */
var KEEP="hbstats_last";
function saved(){try{return JSON.parse(localStorage.getItem(KEEP)||"null")}catch(e){return null}}
function load(){
 return Promise.all([getState().then(function(r){cache.state=(r&&r.state_json)||cache.state;cache.rev=r&&r.updated_at;return cache.state}),rpc("arcade_agg").catch(function(){return null})]).then(function(a){
  if(!a[0])throw Error("nostate");var old=saved(),ar=a[1]||(old&&old.a)||{players:[],agg:[]};try{localStorage.setItem(KEEP,JSON.stringify({s:a[0],a:ar}))}catch(e){}return resolved(a[0],ar).then(function(){return build(a[0],ar)})}).catch(function(e){var c=saved();if(c&&c.s)return resolved(c.s,c.a).then(function(){return build(c.s,c.a)});throw e})}

var H={build:build,board:board,rankOf:rankOf,load:load,rpc:rpc,GAMES:GAMES,MODES:MODES,UNIT:UNIT,fmt:{int:fmtInt,rel:fmtRel,pct:fmtPct,f1:fmt1,f2:fmt2,money:money,dur:dur},makeCanon:makeCanon};
if(typeof module!=="undefined"&&module.exports)module.exports=H;else root.HBStats=H;
})(typeof window!=="undefined"?window:globalThis);
