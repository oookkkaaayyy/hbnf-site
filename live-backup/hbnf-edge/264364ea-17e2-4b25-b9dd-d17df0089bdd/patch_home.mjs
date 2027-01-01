const P = "html:root:root:root:root body";
export const HOME_CSS = `
html:not(.is-embedded) body .top{margin:10px 14px 12px;border:1px solid var(--line);border-radius:18px;top:8px}
html:not(.is-embedded) body .top .wrap{padding:8px 16px!important;max-width:none}
html:not(.is-embedded) body .top .brand img{height:44px;width:auto}
html:not(.is-embedded) body .top .mbtn{min-height:40px;padding:0 20px}
html:not(.is-embedded) body .top .brand img{margin-right:14px}
${P} #main .hero{display:flex;flex-wrap:wrap;align-items:center;padding:10px 16px!important;margin-bottom:12px!important}
${P} #main .hero h3{margin:0 14px 0 0!important;white-space:nowrap}
${P} #main .hero .big{margin:0 14px 0 0!important;font-size:24px!important;line-height:1.3!important}
${P} #main .hero .meta{margin:0!important;font-size:15px;flex:1 1 auto}
${P} #main .hero .pill{margin:0 0 0 8px!important;padding:1px 10px!important;min-height:0!important;font-size:13px;display:inline-flex;align-items:center;white-space:nowrap!important}
${P} .nm b{overflow-wrap:normal!important;word-break:normal!important;word-wrap:normal}
${P} .nm b .hbp-n{white-space:nowrap}
${P} #main .row[role=button]{cursor:pointer;text-align:left;font:inherit}
${P} #main .hmp{display:flex;flex-direction:column;flex:none;height:auto;min-height:0;margin:0 0 14px;border-radius:18px;overflow:hidden;background:#1d1812}
${P} #main .hmp-map{flex:none;height:clamp(260px,34vh,420px);min-height:260px}
${P} .hmp-ch{display:flex;align-items:stretch;overflow:visible;padding:6px 8px}
${P} .hmp-cg{flex:1 1 auto;min-width:0;display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px}
${P} .hmp-ch>.hmp-c.all{flex:0 0 13%;width:auto;min-height:0;padding:0;margin-right:6px}
${P} .hmp-ch .hmp-c{min-width:0;width:100%;padding:0;min-height:34px}
${P} .hmp-dt .hmp-nm{order:-1;font-size:1.15em;font-weight:800;padding:.35em .8em;white-space:normal;border-top:0;border-bottom:1px solid var(--line)}${P} .hmp-dt .hmp-nm span{white-space:normal;overflow:visible;text-overflow:clip}
${P} .hmp.full .hmp-ch .hmp-c{min-height:40px}
${P} .hmp-ed,${P} .hmp-ex{top:10px}
${P} .hmp-ex.hmp-ed{left:10px}${P} .hmp-ex:not(.hmp-ed){right:10px}
${P} .hmp .hmp-pin.keep span{outline:0}${P} .hmp:not(.live) .hmp-pin.pull span{outline:0}
${P} .hmp .sel{margin:0;display:block}${P} .hmp-c.sel{display:block;text-align:center;line-height:1}
${P} .hmp-pp.keep{border-color:#b8a888;color:#d9cfb8}
html:root:root:root:root:root body #main .hmp.full,html:root:root:root:root:root body .hmp.full{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:auto!important;height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;border-radius:0!important;z-index:2147483000!important}html:root:root:root:root:root body #main .hmp.full>.hmp-map,html:root:root:root:root:root body .hmp.full>.hmp-map{flex:1 1 0px!important;height:auto!important;min-height:120px!important}@media (orientation:landscape) and (max-height:500px){html:root:root:root:root:root body .hmp.full{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,48%);grid-template-rows:auto minmax(0,1fr)}html:root:root:root:root:root body .hmp.full>.hmp-map,html:root:root:root:root:root body #main .hmp.full>.hmp-map{grid-column:1;grid-row:1 / 3;height:100%!important}html:root:root:root:root:root body .hmp.full>.hmp-ch{grid-column:2;grid-row:1}html:root:root:root:root:root body .hmp.full>.hmp-dt{grid-column:2;grid-row:2;overflow:auto;align-content:start}html:root:root:root:root:root body .hmp.full>.hmp-ex:not(.hmp-ed){right:calc(48% + 10px)!important}}
/* Stats chart and tile labels stay at 11px */
html:root:root:root:root:root:root body #main .lbc b,html:root:root:root:root:root:root body #main .lbc i{font-size:11px!important;white-space:nowrap}
html:root:root:root:root:root:root body #main .card.lb .mx i{font-size:11px!important;letter-spacing:.02em!important}
@media (max-width:700px){html:root:root:root:root:root:root body #main .lbc:nth-last-child(even) i{visibility:hidden}}
html:root:root:root:root:root:root body #main .lbars{padding-left:5px!important;padding-right:5px!important}
/* small phones: status line, winner pill and hole chips stay inside their frames */
@media (max-width:360px){#status>div{min-width:0}#status #stT{font-size:.74rem!important;white-space:normal!important;line-height:1.15}#status #acechip{font-size:.72rem}#status #acechip b,#status #acechip strong{font-size:1rem}#main .card.hero .pill{font-size:.6rem!important;padding-left:.35em!important;padding-right:.35em!important;letter-spacing:0}}
@media (max-width:480px) and (max-height:640px){#main .hmp:not(.full) .hmp-cg{display:flex!important;overflow-x:auto;gap:.3em}#main .hmp:not(.full) .hmp-cg .hmp-c{flex:0 0 2.4em;min-height:44px}#main .hmp:not(.full) .hmp-det{display:none}}
${P} .hmp.full{margin:0;border-radius:0;height:auto}
${P} .hmp.full .hmp-map{flex:1 1 auto;height:auto;min-height:0}
${P} .hmp.full .hmp-cg{gap:6px}
${P} .hmp.full .hmp-ch .hmp-c:not(.all){min-height:44px}
${P} #main .card.lb{display:grid;grid-template-columns:repeat(auto-fill,minmax(400px,1fr));gap:8px;align-content:start;column-count:1!important}
${P} #main .card.lb>h3{grid-column:1/-1;margin:0 0 2px}
${P} #main .card.lb>.head{display:none!important}
${P} #main .card.lb>.row{display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:0 10px;border:1px solid var(--line)!important;border-radius:14px;background:rgba(255,255,255,.03);padding:8px 12px!important;min-height:0!important;margin:0}
${P} #main .card.lb .chev{display:none}
${P} #main .card.lb>.row{cursor:pointer!important}
${P} #main .card h3[data-sec]{cursor:pointer;display:flex;align-items:center;justify-content:space-between;min-height:36px;margin:0}
${P} #main .card h3[data-sec]::after{content:"▾";opacity:.7;margin-left:10px}
${P} #main .card.col h3[data-sec]::after{content:"▸"}
${P} #main .card.col>*:not(h3){display:none!important}
${P} #main .card.lg{margin:0 0 10px}
${P} #main .lts{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px;margin-top:8px}
${P} #main .lt{display:flex;flex-direction:column;align-items:flex-start;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.03);padding:9px 12px;min-width:0}
${P} #main .lt i{font-style:normal;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.65}
${P} #main .lt b{font-size:24px;line-height:1.15}
${P} #main .lt small{font-size:12px;opacity:.7;margin-top:2px;overflow-wrap:anywhere}
${P} #main .lcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:8px;margin-top:8px}
${P} #main .lch{border:1px solid var(--line);border-radius:14px;padding:10px 12px 8px;background:rgba(255,255,255,.03);min-width:0}
${P} #main .lch h4{margin:0 0 6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.65;font-weight:600}
${P} #main .lbars{display:flex;align-items:flex-end;height:100px;overflow:hidden}
${P} #main .lbc{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;margin:0 1px}
${P} #main .lbc b{font-size:10px;font-weight:600;line-height:1.2}
${P} #main .lbar{width:70%;max-width:22px;background:#a9b985;border-radius:3px 3px 0 0;margin:2px 0}
${P} #main .lbc i{font-style:normal;font-size:9px;opacity:.6;line-height:1.2}
${P} #main .card.lb>*:not(.row):not(h3):not(.head){grid-column:1/-1}
${P} #main .card.lb>.row.hasmx>.sc,${P} #main .card.lb>.row.hasmx>.sc2,${P} #main .card.lb>.row.hasmx .nm small{display:none}
${P} #main .card.lb .mx{display:grid;grid-template-columns:repeat(4,60px);text-align:center}
${P} #main .card.lb .mx>div{display:flex;flex-direction:column;align-items:center}
${P} #main .card.lb .mx i{font-style:normal;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.65;line-height:1.2}
${P} #main .card.lb .mx b{font-size:18px;line-height:1.25}
${P} #main .card.lb .mx b.sc{width:auto!important;min-width:0!important;font-size:22px!important;padding:0!important;display:block}
${P} .hmp-dt .hmp-k{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:0}
${P} .hmp-dt .hmp-k *{text-align:center}
${P} .hmp-dt .hmp-k em{flex:none}
${P} .hmp-dt .hmp-nm{justify-content:center;text-align:center}
${P} .lgp{position:fixed;top:0;left:0;right:0;bottom:0;z-index:90000;background:rgba(10,8,5,.78);display:flex;align-items:flex-end;justify-content:center}
${P} .lgpb{width:100%;max-width:560px;max-height:88%;display:flex;flex-direction:column;background:#2a231b;border:1px solid var(--line);border-radius:18px 18px 0 0;overflow:hidden}
${P} .lgph{display:flex;align-items:center;justify-content:space-between;padding:6px 8px 6px 16px;border-bottom:1px solid var(--line)}
${P} .lgph b{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#a9b985}
${P} .lgpx{min-width:44px;min-height:44px;font-size:28px;line-height:1;background:none;border:0;color:inherit;cursor:pointer}
${P} .lgpl{overflow:auto;-webkit-overflow-scrolling:touch;padding:2px 16px 14px}
${P} .lgr{display:flex;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}
${P} .lgr:last-child{border-bottom:0}
${P} .lga{flex:none;width:46px;opacity:.7;font-size:13px}
${P} .lgn{flex:1 1 auto;min-width:0;font-size:16px;font-weight:600}
${P} .lgn small{display:block;font-size:12px;font-weight:400;opacity:.7}
${P} .lgv{flex:none;margin-left:10px;font-size:18px;color:#a9b985}
${P} #main .lt{position:relative;cursor:pointer}
${P} #main .lt::after{content:"›";position:absolute;right:10px;top:6px;opacity:.5;font-size:18px}
@media(min-width:600px){
 ${P} .lgp{align-items:center}
 ${P} .lgpb{border-radius:18px;max-height:80%}
}
@media(max-width:600px),(min-width:601px) and (max-width:859px) and (orientation:portrait){
html:not(.is-embedded) body .top{margin:6px 8px 0}
html:not(.is-embedded) body .top .brand img{height:32px;margin-right:10px}
html:not(.is-embedded) body .top .wrap{padding:5px 10px!important}
html:not(.is-embedded) body .top .mbtn{min-height:34px;padding:0 16px}
${P} main.wrap>#status{margin:6px 8px 0!important;padding:5px 10px!important;display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;min-height:0}
${P} #status #stS{display:none}
${P} #status .dot{margin:0 8px 0 0!important;flex:none;width:9px;height:9px}
${P} #status>div:not(.acechip){flex:1 1 auto;min-width:0;margin:0!important}
${P} #status h2{font-size:14px;margin:0!important;line-height:1.2;white-space:nowrap}
${P} #acechip span{display:none}
${P} #acechip{display:flex!important;flex:none;align-items:baseline;white-space:nowrap;margin:0!important}
${P} #acechip>div{display:flex;align-items:baseline;font-size:13px}
${P} #acechip>div b{margin-left:5px;font-size:17px}
${P} main.wrap>#tabs{margin:6px 8px 0!important;padding:3px!important}
${P} #tabs button{min-height:32px!important;padding-top:0!important;padding-bottom:0!important}
${P} main.wrap>#cols{margin:6px 8px 0!important;padding:0!important}
${P} main.wrap>#foot{display:none}
${P}{padding-bottom:8px!important}
${P} #main.rd.rdm{position:relative;display:flex;flex-direction:column;height:var(--mh,calc(100vh - 190px));min-height:400px;padding-top:42px;margin:0!important}
${P} #main.rd>.card:not(.hero)>.sel{position:absolute;top:0;left:0;right:0;height:38px;margin:0;display:block}
${P} #main.rd>.card:not(.hero)>.sel label{display:none}
${P} #main.rd>.card:not(.hero)>.sel select{width:100%;height:38px;font-size:16px}
${P} #main.rd>.card:not(.hero)>h3{display:none}
${P} #main.rd>.hero{flex:none;margin:0 0 6px!important;padding:6px 12px!important;display:grid;grid-template-columns:auto 1fr auto;grid-template-areas:"h m p" "b m p";align-items:center}
${P} #main.rd>.hero h3{grid-area:h;margin:0!important;font-size:10px}
${P} #main.rd>.hero .big{grid-area:b;margin:0!important;font-size:19px!important}
${P} #main.rd>.hero .meta{grid-area:m;text-align:right;font-size:12px;margin:0 8px 0 0!important;white-space:nowrap}
${P} #main.rd>.hero .pill{grid-area:p;margin:0!important;font-size:12px;padding:1px 8px!important}
${P} #main.rd>.hero .pill:nth-of-type(1){display:none}
${P} #main.rd.rdm>.hmp{flex:1.5 1 0;min-height:0;margin:0 0 6px;display:flex;flex-direction:column}
${P} #main.rd.rdm .hmp-map{flex:1 1 0!important;height:0!important;min-height:110px!important}
${P} #main.rd.rdm .hmp-ch,${P} #main.rd.rdm .hmp-dt,${P} #main.rd.rdm .hmp-ex{flex:none}
${P} #main.rd.rdm>.card:not(.hero){flex:1 1 0;min-height:130px;overflow:auto;margin:0!important;padding:6px 8px!important}
${P} #main.rd.rdm .hmp-ch{padding:4px 6px}
${P} #main.rd.rdm .hmp-ch .hmp-c{min-height:30px}
${P} #main.rd.rdm .hmp-dt .hmp-k{display:block;padding:3px 2px!important;line-height:1.1}
${P} #main.rd.rdm .hmp-dt .hmp-k span{display:block;font-size:9.5px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
${P} #main.rd.rdm .hmp-dt .hmp-k b{display:block;font-size:17px!important}
${P} #main.rd.rdm .hmp-dt .hmp-k b i{font-size:11px;font-style:normal;margin-left:2px}
${P} #main.rd.rdm .hmp-dt .hmp-k em{display:block;font-size:9.5px;font-style:normal;opacity:.8;flex:none}
${P} #main.rd.rdm .hmp-dt .hmp-k em:empty{display:none}
${P} #main.rd.rdm .hmp-dt .hmp-nm{font-size:14px;padding:4px 8px}
${P} #main.rd>.card:not(.hero)>.row{padding:6px 4px!important;min-height:0}
${P} #main .card.lb,${P} #main .card.lg{padding:12px!important;margin:0 0 8px}
${P} #main .card.lb{grid-template-columns:minmax(0,1fr)}
${P} #main .card.lb>.row.hasmx{grid-template-columns:30px minmax(0,1fr);padding:8px 10px!important}
${P} #main .card.lb .mx{grid-column:1/-1;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:4px}
${P} #main .card.lb .mx b{font-size:16px}
${P} #main .card.lb .mx b.sc{font-size:18px!important}
${P} #main .lts{grid-template-columns:repeat(2,minmax(0,1fr))}
${P} #main .lt{padding:8px 10px}
${P} #main .lt b{font-size:22px}
${P} #main .lcs{grid-template-columns:minmax(0,1fr)}
${P} #main .lbc:nth-child(even) i{visibility:hidden}
html:not(.is-embedded) body .top .brand img{height:28px;margin-right:8px}
html:not(.is-embedded) body .top .wrap{padding:3px 10px!important}
html:not(.is-embedded) body .top .mbtn{min-height:32px}
${P} main.wrap>#status{margin:4px 8px 0!important;padding:4px 10px!important}
${P} main.wrap>#tabs{margin:4px 8px 0!important}
${P} main.wrap>#cols{margin:4px 8px 0!important}
${P} #main.rd.rdm{padding-top:40px}
${P} #main.rd>.card:not(.hero)>.sel{height:36px}
${P} #main.rd>.card:not(.hero)>.sel select{height:36px}
${P} #main.rd>.hero{margin:0 0 4px!important;padding:4px 12px!important}
${P} #main.rd.rdm>.hmp{flex:1.8 1 0;margin:0 0 4px}
${P} #main.rd.rdm>.card:not(.hero){min-height:110px}
${P} #main.rd>.card:not(.hero)>.head{display:flex!important;padding:0 4px 4px!important;font-size:11px}
${P} #main.rd>.card:not(.hero)>.head .sc2{display:block!important;width:44px;text-align:right}
${P} #main.rd>.card:not(.hero)>.row .sc2{display:block!important;width:44px;text-align:right}
${P} #main.rd>.card:not(.hero)>.row .rk{width:34px}
${P} #main.rd>.card:not(.hero)>.row .chev{width:18px}
${P} #main.rd>.card:not(.hero)>.row .nm{font-size:15px}
html:not(.is-embedded) body .top{position:relative!important;top:auto!important;margin:0 8px}
${P}{padding-top:6px!important}
${P} main.wrap{padding-left:0!important;padding-right:0!important}
${P} #main.rd.rdm{padding-top:44px}
${P} #main.rd.rdm>.hmp{flex:1 1 0}
${P} #main.rd.rdm>.card:not(.hero){flex:0 0 auto;height:calc(var(--mh,600px)*.32);min-height:0}
${P} #main.rd>.hero{margin-top:0!important}
${P} #main.rd>.card:not(.hero)>.head .rk,${P} #main.rd>.card:not(.hero)>.row .rk{flex:none;width:34px}
${P} #main.rd>.card:not(.hero)>.head .sc,${P} #main.rd>.card:not(.hero)>.head .sc2,${P} #main.rd>.card:not(.hero)>.row .sc,${P} #main.rd>.card:not(.hero)>.row .sc2{flex:none;width:56px!important;text-align:right!important;display:block!important}
${P} #main.rd>.card:not(.hero)>.head .chev,${P} #main.rd>.card:not(.hero)>.row .chev{flex:none;display:block!important;width:20px}
${P} #main.rd>.card:not(.hero)>.head .nm,${P} #main.rd>.card:not(.hero)>.row .nm{flex:1 1 auto;min-width:0}
${P} #main.rd>.card:not(.hero)>.head .sc,${P} #main.rd>.card:not(.hero)>.row .sc{width:48px!important}
${P} #main.rd>.card:not(.hero)>.head .sc2,${P} #main.rd>.card:not(.hero)>.row .sc2{width:64px!important}
${P} #main.rd>.card:not(.hero)>.head .sc,${P} #main.rd>.card:not(.hero)>.head .sc2{font-size:10px!important;letter-spacing:.04em!important;white-space:nowrap}
${P} .mbtn{min-height:40px!important}
${P} #tabs{padding:1px!important}
${P} #tabs button{height:40px!important;min-height:40px!important}
${P} .hmp-ex{min-height:40px!important}
${P} .mx-loc{width:40px!important;height:40px!important}
}
@media(min-width:860px){
 ${P}{padding-bottom:12px!important}
 ${P} #status h2,${P} #status p{display:inline-block;vertical-align:baseline;margin:0 16px 0 0!important}
 ${P} main.wrap>#status{padding:6px 14px!important}
 ${P} .wrap{max-width:1280px}
 ${P} #side,${P} .cols>.side{display:none}
 ${P} .cols>.main{margin-right:0}
 ${P} main.wrap{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 14px}
 ${P} main.wrap>#status{grid-column:1;grid-row:1;margin:0!important}
 ${P} main.wrap>#tabs{grid-column:2;grid-row:1;margin:0!important}
 ${P} main.wrap>#cols,${P} main.wrap>#foot{grid-column:1/-1}
 ${P} main.wrap>#cols{margin:0!important}
 ${P} main.wrap{padding-bottom:0!important;margin-bottom:0!important}
 ${P} main.wrap>#foot{margin:0!important;padding:2px 0!important;line-height:1.2}
 ${P} main.wrap>#status{padding:8px 14px!important}
 ${P} main.wrap>#status *{line-height:1.3}
 ${P} .hmp-ch{padding:4px 6px;gap:3px}${P} .hmp-ch .hmp-c{min-height:30px}
 ${P} .hmp-dt .hmp-k{padding:.25em .4em;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:0 .45em}
 ${P} .hmp-dt .hmp-k b{font-size:1.35em;line-height:1.15}${P} .hmp-dt .hmp-k em:empty{display:none}${P} .hmp-dt .hmp-k em{flex:0 0 100%;text-align:center;line-height:1.1}
 ${P} #main.rd{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);column-gap:14px;height:var(--mh,calc(100vh - 170px));min-height:440px}
 ${P} #main.rd>.hero{grid-column:1/-1;grid-row:1}
 ${P} #main.rd.rdm>.hmp{grid-column:1;grid-row:2;margin:0;min-height:0}
 ${P} #main.rd.rdm .hmp-map{flex:1 1 0;height:auto;min-height:0}
 ${P} #main.rd>.card:not(.hero){grid-row:2;grid-column:1/-1;overflow:auto;margin:0!important;column-count:1!important;min-height:0}
 ${P} #main.rd.rdm>.card:not(.hero){grid-column:2}
 ${P} #main.rd>.card:not(.hero)>.head{display:flex!important}
}
@media(max-width:600px),(min-width:601px) and (max-width:859px) and (orientation:portrait){
 html:not(.is-embedded) body .top{margin:6px 8px 0}
 html:not(.is-embedded) body .top .wrap{padding:8px 12px!important}
 ${P} #main .hero .big{font-size:20px!important}
 ${P} #main .hmp-map{height:clamp(240px,38vh,360px);min-height:240px}
}

${P} #main .card.lb{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
${P} #main .card.lb>.row,${P} #main .card.lb>.row.hasmx{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;position:relative;padding:10px 8px 9px!important;gap:6px}
${P} #main .card.lb>.row>.rk{position:absolute;top:8px;left:10px;width:auto;font-size:17px;line-height:1}
${P} #main .card.lb>.row .nm,${P} #main .card.lb>.row .nm.hasav{display:flex;flex-direction:column;align-items:center;padding:0 18px;flex:0 0 auto;min-width:0;text-align:center}
${P} #main .card.lb>.row .nm .av{position:static;margin:0 0 4px;width:46px;height:46px}
${P} #main .card.lb>.row .nm b{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:17px}
${P} #main .card.lb>.row .mx{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 2px;margin:0}
${P} #main .card.lb>.row .mx>div:first-child{grid-column:1/-1}
${P} #main .card.lb>.row .mx>div:first-child i{display:none}
${P} #main .card.lb>.row .mx>div:first-child b.sc{font-size:28px!important;line-height:1.05}
${P} #main .card.lb>.row .mx>div:not(:first-child){border-top:1px solid var(--line);padding-top:4px}
${P} #main .card.lb>.row .mx b{font-size:16px}
@media (max-width:600px){${P} #main .card.lb{grid-template-columns:repeat(2,minmax(0,1fr))}${P} #main .card.lb>.row .nm .av{width:38px;height:38px}${P} #main .card.lb>.row .mx i{font-size:10px;letter-spacing:.03em}}
${P} #main .card.lb>.row .nm b{display:block;align-self:center!important;text-align:center!important;width:auto;margin:0 auto}`;

