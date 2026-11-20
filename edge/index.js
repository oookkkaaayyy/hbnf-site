// hbnf-edge: thin front worker for hbnightflyers.com. Source of truth for what is deployed as "hbnf-edge".
// Calls the untouched live worker "hbnf" (service binding HBNF) and adjusts the HTML it returns:
//  1. embedded mode (framed inside localrootsdg.com): hide the HBNF brand block, slim header
//  2. league page: Ace Pot is no longer a tab; its numbers live in the always-visible status banner
// Every text replacement is skipped (CSS only) if any marker is missing, so a change to hbnf cannot break the page.
// Deploy: edge/DEPLOY.md. Never modify or redeploy "hbnf" itself.
const EMBED_JS = `<script>try{if(self!==top)document.documentElement.classList.add('is-embedded')}catch(e){document.documentElement.classList.add('is-embedded')}<\/script>`;
const ACE_CSS = `.status{flex-wrap:wrap}
.acechip{margin-left:auto;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:flex-end;gap:2px 16px;text-align:right}
.acechip b{font-size:22px;font-weight:800;color:#b7c98f;margin-left:6px}
.acechip span{font-size:13px;opacity:.85}.acechip span i{font-style:normal;font-weight:700;opacity:1;margin-left:4px}
.side:empty{display:none}.cols>.main:only-child{margin-right:0}
@media(max-width:600px){.top .wrap{padding-top:4px!important;padding-bottom:4px!important}.brand img,.brand svg{width:34px!important;height:34px!important}.brand b,.brand strong{font-size:16px!important}.mbtn{min-height:34px!important;padding:4px 14px!important}.status{margin:8px 0 8px!important;padding:8px 12px!important;gap:2px 10px!important}.acechip{margin-left:0!important;justify-content:flex-start!important;text-align:left!important}.acechip b{font-size:20px!important}.tabs{margin-bottom:8px!important}.tabs button{min-height:40px!important}.card{padding:12px!important;margin-bottom:8px!important}.hero{padding:10px 12px!important}.hero .big{font-size:22px!important;line-height:1.1!important}.hero .meta{margin:2px 0 6px!important}.row{min-height:40px!important;padding-top:5px!important;padding-bottom:5px!important}.card h3{margin-bottom:6px!important}.tg{width:50%!important}body{padding-bottom:6px!important}.status{padding:6px 12px!important;margin:6px 0!important}.tabs button{min-height:36px!important}.hero .big{font-size:20px!important}.hero{padding:8px 12px!important}.card{padding:10px!important;margin-bottom:6px!important}.row{min-height:34px!important;padding-top:3px!important;padding-bottom:3px!important}.foot{margin:4px 0 0!important;padding:0!important}}
@media(min-width:760px){.tg{width:33.3333%}}
@media(min-width:1100px){.wrap{max-width:1240px}}
@media(min-width:1180px){.tg{width:25%}}
.cols:has(.side:empty) .main{margin-right:0}
@media(min-width:860px){body{min-height:0!important;padding-bottom:72px!important}.row{min-height:42px}.status{margin:10px 0 8px!important;padding:10px 14px!important}.tabs{margin-bottom:10px!important}.tabs button{min-height:40px!important}.card{padding:14px!important;margin-bottom:12px!important}.hero .big{font-size:28px!important;line-height:1.1!important}.top .wrap{padding-top:2px;padding-bottom:2px}.foot{margin:6px 0 0!important}.sel{margin-bottom:6px!important}}
@media(min-width:860px) and (max-height:820px){.hero{padding:10px 14px!important}.hero .meta{margin:2px 0 6px!important}.card h3{margin-bottom:6px!important}}
@media(min-width:1000px){.main .card:has(.row){column-count:2;column-gap:28px}.main .card:has(.row)>h3,.main .card:has(.row)>.sel{column-span:all}.main .card:has(.row)>.head{display:none}.main .card:has(.row) .row,.main .card:has(.row) .hl{break-inside:avoid}}`;
const EMBED_CSS = `.h em{margin:0 0 2px!important}
#hbnfCartLaunch{display:none!important}
html.is-embedded .top .brand{display:none!important}
html.is-embedded .top .wrap{display:flex!important;justify-content:flex-end!important;padding-top:2px!important;padding-bottom:2px!important}
html.is-embedded .top{position:static!important}
html.is-embedded .mbtn{min-height:30px!important;padding:3px 14px!important;font-size:14px!important}
html.is-embedded .msheet a[href*="localrootsdg.com"]{display:none!important}
html.is-embedded .status{margin:6px 0 8px!important;padding:10px 14px!important}
html.is-embedded .tabs{margin-bottom:10px!important}`;
const inject = (isHome) => EMBED_JS + "<style>" + EMBED_CSS + (isHome ? "\n" + ACE_CSS : "") + "</style>";
const ACE_FN = `function __aceChip(m){var a=m&&m.ace;if(!a||!a.ledger||!a.ledger.length)return;var s=$("status"),c=$("acechip");if(!c){c=document.createElement("div");c.id="acechip";c.className="acechip";s.appendChild(c)}var rt=a.ledger[a.ledger.length-1].retainer;c.innerHTML='<div>Ace pot<b>'+usd(a.main)+'</b></div><span>Reserve<i>'+usd(a.reserve)+'</i></span><span>Retainer<i>'+usd(rt)+'</i></span>'}
`;
const DN_FN = String.raw`var __DNf={},__DNa={},__DNd={};
function __dnBuild(g,tags){var full={};function add(v){v=String(v==null?"":v).replace(/\s+/g," ").trim();if(!v||/[&\/]/.test(v))return;full[v.toLowerCase()]=v}
function walk(o,d){if(!o||d>9)return;if(Array.isArray(o)){o.forEach(function(x){walk(x,d+1)});return}if(typeof o!=="object")return;for(var k in o){var v=o[k];if((k==="partner1"||k==="partner2"||k==="name"||k==="player")&&typeof v==="string")add(v);else if(v&&typeof v==="object")walk(v,d+1)}}
walk(g,0);walk(tags,0);var al=g.playerAliases||{};__DNa={};for(var a in al){__DNa[a.toLowerCase()]=String(al[a]);add(al[a])}
var grp={};Object.keys(full).forEach(function(k){var t=full[k].split(" ");if(t.length>1){var f=t[0].toLowerCase();(grp[f]=grp[f]||[]).push(k)}});__DNd={};
Object.keys(grp).forEach(function(f){var ks=grp[f];if(ks.length<2)return;ks.forEach(function(k){var t=full[k].split(" "),last=t[t.length-1].toLowerCase(),L=1;while(L<last.length&&ks.some(function(o){if(o===k)return false;var u=full[o].split(" "),ol=u[u.length-1].toLowerCase();return ol.slice(0,L)===last.slice(0,L)}))L++;var nm=t[0].charAt(0).toUpperCase()+t[0].slice(1);var ls=t[t.length-1];__DNd[k]=nm+" "+ls.charAt(0).toUpperCase()+ls.slice(1,L)+(L<ls.length?".":"")})})}
function __dn(n){n=String(n==null?"":n).replace(/\s+/g," ").trim();if(!n)return"";var k=n.toLowerCase();if(__DNa[k]){n=__DNa[k].replace(/\s+/g," ").trim();k=n.toLowerCase()}if(__DNd[k])return __DNd[k];var f=n.split(" ")[0];return f.charAt(0).toUpperCase()+f.slice(1)}`;
const EDITS = [
  ['function teamName(t){return t.names.join(" &amp; ")}', DN_FN + 'function teamName(t){return t.names.map(__dn).join(" &amp; ")}'],
  ['function buildModel(g,tags){', 'function buildModel(g,tags){try{__dnBuild(g,tags)}catch(e){}'],
  ['esc(p.name)', 'esc(__dn(p.name))'], ['esc(p.name)', 'esc(__dn(p.name))'], ['esc(p.name)', 'esc(__dn(p.name))'],
  ['esc(x.name)', 'esc(__dn(x.name))'], ['esc(r.n)', 'esc(__dn(r.n))'],
  ["<span class=\"'+cls+'\">'+lab+'</span><em>'+par+'</em>", "<em>'+par+'</em><span class=\"'+cls+'\">'+lab+'</span>"],
  ['function renderStatus(m){', ACE_FN + 'function renderStatus(m){try{__aceChip(m)}catch(e){}'],
  ['<button type="button" role="tab" id="t-ace" data-tab="ace" aria-selected="false">Ace Pot</button>', ''],
  ["sh=aceCard(m)+'<div class=\"card\"><h3>Standings</h3>'", "sh='<div class=\"card\"><h3>Standings</h3>'"],
];
function transform(html) {
  if (html.indexOf("</head>") === -1) return html;
  let out = html;
  if (EDITS.every(([from]) => out.indexOf(from) !== -1) && out.indexOf("__aceChip") === -1) {
    for (const [from, to] of EDITS) out = out.replace(from, () => to);
  }
  out = out.replace("</head>", () => inject(true) + "</head>");
  return out;
}
export default {
  async fetch(request, env, ctx) {
    const resp = await env.HBNF.fetch(request);
    const ct = resp.headers.get("content-type") || "";
    if (request.method !== "GET" || !ct.includes("text/html")) return resp;
    const url = new URL(request.url);
    if (url.pathname !== "/" && url.pathname !== "/index.html") {
      const html = await resp.text();
      const h = new Headers(resp.headers); h.delete("content-length"); h.delete("etag"); h.delete("content-encoding");
      return new Response(html.indexOf("</head>") === -1 ? html : html.replace("</head>", () => inject(false) + "</head>"), { status: resp.status, headers: h });
    }
    const html = await resp.text();
    const h = new Headers(resp.headers); h.delete("content-length"); h.delete("etag"); h.delete("content-encoding");
    return new Response(transform(html), { status: resp.status, headers: h });
  }
};
