// Applied 2026-12-01 to the live hbnf-edge index.js (patch from live content only): /standings and /live -> home Stats.
// string patch of live hbnf-edge multipart source
const MORE = `/* Former /standings and /live live in the home Stats section (hbmore.js from the relay). */
function __hbMoreLinks(x){return x.replace(/href="\\/?standings(\\.html)?\\/?"/g,'href="/#stats"').replace(/href="\\/?live(\\.html)?\\/?"/g,'href="/"')}
function __hbMore(x){var a='(p.wins===1?" win":" wins"):""),score:p.rel',b='return h+"</div>"}\\nfunction aceCard(m){';
if(x.indexOf(a)<0||x.indexOf(b)<0||x.indexOf("</head>")<0)return x;
return x.replace(a,function(){return '(p.wins===1?" win":" wins"):"")+(window.HBMore?HBMore.trophy(m,p):""),score:p.rel'}).replace(b,function(){return 'return h+"</div>"+(window.HBMore?HBMore.html(m):"")}\\nfunction aceCard(m){'}).replace("</head>",function(){return '<script src="/profile/hbmore.js" defer></script></head>'})}
`;
module.exports = function patch(s) {
  function rep(a, b) { if (s.split(a).length !== 2) throw new Error("anchor " + a); s = s.replace(a, () => b); }
  rep('||u.pathname==="/profile/hbprofile.js")){', '||u.pathname==="/profile/hbprofile.js"||u.pathname==="/profile/hbmore.js")){');
  rep('export default {async fetch(request,env,ctx){const r=await __inner.fetch(request,env,ctx);',
    'export default {async fetch(request,env,ctx){if(request.method==="GET"||request.method==="HEAD"){const o=new URL(request.url),m=/^\\/(standings|live)(\\.html)?\\/?$/.exec(o.pathname);if(m){const q=new URLSearchParams(o.search);if(m[1]==="standings")q.set("v","standings");const t=q.toString();return new Response(null,{status:302,headers:{location:o.origin+"/"+(t?"?"+t:""),"cache-control":"no-store"}})}}const r=await __inner.fetch(request,env,ctx);');
  rep('x=__hbBoard(x,await __relay("/board.js"))}catch(e){}', 'x=__hbMore(__hbBoard(x,await __relay("/board.js")))}catch(e){}x=__hbMoreLinks(x);');
  rep('function __hbBoard(x,src){', MORE + 'function __hbBoard(x,src){');
  return s;
};