export const HOME_JS = `(function(){function go(){var m=document.getElementById("main");if(!m)return;var busy=0;
var LG={M:null,t:0,busy:0,w:0,open:{lg:1,pl:1}};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function dd(s){var p=s.split("-");return Number(p[1])+"/"+Number(p[2])}
function lgLoad(){if(LG.busy)return;if(!window.HBStats){if(!LG.w){LG.w=setTimeout(function(){LG.w=0;fix()},1500)}return}LG.busy=1;HBStats.load().then(function(M){LG.M=M;LG.t=Date.now();LG.busy=0;var o=m.querySelector(":scope>.card.lg");if(o)o.parentNode.removeChild(o);fix()},function(){LG.busy=0})}
function __rk(a,f,i){var v=f(a[i]),n=0,s=-1,j;for(j=0;j<a.length;j++)if(f(a[j])===v){n++;if(s<0)s=j}return(n>1?"T":"")+(s+1)}
function pop(t,rs){var o=el("div","lgp"),b=el("div","lgpb"),hd=el("div","lgph"),x=el("button","lgpx","×"),l=el("div","lgpl");hd.appendChild(el("b","",t));x.setAttribute("aria-label","Close");hd.appendChild(x);b.appendChild(hd);b.appendChild(l);o.appendChild(b);function cl(){if(o.parentNode)o.parentNode.removeChild(o);document.removeEventListener("keydown",kd)}function kd(e){if(e.key==="Escape")cl()}x.onclick=cl;o.addEventListener("click",function(e){if(e.target===o)cl()});document.addEventListener("keydown",kd);rs.forEach(function(r){var row=el("div","lgr");row.appendChild(el("span","lga",r.a));var nmx=el("span","lgn");(r.n||[]).forEach(function(p,j){if(j)nmx.appendChild(document.createTextNode(" & "));var sp=el("span","hbp-n",p);sp.setAttribute("data-hbp-name",p);nmx.appendChild(sp)});if(r.s)nmx.appendChild(el("small","",r.s));row.appendChild(nmx);row.appendChild(el("b","lgv",r.v));l.appendChild(row)});document.body.appendChild(o)}
function tile(l,v,s,fn){var d=el("div","lt");d.appendChild(el("i","",l));d.appendChild(el("b","",v));if(s)d.appendChild(el("small","",s));if(fn){d.setAttribute("role","button");d.setAttribute("tabindex","0");d.onclick=function(e){if(e.target.closest&&e.target.closest("[data-hbp-name]"))return;fn()};d.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fn()}}}return d}
function chart(title,rs,val,fmt){var c=el("div","lch");c.appendChild(el("h4","",title));var mx=0;rs.forEach(function(r){mx=Math.max(mx,val(r))});var bars=el("div","lbars");rs.forEach(function(r){var v=val(r),col=el("div","lbc");col.appendChild(el("b","",fmt(v)));var b=el("div","lbar");b.style.height=Math.max(3,Math.round(v/(mx||1)*60))+"px";col.appendChild(b);col.appendChild(el("i","",dd(r.date)));bars.appendChild(col)});c.appendChild(bars);return c}
function lgBuild(M){var td="9999";try{td=new Date().toLocaleDateString("en-CA",{timeZone:"America/Los_Angeles"})}catch(e){}
var R=M.rounds.filter(function(r){return r.date.slice(0,4)==="2026"&&r.date<=td&&r.rows&&r.rows.length}).sort(function(a,b){return a.date<b.date?-1:1});
var sec=el("section","card lg"),h=el("h3","","2026 League");h.setAttribute("data-sec","lg");sec.appendChild(h);
var body=el("div","lgb"),fmt=HBStats.fmt.rel,uniq={},wins={},best=null,bigR=null,wsum=0,fsum=0;
R.forEach(function(r){var pc=0;r.rows.forEach(function(x){x.partners.forEach(function(p){uniq[p]=1;pc++;if(x.win)wins[p]=(wins[p]||0)+1});if(!best||x.rel<best.rel)best={rel:x.rel,names:x.partners,date:r.date}});r.pc=pc;fsum+=pc;if(!bigR||pc>bigR.pc)bigR=r;var w=r.rows.filter(function(x){return x.place===1})[0]||r.rows[0];r.wrel=w.rel;wsum+=w.rel});
var n=R.length||1,top=null;Object.keys(wins).forEach(function(k){if(!top||wins[k]>wins[top])top=k});
function wt(r){return r.rows.filter(function(x){return x.place===1})[0]||r.rows[0]}
function byDate(){return R.slice().reverse()}
function pcnt(){var c={},w={};R.forEach(function(r){r.rows.forEach(function(x){x.partners.forEach(function(p){c[p]=(c[p]||0)+1;if(x.win)w[p]=(w[p]||0)+1})})});return{c:c,w:w}}
var D={rounds:function(){pop("Rounds",byDate().map(function(r){var w=wt(r);return{a:dd(r.date),n:w.partners,v:fmt(w.rel),s:r.pc+" players"}}))},
players:function(){var q=pcnt(),ks=Object.keys(q.c).sort(function(a,b){return q.c[b]-q.c[a]||(a<b?-1:1)});pop("Players",ks.map(function(k,i){return{a:__rk(ks,function(z){return q.c[z]},i),n:[k],v:String(q.c[k]),s:(q.w[k]||0)+" wins"}}))},
field:function(){pop("Field size",byDate().map(function(r){return{a:dd(r.date),n:wt(r).partners,s:"Winner",v:String(r.pc)}}))},
win:function(){pop("Winning score",byDate().map(function(r){var w=wt(r);return{a:dd(r.date),n:w.partners,v:fmt(w.rel),s:w.total+" strokes"}}))},
best:function(){var a=[];R.forEach(function(r){r.rows.forEach(function(x){a.push({n:x.partners,rel:x.rel,d:r.date})})});a.sort(function(x,y){return x.rel-y.rel});pop("Best rounds",a.slice(0,15).map(function(t,i){return{a:__rk(a,function(z){return z.rel},i),n:t.n,v:fmt(t.rel),s:dd(t.d)}}))},
big:function(){pop("Biggest fields",R.slice().sort(function(x,y){return y.pc-x.pc}).slice(0,15).map(function(r){return{a:dd(r.date),n:wt(r).partners,s:"Winner",v:String(r.pc)}}))},
wins:function(){var q=pcnt(),ks=Object.keys(q.w).sort(function(a,b){return q.w[b]-q.w[a]||(a<b?-1:1)});pop("Wins",ks.map(function(k,i){return{a:__rk(ks,function(z){return q.w[z]},i),n:[k],v:String(q.w[k]),s:q.c[k]+" rounds"}}))}};
var tl=el("div","lts");
tl.appendChild(tile("Rounds",String(R.length),"",D.rounds));
tl.appendChild(tile("Players",String(Object.keys(uniq).length),"",D.players));
tl.appendChild(tile("Avg field",(fsum/n).toFixed(1),"",D.field));
tl.appendChild(tile("Avg winning score",fmt(Math.round(wsum/n*10)/10),"",D.win));
if(best)tl.appendChild(tile("Best round",fmt(best.rel),best.names.join(" & ")+" · "+dd(best.date),D.best));
if(bigR)tl.appendChild(tile("Biggest field",String(bigR.pc),dd(bigR.date),D.big));
if(top)tl.appendChild(tile("Most wins",top,wins[top]+(wins[top]===1?" win":" wins"),D.wins));
body.appendChild(tl);
var cc=el("div","lcs");cc.appendChild(chart("Winning score",R,function(r){return -r.wrel},function(v){return fmt(-v)}));cc.appendChild(chart("Players",R,function(r){return r.pc},function(v){return String(v)}));body.appendChild(cc);sec.appendChild(body);return sec}
function lgSync(m){var lb=m.querySelector(":scope>.card.lb"),lg=m.querySelector(":scope>.card.lg");
if(!lb){if(lg)lg.parentNode.removeChild(lg);return}
var h=lb.querySelector("h3");if(h){var tx=h.textContent;if(/^[0-9]{4} Season$/.test(tx))h.textContent=tx.replace("Season","Players");h.setAttribute("data-sec","pl")}
lb.classList.toggle("col",!LG.open.pl);
if(!lg){if(LG.M){lg=lgBuild(LG.M);m.insertBefore(lg,lb)}else lgLoad()}
if(lg)lg.classList.toggle("col",!LG.open.lg)}
function fix(){if(busy)return;busy=1;try{var rows=m.querySelectorAll("button.row[data-open]"),i;
for(i=0;i<rows.length;i++){var b=rows[i],d=document.createElement("div");
for(var k=0;k<b.attributes.length;k++){var a=b.attributes[k];if(a.name!=="type"&&a.name!=="disabled")d.setAttribute(a.name,a.value)}
d.setAttribute("role","button");if(b.disabled)d.setAttribute("aria-disabled","true");else d.setAttribute("tabindex","0");
d.innerHTML=b.innerHTML;b.parentNode.replaceChild(d,b)}
var cs=m.querySelectorAll(":scope>.card"),ci;for(ci=0;ci<cs.length;ci++){var h3=cs[ci].querySelector("h3");if(h3&&/Trophy Race/i.test(h3.textContent))h3.textContent=h3.textContent.replace(/Trophy Race/i,"Season");cs[ci].classList.toggle("lb",!!cs[ci].querySelector(".row .sc2")&&!m.querySelector(":scope>.hero"))}
var lr=m.querySelectorAll(":scope>.card.lb>.row:not(.hasmx)"),li;for(li=0;li<lr.length;li++){var rw=lr[li],sm=rw.querySelector(".nm small"),mm=sm&&/avg\s+(\S+)\s+per round[^0-9]*(\d+)\s+win/i.exec(sm.textContent),pr=rw.querySelector(".sc"),rd=rw.querySelector(".sc2");if(mm&&pr&&rd){var mx=document.createElement("div");mx.className="mx";var vals=[["Par",pr.textContent,pr.className],["Avg",mm[1],""],["Wins",mm[2],""],["Rounds",rd.textContent,""]],vi;for(vi=0;vi<4;vi++){var cell=document.createElement("div"),lab=document.createElement("i"),vb=document.createElement("b");lab.textContent=vals[vi][0];vb.textContent=vals[vi][1];if(vals[vi][2])vb.className=vals[vi][2];cell.appendChild(lab);cell.appendChild(vb);mx.appendChild(cell)}rw.appendChild(mx);rw.classList.add("hasmx");rw.setAttribute("tabindex","0");rw.setAttribute("role","button")}}
lgSync(m);
var hero=m.querySelector(":scope>.hero"),wk=document.getElementById("wk");m.classList.toggle("rd",!!hero);m.classList.toggle("rdm",!!(hero&&wk&&window.HBMapEV&&window.HBMapEV[wk.value]));if(innerWidth>=860)document.body.style.setProperty("padding-bottom","12px","important");else if((innerWidth<=600||(innerWidth<860&&innerHeight>innerWidth)))document.body.style.setProperty("padding-bottom",m.classList.contains("rd")?"0px":"8px","important");else document.body.style.removeProperty("padding-bottom");var mhv=(innerWidth<=600||(innerWidth<860&&innerHeight>innerWidth))?Math.max(400,innerHeight-(m.getBoundingClientRect().top+(window.pageYOffset||0))-16):Math.max(440,innerHeight-(m.getBoundingClientRect().top+(window.pageYOffset||0))-(parseFloat(getComputedStyle(document.body).paddingBottom)||0)-30);m.style.setProperty("--mh",mhv+"px");if(m.__mh!==mhv){m.__mh=mhv;setTimeout(function(){try{window.HoleMap&&HoleMap.map&&HoleMap.map.invalidateSize()}catch(e){}},80)}}catch(e){}busy=0}
new MutationObserver(fix).observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});new MutationObserver(function(ms){var wk=document.getElementById("wk");if(!wk)return;for(var i=0;i<ms.length;i++){var rn=ms[i].removedNodes;for(var j=0;j<rn.length;j++){var n=rn[j];if(n.nodeType===1&&n.classList.contains("hmp")&&!n.parentNode&&ms[i].target===m&&!m.querySelector(":scope>.hmp")){var hr=m.querySelector(":scope>.hero");if(hr)m.insertBefore(n,hr.nextSibling)}}}}).observe(m,{childList:true});function avs(){var P=window.HBProfile;if(!P||!P.avatar)return;var rows=document.querySelectorAll(".card.lb .row .nm"),k=0;if(!document.getElementById("avcss")){var st=document.createElement("style");st.id="avcss";st.textContent=".card.lb .row .nm{position:relative}.card.lb .row .nm.hasav{padding-left:42px;display:block}.card.lb .row .nm .av{position:absolute;left:0;top:50%;margin-top:-17px;width:34px;height:34px;border-radius:50%;overflow:hidden;background:#2a1d12}.card.lb .row .nm .av>*{width:100%;height:100%;display:block;border-radius:50%}";document.head.appendChild(st)}for(var i=0;i<rows.length;i++){var nm=rows[i];if(nm.querySelector(".av"))continue;var b=nm.querySelector(".hbp-n");if(!b)continue;var d=document.createElement("span");d.className="av";d.innerHTML=P.avatar(b.getAttribute("data-hbp-name"));nm.insertBefore(d,nm.firstChild);nm.classList.add("hasav");k++}if(k){try{P.syncAvatars(document.querySelector(".card.lb"))}catch(e){}}}new MutationObserver(avs).observe(m,{childList:true,subtree:true});setInterval(avs,1500);if(location.hash==="#stats"){var tr=0,iv=setInterval(function(){var t=Array.from(document.querySelectorAll("a,button,span,div")).find(function(e){return e.children.length===0&&e.textContent.trim()==="Stats"&&e.offsetParent});if(t){t.click();clearInterval(iv)}else if(++tr>40)clearInterval(iv)},150)}
window.addEventListener("resize",function(){busy=0;fix()});m.addEventListener("click",function(e){var t=e.target,h=t.closest&&t.closest("h3[data-sec]");if(h){var k=h.getAttribute("data-sec");LG.open[k]=!LG.open[k];lgSync(m);return}var rr=t.closest&&t.closest(".card.lb>.row.hasmx");if(rr&&!t.closest(".hbp-n")&&!t.closest("a,button")){var nn=rr.querySelector(".hbp-n");if(nn)nn.click()}});m.addEventListener("keydown",function(e){var t=e.target;if((e.key==="Enter"||e.key===" ")&&t.getAttribute&&t.getAttribute("data-open")&&t.getAttribute("role")==="button"){e.preventDefault();t.click()}});fix()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();`;

