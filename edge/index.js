// hbnf-edge: thin front worker for hbnightflyers.com. Source of truth for what is deployed as "hbnf-edge".
// It calls the untouched live worker "hbnf" through a service binding and injects embedded-mode CSS
// (hides the HBNF brand block when the page is framed inside localrootsdg.com).
// Deploy: edge/DEPLOY.md. Never modify or redeploy "hbnf" itself.
const SNIP = `<script>try{if(self!==top)document.documentElement.classList.add('is-embedded')}catch(e){document.documentElement.classList.add('is-embedded')}<\/script><style>html.is-embedded .top .brand{display:none!important}html.is-embedded .top .wrap{display:flex!important;justify-content:flex-end!important;padding-top:6px!important;padding-bottom:6px!important}html.is-embedded .top{position:static!important}html.is-embedded .msheet a[href*="localrootsdg.com"]{display:none!important}</style>`;
export default {
  async fetch(request, env, ctx) {
    const resp = await env.HBNF.fetch(request);
    const ct = resp.headers.get("content-type") || "";
    if (request.method !== "GET" || !ct.includes("text/html")) return resp;
    return new HTMLRewriter().on("head", { element(el) { el.append(SNIP, { html: true }); } }).transform(resp);
  }
};