/* glowmap loader: patched holemap served from /hm2.js, live card progress for pad and basket guidance */
export const GM2 = String.raw`(function(){var B="https://round.hbnightflyers.com/",EV={"2026-11-03":"hb-glow-doubles-tAP8Y5","2026-11-10":"hb-glow-doubles-af85rU","2026-11-17":"hb-glow-doubles-C1mFl8","2026-11-24":"hb-glow-doubles-wHLqmp","2026-12-01":"hb-glow-doubles-1ff5RM","2026-12-08":"hb-glow-doubles-Jxxe98","2026-12-15":"hb-glow-doubles-ZhDgeK","2026-12-22":"hb-glow-doubles-fFa7Lz","2026-12-29":"hb-glow-doubles-IXIyhd","2027-01-05":"hb-glow-doubles-KO28HJ","2027-01-12":"hb-glow-doubles-QMVCuu","2027-01-19":"hb-glow-doubles-SKyiWB","2027-01-26":"hb-glow-doubles-0dcPZ7","2027-02-02":"hb-glow-doubles-e1VM56","2027-02-09":"hb-glow-doubles-RMZ7an","2027-02-16":"hb-glow-doubles-ruQIc4","2027-02-23":"hb-glow-doubles-SxY608"};
window.HBMapEV=EV;var h=document.head;function css(u,abs){var l=document.createElement("link");l.rel="stylesheet";l.href=abs?u:B+u;h.appendChild(l)}
function js(u,cb,abs){var s=document.createElement("script");s.src=abs?u:B+u;s.onload=s.onerror=cb||function(){};h.appendChild(s)}
css("leaflet.css?v=1");css("holemap.css?v=15");
js("holedata.js?v=5",function(){js("mapx.js?v=4",function(){js("/hm2.js?v=5",function(){if(window.HoleMap)HoleMap.leaf=B+"leaflet.js?v=1";q()},1)})});
var LV=null,LD="",lastF=0;
function today(){try{return new Date().toLocaleDateString("en-CA",{timeZone:"America/Los_Angeles"})}catch(e){return""}}
function calc(w){var cards=(w.cards||[]).map(function(c){var ps=(w.players||[]).filter(function(p){return p.cardId===c.id&&!p.removed});if(!ps.length)return null;var n=0;for(var k=0;k<18;k++){if(ps.every(function(p){return Number((p.scores||[])[k])>0}))n=k+1;else break}return n}).filter(function(x){return x!==null});return cards}
function loadLive(){if(Date.now()-lastF<45000)return;lastF=Date.now();var x=new XMLHttpRequest();x.open("GET","/api/public-league",true);x.onload=function(){try{var d=JSON.parse(x.responseText),g=(Array.isArray(d)?d[0]:d).glow,t=today(),w=g&&g.weeks&&g.weeks[t];if(!w){LV=null;return}var c=calc(w);LV=c.length&&Math.min.apply(null,c)<18?{date:t,cards:c}:null}catch(e){LV=null}q()};x.send()}
window.HBLive=function(){return LV};
var t=0;function tick(){t=0;try{var M=window.HoleMap;if(!M||!M.attach||window.HBMapLock)return;
if(M.P&&!M.P.w.isConnected){M.P=null;M.ev="";M.L=null;M.sel=-1;M.exp=false}
var hw=document.getElementById("wk"),hm=document.getElementById("main");loadLive();
if(hw&&hm){var c2=hm.querySelector(":scope>.card:not(.hero)");if(!c2)return;if(!M.P)M.attach(hm,c2);var e2=EV[hw.value],lv=LV&&LV.date===hw.value?LV:null;M.sync({active:!!e2,event:e2||"",glow:true,cur:lv?Math.min(17,Math.min.apply(null,lv.cards)):-1,live:!!lv});return}
var pg=document.getElementById("scoringPage");if(!pg||!pg.classList.contains("active")){if(M.P)M.sync(null);return}
var sc=document.getElementById("scorecards");if(!sc||sc.parentNode!==pg)return;if(!M.P)M.attach(pg,sc);
var w=sc.querySelector("[data-scroll-week]"),d=w&&w.getAttribute("data-scroll-week"),e=d&&EV[d];
M.sync({active:!!e,event:e||"",glow:true,cur:-1})}catch(x){}}
function q(){if(!t)t=setTimeout(tick,250)}
window.HBMapShow=function(box,date){var M=window.HoleMap,e=EV[date];if(!M||!M.attach||!e||!box)return;window.HBMapLock=1;if(M.P){try{M.P.w.remove()}catch(x){}M.P=null}M.ev="";M.L=null;M.sel=-1;M.exp=false;M.attach(box,null);M.sync({active:true,event:e,glow:true,cur:-1})};
window.HBMapRelease=function(){if(!window.HBMapLock)return;window.HBMapLock=0;var M=window.HoleMap;if(M&&M.P){try{M.P.w.remove()}catch(x){}M.P=null;M.ev="";M.L=null;M.sel=-1;M.exp=false}q()};
new MutationObserver(q).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class","data-scroll-week"]});q()})();
`;

export const HM_CSS = HOME_CSS.split("\n").filter(function(l){return /\.hmp/.test(l)&&/^\S/.test(l)&&l.indexOf("#main")<0||/^\S/.test(l)&&/#main \.hmp/.test(l)}).map(function(l){return l.replace("#main ","")}).join("\n");

/* holemap patches: map rebuild after re-render, live-only pad/basket guidance */
export function patchHolemap(src){
 /* the shared map file already carries every public feature */
 if(src.indexOf("HBMAP_UNIFIED")>=0){var u=src,uo="var t=best&&d.S[best.id];return t?String(t[0]).replace(/\\s*\\([^)]*\\)\\s*$/,\"\"):\"\"}",un="var t=best&&bd<8&&d.S[best.id];return t?String(t[0]).replace(/\\s*\\([^)]*\\)\\s*$/,\"\"):\"\"}";if(u.split(uo).length===2)u=u.split(uo).join(un);return u}
 var s=src;
 var pairs=[
  ["function index(){if(IDX)return IDX;IDX={};var d=window.HBD;if(!d)return IDX;for(var id in d.h){var h=d.h[id],k=d.K[h[0]];(IDX[k]=IDX[k]||[]).push({id:id,b:d.n[h[1]]})}return IDX}","var VP={\"1\":[[33.699274,-118.007606],[33.699306,-118.007841],[33.699208,-118.00797],[33.699198,-118.00829],[33.699097,-118.00789]],\"2\":[[33.699473,-118.008558],[33.699368,-118.008612],[33.699337,-118.008589]],\"3\":[[33.698852,-118.00862],[33.698833,-118.008659],[33.698767,-118.00866],[33.698728,-118.008613]],\"4\":[[33.698488,-118.008985],[33.698331,-118.009141],[33.698213,-118.009087]],\"5\":[[33.698139,-118.009371],[33.698081,-118.009433],[33.698054,-118.009502]],\"6\":[[33.698313,-118.008814],[33.698411,-118.008639],[33.698294,-118.008948]],\"7\":[[33.698611,-118.00761],[33.698599,-118.007385],[33.698561,-118.007267]],\"8\":[[33.698829,-118.008137],[33.698763,-118.00833],[33.698776,-118.008496],[33.698895,-118.00849],[33.698915,-118.008233]],\"9\":[[33.698954,-118.007445],[33.699033,-118.007428],[33.698973,-118.007367],[33.698916,-118.007168]],\"10\":[[33.697679,-118.006795],[33.697597,-118.00685],[33.697598,-118.006625],[33.697605,-118.006911]],\"11\":[[33.697599,-118.007656],[33.697529,-118.007733],[33.69751,-118.008008]],\"12\":[[33.697599,-118.007964],[33.697572,-118.008187],[33.697486,-118.008138]],\"13\":[[33.697522,-118.00938],[33.697526,-118.009538]],\"14\":[[33.697909,-118.008651],[33.697908,-118.008479]],\"15\":[[33.69774,-118.008553],[33.697686,-118.008795]],\"16\":[[33.69805,-118.007275],[33.698166,-118.007319],[33.698163,-118.007204],[33.698177,-118.00701]],\"17\":[[33.698118,-118.008466],[33.698033,-118.008668],[33.698022,-118.008514]],\"18\":[[33.698374,-118.007596],[33.698326,-118.007386],[33.698327,-118.007108]]};function index(){if(IDX)return IDX;IDX={};var d=window.HBD;if(!d)return IDX;for(var id in d.h){var h=d.h[id],k=d.K[h[0]];(IDX[k]=IDX[k]||[]).push({id:id,b:d.n[h[1]]});var mN=/>(\\d+)$/.exec(id);if(mN&&VP[mN[1]])VP[mN[1]].forEach(function(c){IDX[k].push({id:id,b:c})})}return IDX}"],
  ["pcs=cs+(x.pk?\" keep\":\"\")+(!x.pk&&x.n===M.cur?\" pull\":\"\")","pcs=cs+(M.glow&&!x.pk&&x.n===M.cur?\" pull\":\"\")"],
  ["bcs=cs+(x.bk?\" keep\":\"\")+(!x.bk&&x.n===M.cur?\" pull\":\"\")","bcs=cs+(M.glow&&!x.bk&&x.n===M.cur?\" pull\":\"\")"],
  ["function rows(){var r=M.L?","function nm2(h){var d=window.HBD;if(!d||!d.h)return\"\";var pad=\"\",bk=\"\",bd=40;for(var id in d.h){var e=d.h[id],k=d.K[e[0]]||\"\",t=d.S[id];if(!t)continue;var l=String(t[0]),q=l.indexOf(\" (\"),a;if(q>0)l=l.slice(0,q);a=l.split(\" to \");if(a.length<2)continue;if(!pad&&k.split(\"|\")[0]===h.hid){pad=a[0];var w=[\"Short \",\"Main \",\"Near pad \"];for(var j=0;j<3;j++)if(pad.indexOf(w[j])===0)pad=\"Pad \"+pad.slice(w[j].length)}var m=mdist(d.n[e[1]],h.basket);if(m<bd){bd=m;bk=a[1]}}return pad&&bk?pad+\" to \"+bk:\"\"}\nfunction rows(){var r=M.L?"],
  ["label:s.label||nm(h)}}):[];","label:s.label||nm(h)||nm2(h)}}):[];"],
  ["M.attach=function(card,before){if(M.P)return;","M.attach=function(card,before){if(M.P)return;if(M.map){try{M.map.remove()}catch(e){}M.map=null;M.g=null;M.mx=null;M._fk=\"\"}"],
  ["P.dt.appendChild(pulls(x));","var __lp=window.HBLive&&HBLive(),__pw=M.glow&&M.live&&__lp?livePulls(x,__lp):null;P.w.classList.toggle(\"live\",!!(M.live&&__lp));if(__pw)P.dt.appendChild(__pw);"],
  ["M.sync=function(i){var P=M.P;if(!P)return;","M.sync=function(i){var P=M.P;if(!P)return;M.live=!!(i&&i.live);"],
  ["function det(r){","function livePulls(x,L){function cnt(n){var c=0;L.cards.forEach(function(t){if(t<n-1)c++});return c}\n function free(r){return cnt(x.n)===0&&!(r&&cnt(r)>0)}\n var p=free(x.pk),b=free(x.bk);if(!p&&!b)return null;var w=el(\"div\",\"hmp-pl\");w.appendChild(el(\"span\",\"hmp-pp go\",p&&b?\"Pull pad + basket\":p?\"Pull pad\":\"Pull basket\"));return w}\nfunction det(r){"],
  ["P.ch.appendChild(al)}r.forEach(","P.ch.appendChild(al)}var cg=el(\"div\",\"hmp-cg\");P.ch.appendChild(cg);r.forEach("],
  ["P.ch.appendChild(b)});","cg.appendChild(b)});"]
 ];
 pairs.forEach(function(q){if(s.split(q[0]).length!==2)throw new Error("hm pair "+q[0].slice(0,40));s=s.split(q[0]).join(q[1])});
 return s}

export const LINK_CSS=".hbp-n{text-decoration:none!important;border-bottom:1px dotted #a9b985;cursor:pointer;display:inline-block!important;width:auto!important;max-width:100%;align-self:flex-start}.nofg .hbp-top>*+*{margin-left:.5em}.nofg .hbp-hero>*+*{margin-left:.9em}.nofg .hbp-chips>*{margin:.3em .35em 0 0}.nofg .hbp-tabs>*+*{margin-left:.3em}.nofg .hbp-sum>*{margin-right:.9em}.nofg .hbp-body>*+*{margin-top:.7em}.nofg .hbp-list>*+*{margin-top:.35em}.nofg .hbp-links>*{margin:.3em .5em 0 0}.nofg .hbp-dd-h>*+*{margin-left:.6em}.nofg .hbp-dd-f>*+*{margin-left:.5em}.nofg .hbp-jump>*+*{margin-left:.4em}.nofg .acechip>*+*{margin-left:18px}.nofg .acechip b,.nofg .acechip i{margin-left:6px;font-style:normal}";

const NOFG='(function(){function g(){try{var d=document.createElement("div"),a=document.createElement("i"),b=document.createElement("i");d.style.cssText="display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden";a.style.height="1px";b.style.height="1px";d.appendChild(a);d.appendChild(b);document.body.appendChild(d);var ok=d.offsetHeight===3;document.body.removeChild(d);if(!ok)document.documentElement.className+=" nofg"}catch(e){}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",g);else g()})();';
export const LINK_JS=NOFG+'(function(){var n=0;function f(){if(n)return;n=1;try{var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null,false),x,a=[];while(x=w.nextNode()){if(/Trophy Race/i.test(x.nodeValue)&&!/SCRIPT|STYLE/.test(x.parentNode.tagName))a.push(x)}a.forEach(function(y){y.nodeValue=y.nodeValue.replace(/Trophy Race/ig,"Season")})}catch(e){}n=0}function g(){f();new MutationObserver(f).observe(document.body,{childList:true,subtree:true,characterData:true})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",g);else g()})();';