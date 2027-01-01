/* HBProfile: player stats card with drill-down (stat -> rounds -> hole-by-hole), share card. Works on any HBNF page. */
(function(root){
var H=root.HBStats,M=null,stack=[],ov=null,OPT={base:"",scorecard:function(d){return"glow.html?week="+d+"#scoringPage"},skinsCard:function(d){return"skins.html?week="+d}};
var CSS='.hbp{position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:rgba(8,5,3,.72);display:flex;align-items:flex-end;justify-content:center;font-family:inherit;-webkit-font-smoothing:antialiased}'+
'.hbp *{box-sizing:border-box}.hbp-box{position:relative;width:100%;max-width:760px;height:94%;background:var(--hbp-bg,#150d07);color:var(--hbp-text,#f3e9dc);border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -10px 40px rgba(0,0,0,.5);border:1px solid var(--hbp-line,rgba(255,255,255,.12))}'+
'@media(min-width:800px){.hbp{align-items:center}.hbp-box{height:90%;border-radius:22px}}'+
'.hbp-top{display:flex;align-items:center;gap:.5em;padding:calc(.7em + 4px) .9em .6em;border-bottom:1px solid var(--hbp-line,rgba(255,255,255,.12));flex:none}.hbp-top b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.05em}'+
'.hbp-btn{border:1px solid var(--hbp-line,rgba(255,255,255,.18));background:var(--hbp-raised,rgba(255,255,255,.07));color:inherit;border-radius:999px;height:2.4em;min-width:2.4em;padding:0 .9em;font:inherit;font-weight:700;font-size:.9em;cursor:pointer;white-space:nowrap}.hbp-btn.pri{background:var(--hbp-acc,#c9a45c);color:#150d07;border-color:transparent}'+
'.hbp-body{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:.9em .9em 2em;display:flex;flex-direction:column;gap:1em}'+
'.hbp-hero{display:flex;gap:.9em;align-items:center;padding:1em;border-radius:18px;background:linear-gradient(135deg,var(--hbp-acc2,#3b2a17),var(--hbp-raised,#241608));border:1px solid var(--hbp-line,rgba(255,255,255,.12))}'+
'.hbp-av{all:unset;box-sizing:border-box;flex:none;position:relative;width:5.4em;height:5.4em;border-radius:50%;background:#0e0804;border:2px solid var(--hbp-acc,#c9a45c);cursor:pointer}.hbp-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}.hbp-av .ed{position:absolute;right:-.2em;bottom:-.2em;width:1.9em;height:1.9em;border-radius:50%;background:var(--hbp-acc,#c9a45c);color:#150d07;display:grid;place-items:center;border:2px solid var(--hbp-bg,#150d07)}.hbp-av .ed svg{width:1em;height:1em}.hbp-av:active{filter:brightness(1.15)}.hbp-lnk{all:unset;cursor:pointer;font-size:.8em;opacity:.7;text-decoration:underline;text-underline-offset:2px}.hbp-lnk:active{opacity:1}.hbp-lnk[hidden]{display:none}.hbp-avs{font-size:.78em;opacity:.75;margin-top:.3em;min-height:1.2em}.hbp-hero h2{margin:0;font-size:1.55em;line-height:1.1;letter-spacing:-.02em}.hbp-tag{opacity:.7;font-size:.9em;margin-top:.15em}.hbp-chips{display:flex;flex-wrap:wrap;gap:.35em;margin-top:.5em}.hbp-chip{font-size:.78em;font-weight:700;padding:.25em .7em;border-radius:999px;background:rgba(255,255,255,.1)}'+
'.hbp h3{margin:.2em 0 .1em;font-size:.78em;letter-spacing:.09em;text-transform:uppercase;opacity:.65}'+
'.hbp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.6em,1fr));gap:.5em}.hbp-tile{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:.15em;padding:.75em .8em;border-radius:14px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));min-width:0}.hbp-tile:active{filter:brightness(1.2)}.hbp-tile span{font-size:.78em;opacity:.7}.hbp-tile b{font-size:1.55em;letter-spacing:-.02em}.hbp-tile i{font-style:normal;font-size:.74em;color:var(--hbp-acc,#c9a45c)}.hbp-tile.na{opacity:.45}'+
'.hbp-list{display:flex;flex-direction:column;gap:.35em}.hbp-row{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:1fr auto;gap:.1em .8em;align-items:center;padding:.7em .85em;border-radius:12px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));width:100%}.hbp-row:active{filter:brightness(1.2)}.hbp-row small{opacity:.65;grid-column:1}.hbp-row .v{grid-row:1/3;grid-column:2;font-weight:800;font-size:1.1em;text-align:right}.hbp-row.plain{cursor:default}'+
'.hbp-tb{width:100%;border-collapse:collapse;font-size:.95em}.hbp-tb th{font-size:.72em;text-transform:uppercase;letter-spacing:.06em;opacity:.6;text-align:left;padding:.3em .4em}.hbp-tb td{padding:.45em .4em;border-top:1px solid var(--hbp-line,rgba(255,255,255,.1))}.hbp-tb .r{text-align:right}.hbp-tb .g{color:#8fd39a;font-weight:800}.hbp-tb .b{color:#e88a7a}.hbp-tb .e{font-weight:800}'+
'.hbp-links a.hbp-btn{display:inline-flex;align-items:center}.hbp-links{display:flex;flex-wrap:wrap;gap:.5em}.hbp-links a{color:inherit;text-decoration:none}.hbp-name{color:var(--hbp-acc,#c9a45c);cursor:pointer;font-weight:700;text-decoration:underline dotted}.hbp-note{opacity:.6;font-size:.85em}'+
'.hbp-n{cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}'+
'.hbp-tile.open{border-color:var(--hbp-acc,#c9a45c);background:var(--hbp-raised,rgba(255,255,255,.1))}'+
'.hbp-dd{border-radius:16px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-acc,#c9a45c);padding:.6em .6em .7em;display:flex;flex-direction:column;gap:.35em}.hbp-dd-h{display:flex;align-items:baseline;gap:.6em;padding:0 .3em}.hbp-dd-h b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hbp-dd-h small{opacity:.6;white-space:nowrap}'+
'.hbp-lb{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:2.2em 1fr auto;align-items:center;gap:.5em;padding:.5em .6em;border-radius:10px;width:100%;height:2.5em}.hbp-lb:active{filter:brightness(1.2)}.hbp-lb.me{background:rgba(201,164,92,.18);font-weight:800}.hbp-lb .pl{opacity:.7;font-weight:700}.hbp-lb .v{font-weight:800}.hbp-lb.gap{cursor:default;height:1.2em;opacity:.5;justify-content:center;text-align:center;grid-template-columns:1fr}'+
'.hbp-jump{flex:none;position:sticky;top:-.9em;z-index:3;display:flex;gap:.4em;overflow-x:auto;scrollbar-width:none;margin:0 -.9em;padding:.55em .9em;background:var(--hbp-bg,#150d07);border-bottom:1px solid var(--hbp-line,rgba(255,255,255,.12))}.hbp-jump::-webkit-scrollbar{display:none}.hbp-jump button{all:unset;flex:none;cursor:pointer;padding:.4em .85em;border-radius:999px;background:var(--hbp-surface,rgba(255,255,255,.08));border:1px solid var(--hbp-line,rgba(255,255,255,.16));font-size:.82em;font-weight:700;white-space:nowrap}.hbp-jump button:active{filter:brightness(1.25)}'+
'.hbp-more{position:absolute;left:0;right:0;bottom:0;height:6em;display:flex;align-items:flex-end;justify-content:center;padding-bottom:1em;background:linear-gradient(to top,var(--hbp-bg,#150d07) 25%,rgba(21,13,7,0));pointer-events:none;transition:opacity .25s;z-index:4}.hbp-more.off{opacity:0}.hbp-more button{all:unset;pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:.5em;padding:.6em 1.1em;border-radius:999px;background:var(--hbp-acc,#c9a45c);color:#150d07;font-weight:800;font-size:.92em;box-shadow:0 4px 16px rgba(0,0,0,.45)}.hbp-more.off button{pointer-events:none}.hbp-more svg{width:1.1em;height:1.1em;animation:hbpb 1.4s ease-in-out infinite}@keyframes hbpb{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}@media(prefers-reduced-motion:reduce){.hbp-more svg{animation:none}}'+
'.hbp-dd-f{display:flex;gap:.5em;justify-content:flex-end;padding:.2em .2em 0}'+
'@media(max-width:799px){.hbp{background:var(--hbp-bg,#150d07)}.hbp-box{height:100%;border-radius:0;border:0;box-shadow:none}.hbp-top{padding-top:calc(env(safe-area-inset-top,0px) + 12px)}}';
CSS+="\n@media(max-width:600px){\nhtml:root:root .hbp-box .hbp-top{padding:6px 12px!important;min-height:0!important}\nhtml:root:root .hbp-box .hbp-top .hbp-btn{padding:0 14px;min-height:34px;height:34px}\nhtml:root:root .hbp-box .hbp-body{padding:8px 10px!important}\nhtml:root:root .hbp-box .hbp-hero{padding:8px 10px!important;margin:0 0 8px!important;min-height:0!important}\nhtml:root:root .hbp-box .hbp-hero .hbp-av{width:46px!important;height:46px!important;flex:none}\nhtml:root:root .hbp-box .hbp-hero .hbp-av img{width:42px!important;height:42px!important}\nhtml:root:root .hbp-box .hbp-hm h2{font-size:20px!important;margin:0!important;line-height:1.15}\nhtml:root:root .hbp-box .hbp-chips{margin:2px 0 0!important}\nhtml:root:root .hbp-box .hbp-chips *{font-size:11px!important;padding:2px 8px!important;min-height:0!important}\nhtml:root:root .hbp-box .hbp-avs{display:none}\nhtml:root:root .hbp-box .hbp-tabs{margin:0 0 6px!important}\nhtml:root:root .hbp-box .hbp-tabs button{min-height:34px!important;padding:0 8px!important;font-size:14px!important}\nhtml:root:root .hbp-box .hbp-body h3{margin:6px 0 4px!important;font-size:11px!important}\nhtml:root:root .hbp-box .hbp-tiles{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important}\nhtml:root:root .hbp-box .hbp-tile{min-height:0!important;height:auto!important;padding:4px 6px!important;border-radius:10px!important;text-align:left}\nhtml:root:root .hbp-box .hbp-tile>span{font-size:9.5px!important;line-height:1.15!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}\nhtml:root:root .hbp-box .hbp-tile>b{font-size:17px!important;line-height:1.15!important;display:block}\nhtml:root:root .hbp-box .hbp-tile>i{font-size:9.5px!important;line-height:1.15!important;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\nhtml:root:root .hbp-box .hbp-body{display:flex!important;flex-direction:column}\nhtml:root:root .hbp-box .hbp-body>*{flex:none}\nhtml:root:root .hbp-box .hbp-body>.hbp-tiles{grid-auto-rows:minmax(56px,1fr)!important}\nhtml:root:root .hbp-box .hbp-body>.hbp-tiles:nth-child(4){flex:2 1 auto}\nhtml:root:root .hbp-box .hbp-body>.hbp-tiles:nth-child(6){flex:3 1 auto}\nhtml:root:root .hbp-box .hbp-tile{display:flex!important;flex-direction:column;justify-content:center;padding:6px 8px!important;overflow:hidden}\nhtml:root:root .hbp-box .hbp-tile>b{font-size:clamp(16px,min(2.7vh,5.6vw),24px)!important;white-space:nowrap}\nhtml:root:root .hbp-box .hbp-tile>span{font-size:11.5px!important;white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\nhtml:root:root .hbp-box .hbp-tile>i{font-size:11px!important;line-height:1.2!important}\nhtml:root:root .hbp-box .hbp-body h3{margin:10px 0 6px!important;font-size:12px!important}\n}\n.hbp .hbp-box{max-width:980px}\n@media(min-width:800px){.hbp .hbp-box{height:min(92%,800px)}}\n.hbp .hbp-body{gap:.7em;padding:.7em .9em 1.1em}\n.hbp .hbp-hero{padding:.55em .8em;gap:.8em;border-radius:16px}\n.hbp .hbp-av{width:3.8em;height:3.8em}.hbp .hbp-av .ed{width:1.5em;height:1.5em}\n.hbp .hbp-hero h2{font-size:1.35em}\n.hbp .hbp-hm{min-width:0;flex:1}\n.hbp .hbp-chips{display:flex;flex-wrap:wrap;gap:.3em;margin-top:.3em}\n.hbp .hbp-tabs{display:flex;gap:.3em;flex:none}\n.hbp .hbp-tabs button{all:unset;box-sizing:border-box;flex:1 1 0;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 .6em;border-radius:999px;border:1px solid var(--hbp-line,rgba(255,255,255,.18));background:var(--hbp-surface,rgba(255,255,255,.06));font-weight:700;font-size:.9em;cursor:pointer;white-space:nowrap}\n.hbp .hbp-tabs button.on{background:var(--hbp-acc,#c9a45c);color:#150d07;border-color:transparent}\n.hbp h3{margin:.3em 0 0}\n.hbp .hbp-tiles{grid-template-columns:repeat(auto-fill,minmax(6.8em,1fr));gap:.35em}\n.hbp .hbp-tile{padding:.45em .6em;border-radius:12px;gap:.05em}.hbp .hbp-tile b{font-size:1.2em}\n.hbp .hbp-tile span{font-size:max(.72em,11px)}.hbp .hbp-tile i{font-size:max(.7em,11px)}\n.hbp .hbp-rmore{padding:8px 12px;font-size:12px;opacity:.65;text-align:center;border-top:1px solid var(--hbp-line,rgba(255,255,255,.12))}.hbp-body>*{flex:none}.hbp-rsum{display:flex;border:1px solid var(--hbp-line,rgba(255,255,255,.12));border-radius:12px;overflow:hidden;margin:0 0 6px}.hbp-rsum span{flex:1 1 0;min-width:0;text-align:center;padding:5px 4px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.9}.hbp-rsum span+span{border-left:1px solid var(--hbp-line,rgba(255,255,255,.12))}.hbp-rsum b{display:block;font-size:18px;letter-spacing:0}.hbp-rl{border:1px solid var(--hbp-line,rgba(255,255,255,.12));border-radius:12px;background:var(--hbp-surface,rgba(255,255,255,.06));overflow:hidden}.hbp-rr{all:unset;box-sizing:border-box;cursor:pointer;display:grid;width:100%;grid-template-columns:2.6em minmax(0,1fr) auto;grid-column-gap:10px;column-gap:10px;grid-row-gap:6px;row-gap:6px;align-items:center;padding:9px 12px;min-height:52px}.hbp-rr+.hbp-rr{border-top:1px solid var(--hbp-line,rgba(255,255,255,.12))}.hbp-rr .pl{text-align:center;font-size:20px;font-weight:800;line-height:1}.hbp-rr .pl.w{color:#b4c58f}.hbp-rr small{display:block;font-size:11px;font-weight:600;opacity:.65;margin-top:3px}.hbp-rr .wh{min-width:0}.hbp-rr .wh b{display:block;font-size:15px}.hbp-rr .wh small{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hbp-rr .v{font-size:22px;font-weight:800;text-align:right}.hbp-rr .s{grid-column:1/-1;display:flex}.hbp-rr .s i{flex:1 1 0;min-width:0;margin-left:2px;height:18px;line-height:18px;border-radius:4px;font-size:11px;font-style:normal;font-weight:800;text-align:center;background:rgba(255,255,255,.07);color:rgba(244,233,214,.75)}.hbp-rr .s i.turn{margin-left:8px}.hbp-rr .s i.bd{background:rgba(143,211,154,.24);color:#a8e0b0}.hbp-rr .s i.eg{background:#8fd39a;color:#150d07}.hbp-rr .s i.bg{background:rgba(232,138,122,.26);color:#f0a598}.hbp-rr .s i.db{background:#e88a7a;color:#150d07}@media (min-width:760px){.hbp-rr{grid-template-columns:2.6em minmax(0,15em) minmax(0,1fr) 3em}.hbp-rr .s{grid-column:3;grid-row:1}.hbp-rr .v{grid-column:4;grid-row:1}}.hbp-cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.6em,1fr));gap:.35em}\n.hbp .hbp-rc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 .4em;padding:.4em .65em;border-radius:12px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));min-width:0;min-height:44px}\n.hbp .hbp-rc:active{filter:brightness(1.2)}.hbp .hbp-rc.plain{cursor:default}\n.hbp .hbp-rc b{font-size:.9em;white-space:nowrap}.hbp .hbp-rc .v{font-weight:800;font-size:1.05em;text-align:right}\n.hbp .hbp-rc small{grid-column:1/-1;opacity:.7;font-size:max(.74em,11px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.hbp .g{color:#8fd39a}.hbp .b{color:#e88a7a}\n.hbp .hbp-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(11.5em,1fr));gap:.4em}\n.hbp .hbp-pc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:2.6em 1fr auto;grid-template-rows:auto auto;gap:0 .6em;align-items:center;padding:.5em .65em;border-radius:14px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));min-width:0;min-height:44px}\n.hbp .hbp-pc img{grid-row:1/3;width:2.6em;height:2.6em;border-radius:50%;object-fit:cover}\n.hbp .hbp-pc b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hbp .hbp-pc .v{font-weight:800;font-size:1.15em}\n.hbp .hbp-pc small{grid-column:2/4;opacity:.7;font-size:max(.74em,11px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.hbp .hbp-rv{display:grid;grid-template-columns:1fr;gap:.7em}\n@media(min-width:800px){.hbp .hbp-rv.m{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start}}\n.hbp .hbp-nine{display:grid;grid-template-columns:3.4em repeat(9,minmax(0,1fr)) 2.8em;border:1px solid var(--hbp-line,rgba(255,255,255,.12));border-radius:12px;overflow:hidden;margin-bottom:.5em;text-align:center;font-variant-numeric:tabular-nums}\n.hbp .hbp-nine>*{padding:.38em 0;border-top:1px solid var(--hbp-line,rgba(255,255,255,.08));font-style:normal;text-decoration:none;display:block;line-height:1.3}\n.hbp .hbp-nine>.nh{border-top:0;background:rgba(255,255,255,.05);font-size:max(.78em,11px);opacity:.85}\n.hbp .hbp-nine>.np{opacity:.7;font-size:.9em}\n.hbp .hbp-nine>.nl{text-align:left;padding-left:.6em;font-size:max(.74em,11px);opacity:.75}\n.hbp .hbp-nine>.ns{font-weight:800}.hbp .hbp-nine>.nt{font-weight:800}\n.hbp .hbp-nine .ns.bd{color:#8fd39a}.hbp .hbp-nine .ns.eg{color:#150d07;background:#8fd39a}.hbp .hbp-nine .ns.bg{color:#e88a7a}.hbp .hbp-nine .ns.db{color:#150d07;background:#e88a7a}\n.hbp .hbp-mapbox{min-height:15em}.hbp .hbp-mapbox .hmp{margin:0!important;border-radius:14px!important}.hbp .hbp-mapbox .hmp-map{height:15em!important;min-height:0!important}\n.hbp .hbp-mapbox .hmp-ex:not(.hmp-ed){display:none}\n.hbp .hbp-fg{display:grid;grid-template-columns:repeat(auto-fill,minmax(20em,1fr));gap:.45em}\n.hbp .hbp-ft{border-radius:14px;background:var(--hbp-surface,rgba(255,255,255,.06));border:1px solid var(--hbp-line,rgba(255,255,255,.12));padding:.5em .65em}\n.hbp .hbp-ft.me{border-color:var(--hbp-acc,#c9a45c)}\n.hbp .hbp-ft .hd{display:grid;grid-template-columns:1.6em 1fr auto;gap:.5em;align-items:baseline}.hbp .hbp-ft .hd u{text-decoration:none;opacity:.7;font-weight:700}\n.hbp .hbp-ft .hd .v{font-weight:800}.hbp .hbp-ft .hd small{grid-column:2/4;opacity:.7}\n.hbp .hbp-ft .fs{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));text-align:center;font-size:.85em;margin-top:.25em;font-variant-numeric:tabular-nums}\n.hbp .hbp-ft .fs i{font-style:normal;padding:.15em 0;border-radius:6px}.hbp .hbp-ft .fs i.bd{color:#8fd39a;font-weight:800}.hbp .hbp-ft .fs i.eg{background:#8fd39a;color:#150d07;font-weight:800}.hbp .hbp-ft .fs i.bg{color:#e88a7a}.hbp .hbp-ft .fs i.db{background:#e88a7a;color:#150d07}\n.hbp .hbp-sum{display:flex;flex-wrap:wrap;gap:.3em .9em;align-items:baseline}.hbp .hbp-sum b{font-size:1.5em}.hbp-btn{min-height:44px;min-width:44px}.hbp-btn[data-act=close]{position:relative;flex:none;width:44px;height:44px;padding:0;line-height:1;border-radius:50%}.hbp-btn[data-act=close] svg{position:absolute;display:block;top:50%;left:50%;width:18px;height:18px;margin:-9px 0 0 -9px}.hbp-tb th{font-size:max(.72em,11px)}.hbp th{font-size:max(.78em,11px)}.hbp .hbp-chip{font-size:max(.78em,11.5px)}.hbp .hbp-tile span{font-size:max(.78em,11.5px)}@media(max-width:600px){html:root:root .hbp-box .hbp-top .hbp-btn[data-act=close]{width:36px;min-width:36px;height:36px;min-height:36px;padding:0}}.hbp .hbp-av .ed{right:-1px;bottom:-1px;width:17px;height:17px;border-width:1px}.hbp .hbp-av .ed svg{width:9px;height:9px}.hbp.hbp .hbp-box .hbp-body h3{font-size:12px}@media(max-width:370px){html:root:root:root .hbp .hbp-box.hbp-box .hbp-tile>i,html:root:root:root .hbp .hbp-box.hbp-box .hbp-tile>span{white-space:normal!important}html:root:root:root .hbp .hbp-box.hbp-box .hbp-tiles{grid-template-columns:repeat(3,minmax(0,1fr))!important}}.hbp .hbp-tile.na{opacity:1;color:#c4b699}.hbp .hbp-tile.na b,.hbp .hbp-tile.na i,.hbp .hbp-tile.na span{color:#c4b699;opacity:1}@media(max-width:600px){html:root:root:root .hbp .hbp-box .hbp-top .hbp-btn.hbp-btn{min-height:40px!important;height:40px!important}html:root:root:root .hbp .hbp-box .hbp-top .hbp-btn.hbp-btn[data-act=close]{width:40px;min-width:40px}html:root:root:root .hbp .hbp-box .hbp-tabs.hbp-tabs button{min-height:40px!important}html:root:root:root .hbp .hbp-box .hbp-body.hbp-body h3{font-size:11px!important}}";
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmtDate(d){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(d);if(!m)return d;var dt=new Date(+m[1],+m[2]-1,+m[3]);return dt.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function ord(n){var s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
/* ---------- avatars: generated flying-disc default + shared custom photos (anyone can change any photo, no login) ---------- */
var AVU="https://hbnightflyers.com/_sb/rest/v1/player_avatars",AVK="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC",AVC={},AVP=null,DISC={};
function avKey(k){return String(k).trim().toLowerCase()}
function hash32(t){var h=2166136261;t=avKey(t);for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulb(a){return function(){a=(a+1831565813)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function drawDisc(x,cx,cy,r,key){var R=mulb(hash32(key)),hue=Math.floor(R()*360),hue2=(hue+160+Math.floor(R()*50))%360,N=8+Math.floor(R()*8),A=.13+R()*.17,P=.5+R()*.35,ph=R()*6.283,tw=R()*1.4-.7,k,i,t,a,rr;
 x.save();x.beginPath();x.arc(cx,cy,r,0,6.2832);x.clip();
 var bg=x.createRadialGradient(cx,cy,0,cx,cy,r);bg.addColorStop(0,"hsl("+hue2+",55%,22%)");bg.addColorStop(1,"hsl("+hue2+",60%,10%)");x.fillStyle=bg;x.fillRect(cx-r,cy-r,2*r,2*r);
 var g=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,"hsl("+hue+",95%,64%)");g.addColorStop(1,"hsl("+((hue+35)%360)+",90%,48%)");x.fillStyle=g;
 var S=28;for(k=0;k<N;k++){var b0=k*6.2832/N,w=3.1416/N;x.beginPath();
  for(i=0;i<=S;i++){t=.14+.86*i/S;a=b0+A*Math.sin(6.2832*t/P+ph)*3+tw*t;rr=t*r;x[i?"lineTo":"moveTo"](cx+rr*Math.cos(a),cy+rr*Math.sin(a))}
  for(i=S;i>=0;i--){t=.14+.86*i/S;a=b0+w+A*Math.sin(6.2832*t/P+ph)*3+tw*t;rr=t*r;x.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a))}
  x.closePath();x.fill()}
 x.fillStyle="hsl("+hue2+",55%,9%)";x.beginPath();x.arc(cx,cy,r*.13,0,6.2832);x.fill();
 var gl=x.createRadialGradient(cx-r*.35,cy-r*.45,0,cx-r*.35,cy-r*.45,r*1.1);gl.addColorStop(0,"rgba(255,255,255,.28)");gl.addColorStop(.5,"rgba(255,255,255,0)");x.fillStyle=gl;x.fillRect(cx-r,cy-r,2*r,2*r);
 x.restore();x.lineWidth=Math.max(1,r*.05);x.strokeStyle="rgba(255,255,255,.35)";x.beginPath();x.arc(cx,cy,r-x.lineWidth/2,0,6.2832);x.stroke()}
var SC=(document.currentScript&&document.currentScript.src||"").replace(/[^\/]*$/,""),LG=null,LGOK=0,LGI=0;
function tagOf(key){var p=M&&M.profiles&&M.profiles[key];if(!p){var k=avKey(key);for(var n in (M&&M.profiles||{}))if(avKey(n)===k){p=M.profiles[n];break}}return p&&p.tag!=null?String(p.tag):""}
function brandAssets(){if(!root.HBTagDigits&&!brandAssets.td){brandAssets.td=1;var s=document.createElement("script");s.src=SC+"tagdigits.js?v=1";s.onload=function(){DISC={};avRefresh(document)};s.onerror=function(){};document.head.appendChild(s)}
 if(!LG){var u=[SC+"hbnf-bone-ink-logo.png","/hbnf-bone-ink-logo.png"];if(location.hostname==="hbnightflyers.com")u.reverse();LG=new Image();LG.onload=function(){LGOK=1;DISC={};avRefresh(document)};LG.onerror=function(){if(++LGI<u.length)LG.src=u[LGI]};LG.src=u[0]}}
function brandReady(){brandAssets();return LGOK&&root.HBTagDigits}
/* default icon: HBNF logo (cream on bag-tag brown) with the player's tag number in place of the logo numeral, vector digits from tagdigits.js */
function drawBrand(x,cx,cy,r,tag){var s=2*r*1.02/512,ox=cx-256*s,oy=cy-256*s;x.save();x.beginPath();x.arc(cx,cy,r,0,6.2832);x.clip();x.fillStyle="#372c21";x.fillRect(cx-r,cy-r,2*r,2*r);x.drawImage(LG,ox,oy,512*s,512*s);
 x.fillStyle="#372c21";x.fillRect(ox+232*s,oy+168*s,110*s,126*s);if(tag)root.HBTagDigits.draw(x,tag,ox+287*s,oy+233*s,170*s,"#f6edde",104*s);
 x.restore();x.lineWidth=Math.max(1,r*.05);x.strokeStyle="#c9a45c";x.beginPath();x.arc(cx,cy,r-x.lineWidth/2,0,6.2832);x.stroke()}
function drawIcon(x,cx,cy,r,key){if(brandReady())drawBrand(x,cx,cy,r,tagOf(key));else drawDisc(x,cx,cy,r,key)}
/* an icon never depends on the host having opened a profile first: with no model yet, load it and redraw (tag numbers) */
var MP=null;function needModel(){if(M||MP||!root.HBStats||!root.HBStats.load)return;MP=root.HBStats.load().then(function(m){if(!M)M=m;DISC={};avRefresh(document)}).catch(function(){MP=null})}
function discURL(key){needModel();var k=avKey(key),t=tagOf(key),ck=k+"|"+t+"|"+(LGOK&&root.HBTagDigits?1:0);if(!DISC[ck]){var c=document.createElement("canvas");c.width=c.height=160;drawIcon(c.getContext("2d"),80,80,80,k);try{DISC[ck]=c.toDataURL("image/png")}catch(e){DISC[ck]=""}}return DISC[ck]}
function avSrc(key,big){var a=AVC[avKey(key)];var u=a&&(big?(a.img||a.thumb):(a.thumb||a.img));return u||discURL(key)}
function avImg(key,big,cls){return'<img'+(cls?' class="'+cls+'"':'')+' data-av="'+esc(key)+'"'+(big?' data-big="1"':'')+' alt="" src="'+avSrc(key,big)+'">'}
function avRefresh(scope){[].forEach.call((scope||document).querySelectorAll("img[data-av]"),function(im){var s=avSrc(im.getAttribute("data-av"),im.hasAttribute("data-big"));if(im.getAttribute("src")!==s)im.setAttribute("src",s)})}
function avLoad(){if(!AVP)AVP=fetch(AVU+"?select=key,thumb,updated_at",{headers:{apikey:AVK,Authorization:"Bearer "+AVK},cache:"no-store"}).then(function(r){return r.ok?r.json():[]}).then(function(rows){rows.forEach(function(r){var o=AVC[r.key]||(AVC[r.key]={});if(r.thumb)o.thumb=r.thumb})}).catch(function(){});return AVP}
function avBig(key){var k=avKey(key);if(!AVC[k]||AVC[k].img||AVC[k].big)return Promise.resolve();AVC[k].big=1;return fetch(AVU+"?key=eq."+encodeURIComponent(k)+"&select=img",{headers:{apikey:AVK,Authorization:"Bearer "+AVK},cache:"no-store"}).then(function(r){return r.json()}).then(function(rows){if(rows&&rows[0]&&rows[0].img)AVC[k].img=rows[0].img}).catch(function(){})}
function avSync(scope,key){return avLoad().then(function(){avRefresh(scope);return key?avBig(key):0}).then(function(){avRefresh(scope)})}
function avSave(key,img,th){var k=avKey(key),h={apikey:AVK,Authorization:"Bearer "+AVK,"Content-Type":"application/json"};
 if(!img)return fetch(AVU+"?key=eq."+encodeURIComponent(k),{method:"DELETE",headers:h}).then(function(r){if(!r.ok)throw 0;delete AVC[k]});
 h.Prefer="resolution=merge-duplicates,return=minimal";return fetch(AVU+"?on_conflict=key",{method:"POST",headers:h,body:JSON.stringify({key:k,img:img,thumb:th,updated_at:new Date().toISOString()})}).then(function(r){if(!r.ok)throw 0;AVC[k]={img:img,thumb:th}})}
function photoJpegs(f,cb){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){function sq(n,q){var c=document.createElement("canvas");c.width=c.height=n;var x=c.getContext("2d"),s=Math.min(im.width,im.height);x.fillStyle="#0e0804";x.fillRect(0,0,n,n);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,n,n);return c.toDataURL("image/jpeg",q)}var a=sq(200,.82),b=sq(64,.78);URL.revokeObjectURL(u);cb(a,b)};im.onerror=function(){URL.revokeObjectURL(u);cb(null)};im.src=u}
function avStatus(m){var e=document.getElementById("hbp-avs");if(e)e.textContent=m||""}
function changePhoto(key){var i=document.createElement("input");i.type="file";i.accept="image/*";i.style.display="none";document.body.appendChild(i);
 i.onchange=function(){var f=i.files&&i.files[0];i.remove();if(!f)return;avStatus("Saving photo…");
  photoJpegs(f,function(a,b){if(!a){avStatus("Couldn't read that image. Try a JPG or PNG.");return}
   avSave(key,a,b).then(function(){paint();avStatus("Photo updated.")}).catch(function(){avStatus("Couldn't save the photo. Check your connection and try again.")})})};
 i.click()}
function removePhoto(key){avStatus("Resetting…");avSave(key,null).then(function(){paint();avStatus("Icon reset.")}).catch(function(){avStatus("Couldn't reset the photo. Try again.")})}
function avLoadImage(key,cb){var u=avSrc(key,true);if(!AVC[avKey(key)]){cb(null);return}avBig(key).then(function(){var im=new Image();im.onload=function(){cb(im)};im.onerror=function(){cb(null)};im.src=avSrc(key,true)})}
var ICON_ED='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
var ICON_DN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
function handle(p){var u=root.HBUSERS||{};var h=u[String(p.name).toLowerCase()];return h?"@"+h:""}
function initials(n){return n.split(/\s+/).map(function(x){return x[0]}).join("").slice(0,2).toUpperCase()}
function val(st,p){var v=st.get(p);return v==null||!isFinite(v)?null:v}
function nameLink(n){var k=M.profiles[n]?n:null;return k?'<span class="hbp-name" data-p="'+esc(k)+'">'+esc(n)+'</span>':esc(n)}
/* stats are readable rows (name, rank, value), never tall tiles with small print */
CSS+="html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-body>.hbp-tiles{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-auto-rows:auto!important;flex:none!important;gap:0!important;border:1px solid var(--hbp-line,rgba(255,255,255,.12));border-radius:14px;overflow:hidden;background:var(--hbp-surface,rgba(255,255,255,.06))}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tiles>.hbp-tile{display:grid!important;grid-template-columns:minmax(0,1fr) auto;grid-column-gap:10px;column-gap:10px;align-content:center;height:auto!important;min-height:48px!important;padding:6px 12px!important;border:0!important;border-bottom:1px solid var(--hbp-line,rgba(255,255,255,.12))!important;border-radius:0!important;background:none;overflow:visible}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tiles>.hbp-tile>span{grid-column:1;grid-row:1;display:block!important;font-size:16px!important;line-height:1.2!important;opacity:1;font-weight:700}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tiles>.hbp-tile>i{grid-column:1;grid-row:2;font-size:13px!important;line-height:1.3!important}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tiles>.hbp-tile>b{grid-column:2;grid-row:1 / 3;align-self:center;font-size:22px!important;text-align:right}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tiles>.hbp-tile.open{background:rgba(201,164,92,.16)}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tiles>.hbp-dd{grid-column:1 / -1;border-radius:0;border-width:0 0 1px}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-body h3{font-size:13px!important;margin:6px 0 0!important}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-top .hbp-btn{min-height:36px!important;height:36px!important;font-size:15px!important}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-top .hbp-btn[data-act=close]{width:36px!important;min-width:36px!important}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tabs button{min-height:36px!important;font-size:15px!important}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-chips .hbp-chip{font-size:13px!important}@media(min-width:640px){html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-body>.hbp-tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important}html:root:root:root:root .hbp .hbp-box.hbp-box.hbp-box .hbp-tiles>.hbp-tile:nth-child(odd){border-right:1px solid var(--hbp-line,rgba(255,255,255,.12))!important}}";
function css(){if(document.getElementById("hbp-css"))return;var s=document.createElement("style");s.id="hbp-css";s.textContent=CSS;document.head.appendChild(s)}

/* drill kinds: which rounds contribute to a stat, newest first, with an outcome string */
function glowRounds(p,filter,out){return (p.glow.history||[]).filter(filter).map(function(x){return{kind:"g",date:x.date,h:x,out:out(x)}})}
function placeS(x){return(x.win?"1st":ord(x.place))+" of "+x.of}
function countIn(x,f){if(!x.scores||!x.pars)return null;var n=0;x.scores.forEach(function(v,i){v=Number(v);if(v>0&&f(v-x.pars[i],v,x.pars[i]))n++});return n}
function drill(st,p){
 var id=st.id,g=p.glow,s=p.skins,t=st.label,L=null,note="";
 if(st.group==="Arcade")return null;
 if(st.group==="Skins"){
  var hs=(s.history||[]).map(function(x){return{kind:"s",date:x.date,h:x,out:x.skins+" skin"+(x.skins===1?"":"s")+" · "+H.fmt.money(x.payout)}});
  if(/events|perevent/.test(id))L=hs;else if(/pay|money|win/i.test(id)&&!/rate/.test(id))L=hs.filter(function(r){return r.h.payout>0});
  else if(/skin|total|big|best|dry/i.test(id))L=hs.filter(function(r){return r.h.skins>0});
  else L=hs;return{title:t,rows:L,note:"Tuesday Skins events that count toward this stat."}}
 var all=glowRounds(p,function(){return true},function(x){return placeS(x)+" · "+H.fmt.rel(x.rel)});
 if(/win/.test(id)&&!/rate/.test(id))L=all.filter(function(r){return r.h.win&&!r.h.legacy});
 else if(/podium/.test(id))L=all.filter(function(r){return r.h.place<=3});
 else if(/money|pay|earn/.test(id))L=all.filter(function(r){return r.h.pay>0}).map(function(r){r.out=H.fmt.money(r.h.pay)+" · "+placeS(r.h);return r});
 else if(/bird/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d){return d<0})>0},function(x){return countIn(x,function(d){return d<0})+" birdie(s)"})}
 else if(/eagle/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d){return d<=-2})>0},function(x){return countIn(x,function(d){return d<=-2})+" eagle(s)"})}
 else if(/ace/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d,v){return v===1})>0},function(x){return"Hole-in-one"})}
 else if(/bogey|double/.test(id)){var dd=/double/.test(id);L=glowRounds(p,function(x){return countIn(x,function(d){return dd?d>=2:d===1})>0},function(x){return countIn(x,function(d){return dd?d>=2:d===1})+" holes"})}
 else if(/^glow_par/.test(id)||/par_rate|pars/.test(id)){L=glowRounds(p,function(x){return countIn(x,function(d){return d===0})>0},function(x){return countIn(x,function(d){return d===0})+" pars"})}
 else if(/best|low|score|rel|avg|raw/.test(id)){L=all.slice().sort(function(a,b){return a.h.rel-b.h.rel||(a.h.date<b.h.date?1:-1)});note=""}
 else L=all;
 return{title:t,rows:L,note:note}}

/* ---------- views ---------- */
function frame(title,body,backable,extra){return'<div class="hbp-top">'+(backable?'<button class="hbp-btn" data-act="back" aria-label="Back">‹ Back</button>':'')+'<b>'+esc(title)+'</b>'+(extra||'')+'<button class="hbp-btn" data-act="close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="hbp-body" id="hbp-b">'+body+'</div>'}
function tile(p,id,lab){var st=M.statById[id];if(!st)return"";var v=val(st,p),r=v==null?null:H.rankOf(M,id,p.key);return'<button class="hbp-tile'+(v==null?" na":"")+'" data-stat="'+id+'"><span>'+esc(lab||st.label)+'</span><b>'+(v==null?"—":esc(st.fmt(v)))+'</b><i>'+(r?(r.tie?"T":"#")+r.place+" of "+r.of+" ›":"See rounds ›")+'</i></button>'}
var MORE=null;
function jump(id){var b=document.getElementById("hbp-b"),e=document.getElementById(id);if(!b||!e)return;var jb=b.querySelector(".hbp-jump"),off=(jb?jb.offsetHeight:0)+6;b.scrollTo({top:Math.max(0,b.scrollTop+e.getBoundingClientRect().top-b.getBoundingClientRect().top-off),behavior:"smooth"})}
function moreHint(t){var old=ov&&ov.querySelector(".hbp-more");if(old)old.remove();var b=document.getElementById("hbp-b");if(!b||t.stat||t.round||!MORE)return;
 if(b.scrollHeight<=b.clientHeight+60)return;
 var m=document.createElement("div");m.className="hbp-more";m.innerHTML='<button data-jump="'+MORE+'">More stats &amp; rounds '+ICON_DN+'</button>';ov.firstChild.appendChild(m);
 var hide=function(){if(b.scrollTop>40)m.classList.add("off");else m.classList.remove("off")};b.addEventListener("scroll",hide,{passive:true});hide()}
function sgn(v){return v>0?"+"+v.toFixed(1):v<0?"−"+Math.abs(v).toFixed(1):"E"}
function cl(d){return d<0?"g":d>0?"b":""}
function sc(v,par){v=Number(v)||0;if(!v)return"";var d=v-par;return d<=-2?"eg":d<0?"bd":d>=2?"db":d>0?"bg":""}
function tiles(p,ids){var h=ids.map(function(i){return tile(p,i)}).join("");return h?'<div class="hbp-tiles">'+h+'</div>':""}
function rowH(date,sub,v,attr,c){return'<button class="hbp-rc" '+attr+'><b>'+esc(fmtDate(date))+'</b><span class="v '+(c||"")+'">'+esc(v)+'</span><small>'+esc(sub)+'</small></button>'}
function partnerCards(p){var g=p.glow,hist=g.history||[];return'<div class="hbp-pg">'+g.partnerList.map(function(x){var best=null;hist.forEach(function(h){if(h.partner&&(" / "+h.partner+" / ").indexOf(" / "+x.name+" / ")>=0&&(best===null||h.rel<best))best=h.rel});var k=M.profiles[x.name]?x.name:null,T=k?'button data-p="'+esc(k)+'"':'div';return'<'+T+' class="hbp-pc">'+avImg(x.name,false)+'<b>'+esc(x.name)+'</b><span class="v '+cl(x.avgRel)+'">'+sgn(x.avgRel)+'</span><small>'+x.rounds+(x.rounds==1?' round':' rounds')+' · '+x.wins+(x.wins==1?' win':' wins')+(best!==null?' · best '+H.fmt.rel(best):'')+'</small></'+(k?'button':'div')+'>'}).join("")+'</div>'}
/* Rounds tab: one leaderboard-style row per round with its 18 holes at a glance; reads the same for 2 rounds or 20 */
function roundList(p){var hist=p.glow.history,sum=0,n=0,best=null,bt=0,bn=0;
 var rows=hist.map(function(x,i){var rd=M.rounds.find(function(r){return r.date===x.date}),tie=rd?rd.rows.filter(function(r){return r.place===x.place}).length>1:false;
  var rel=Number(x.rel);if(isFinite(rel)){sum+=rel;n++;if(best===null||rel<best)best=rel}
  var strip="",line="";
  if(x.scores&&x.pars){var cells="",b=0,o=0;x.scores.slice(0,18).forEach(function(v,j){var q=Number(v)||0,d=q-x.pars[j];if(q){if(d<0)b++;else if(d>0)o++}cells+='<i class="'+sc(v,x.pars[j])+(q?'':' no')+(j===9?' turn':'')+'">'+(q||"")+'</i>'});
   strip='<span class="s">'+cells+'</span>';line=b+(b===1?" birdie":" birdies")+(o?" · "+o+(o===1?" bogey":" bogeys"):"");bt+=b;bn++}
  return'<button class="hbp-rr" data-r="g|'+i+'"><span class="pl'+(x.place===1?' w':'')+'">'+(tie?"T":"")+x.place+'<small>of '+x.of+'</small></span><span class="wh"><b>'+esc(fmtDate(x.date))+'</b><small>'+esc([x.partner?"with "+x.partner:"",line].filter(Boolean).join(" · "))+'</small></span><span class="v '+cl(x.rel)+'">'+H.fmt.rel(x.rel)+'</span>'+strip+'</button>'});
 var head=n>1?'<div class="hbp-rsum"><span>Average<b>'+sgn(sum/n)+'</b></span><span>Best<b>'+H.fmt.rel(best)+'</b></span>'+(bn?'<span>Birdies a round<b>'+(bt/bn).toFixed(1)+'</b></span>':'')+'</div>':'';
 var more=p.glow.totalRounds-hist.length;
 return head+'<div class="hbp-rl">'+rows.join("")+(more>0?'<div class="hbp-rmore">+ '+more+' earlier, no scorecard</div>':'')+'</div>'}
/* charts: the same bars as the Stats screen, always with the numbers on them */
function chartBars(title,items,fmt){if(items.length<2)return"";var n=items.length,step=360/n,max=1,s="",every=Math.ceil(n/8);items.forEach(function(it){max=Math.max(max,Math.abs(it.v))});
 items.forEach(function(it,i){var h=Math.max(3,Math.abs(it.v)/max*92),cx=(i*step+step/2).toFixed(1),y=114-h;s+=(it.r?'<g data-lg-ignore class="go" role="button" tabindex="0" aria-label="'+it.d+'" data-r="'+it.r+'"><rect x="'+(i*step).toFixed(1)+'" y="0" width="'+step.toFixed(1)+'" height="138" fill="transparent"/>':'<g>')+'<rect x="'+(i*step+step*.14).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(step*.72).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="'+(it.hi?"#f0d58c":"#a9b985")+'"/>';
  if(n<=24||it.hi)s+='<text class="v" x="'+cx+'" y="'+(y-4).toFixed(1)+'">'+fmt(it.v)+'</text>';if((n-1-i)%every===0)s+='<text x="'+cx+'" y="132">'+(+it.d.slice(5,7))+"/"+(+it.d.slice(8,10))+'</text>';s+='</g>'});
 return'<h3>'+title+'</h3><div class="hbp-chart"><svg viewBox="-8 0 376 138" role="group" aria-label="'+title+'">'+s+'</svg></div>'}
function charts(g){var hist=(g.history||[]).slice(0,20).reverse(),best=null;hist.forEach(function(x){if(best===null||x.rel<best)best=x.rel});
 var h=chartBars("Score by round",hist.map(function(x){return{v:x.rel,d:x.date,hi:x.rel===best,r:"g|"+g.history.indexOf(x)}}),function(v){return v>0?"+"+v:v<0?"\u2212"+(-v):"E"});
 var bg=g.bogeys+g.doubles,T=g.birdies+g.pars+bg;if(T){var q=[["Birdie or better",g.birdies,"#a9d18e"],["Par",g.pars,"#6f6552"],["Bogey or worse",bg,"#e08f72"]];
  h+='<h3>Scoring mix</h3><div class="hbp-chart"><div class="hbp-mix">'+q.map(function(x){return'<u style="width:'+(x[1]/T*100)+'%;background:'+x[2]+'"></u>'}).join("")+'</div><div class="hbp-key">'+q.map(function(x){return'<span><u style="background:'+x[2]+'"></u>'+x[0]+' <b>'+Math.round(x[1]/T*100)+'%</b></span>'}).join("")+'</div></div>'}
 return h}
CSS+=".hbp-chart g.go{cursor:pointer}.hbp-chart g.go:hover rect+rect,.hbp-chart g.go:active rect+rect{filter:brightness(1.2)}.hbp-chart{border:1px solid var(--hbp-line,rgba(255,255,255,.12));border-radius:12px;padding:10px}.hbp-chart svg{display:block;width:100%;height:auto;max-height:220px}.hbp-chart text{font-size:11px;fill:#d9cdb8;text-anchor:middle;font-family:inherit}.hbp-chart text.v{font-weight:700;fill:#f4e9d6}.hbp-mix{display:flex;height:18px;border-radius:9px;overflow:hidden}.hbp-mix u{display:block;text-decoration:none}.hbp-key{display:flex;flex-wrap:wrap;column-gap:14px;row-gap:4px;margin-top:8px;font-size:13px}.hbp-key span{display:inline-flex;align-items:center;gap:5px}.hbp-key u{width:10px;height:10px;border-radius:50%;text-decoration:none}";
function viewCard(p){
 var g=p.glow,s=p.skins,a=p.arcade,tg=handle(p),t=stack[stack.length-1],tabs=[["ov","Overview"]];
 if(g.history&&g.history.length)tabs.push(["rd","Rounds"]);if(g.partnerList&&g.partnerList.length)tabs.push(["pt","Partners"]);if(s.events)tabs.push(["sk","Skins"]);if(window.HBForm&&HBForm.has(p.name))tabs.push(["fm","Form"]);
 var tab=t.tab||"ov";if(!tabs.some(function(x){return x[0]===tab}))tab="ov";
 var h='<div class="hbp-hero"><button class="hbp-av" data-act="photo" aria-label="Change photo for '+esc(p.name)+'">'+avImg(p.key,true)+'<span class="ed">'+ICON_ED+'</span></button><div class="hbp-hm"><h2>'+esc(p.name)+'</h2><div class="hbp-chips">'+(tg?'<span class="hbp-chip">'+esc(tg)+'</span>':'')+(p.tag!=null?'<span class="hbp-chip">Bag tag #'+p.tag+'</span>':'')+(g.totalRounds?'<span class="hbp-chip">'+g.totalRounds+(g.totalRounds==1?' Glow round':' Glow rounds')+'</span>':'')+(g.totalWins?'<span class="hbp-chip">'+g.totalWins+(g.totalWins==1?' win':' wins')+'</span>':'')+'</div><div class="hbp-avs" id="hbp-avs"></div><button class="hbp-lnk" data-act="unphoto"'+(AVC[avKey(p.key)]?'':' hidden')+'>Use default icon</button></div></div>';
 if(tabs.length>1)h+='<div class="hbp-tabs" role="tablist">'+tabs.map(function(x){return'<button role="tab" data-tab="'+x[0]+'" class="'+(x[0]===tab?"on":"")+'" aria-selected="'+(x[0]===tab)+'">'+x[1]+'</button>'}).join("")+'</div>';
 if(tab==="ov"){
  h+=charts(g)+'<h3>Highlights</h3>'+tiles(p,["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel","skins_total","skins_pay"]);
  if(g.totalRounds){var gl=M.stats.filter(function(x){return x.group==="Glow"&&["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel"].indexOf(x.id)<0&&val(x,p)!=null}).slice(0,12);h+='<h3>Glow</h3>'+tiles(p,gl.map(function(x){return x.id}))}
  if(a&&(a.plays||a.practice))h+='<h3>Arcade</h3>'+tiles(p,["arc_plays","arc_time","arc_wins","arc_practice"].filter(function(i){return M.statById[i]}));
  if(!g.totalRounds&&!s.events&&!(a&&a.plays))h+='<div class="hbp-note">No rounds recorded yet.</div>'}
 else if(tab==="rd")h+=roundList(p);
 else if(tab==="pt")h+='<h3>Avg vs par</h3>'+partnerCards(p);else if(tab==="fm")h+='<div id="hbp-form"></div>';
 else{var sk=M.stats.filter(function(x){return x.group==="Skins"&&val(x,p)!=null}).slice(0,10);h+=tiles(p,sk.map(function(x){return x.id}));h+=chartBars("Skins by week",(s.history||[]).slice(0,18).map(function(x,i){return{v:x.skins,d:x.date,hi:x.skins>0&&x.skins===s.bestWeek,r:"s|"+i}}).reverse(),String);if(s.history&&s.history.length)h+='<h3>Events</h3><div class="hbp-cg">'+s.history.map(function(x,i){return rowH(x.date,x.skins+" skin"+(x.skins===1?"":"s"),x.payout?H.fmt.money(x.payout):String(x.skins),'data-r="s|'+i+'"')}).join("")+'</div>'}
 MORE=null;
 return frame("Player",h,stack.length>1,'<button class="hbp-btn pri" data-act="share">Share</button>')}
function viewStat(p,sid){var st=M.statById[sid],d=drill(st,p),v=val(st,p),r=v==null?null:H.rankOf(M,sid,p.key);
 var h='<div class="hbp-sum"><span>'+esc(p.name)+'</span><b>'+(v==null?"—":esc(st.fmt(v)))+'</b>'+(r?'<span class="hbp-tag">'+(r.tie?"T":"#")+r.place+' of '+r.of+'</span>':'')+'</div>';
 if(d)h+='<div class="hbp-cg">'+(d.rows.length?d.rows.map(function(x){var idx=x.kind==="g"?p.glow.history.indexOf(x.h):p.skins.history.indexOf(x.h);return rowH(x.date,x.kind==="g"?(x.h.partner?x.h.partner:"Glow"):"Skins",x.out,'data-r="'+x.kind+'|'+idx+'"')}).join(""):'<div class="hbp-note">No rounds yet.</div>')+'</div>';
 h+='<div class="hbp-links"><button class="hbp-btn" data-board="'+sid+'">Leaderboard</button></div>';
 return frame(st.label,h,true)}
function par3(par){return par}
function nine(sc9,pars,a,b,lab){var hs="",ps="",ss="",tp=0,ts=0,i;for(i=a;i<b;i++){var v=Number(sc9[i])||0;hs+='<i class="nh">'+(i+1)+'</i>';ps+='<i class="np">'+pars[i]+'</i>';ss+='<i class="ns '+sc(v,pars[i])+'">'+(v||"–")+'</i>';tp+=Number(pars[i])||0;ts+=v}
 return'<div class="hbp-nine"><u class="nh nl">'+lab+'</u>'+hs+'<i class="nh">Tot</i><u class="np nl">Par</u>'+ps+'<i class="np">'+tp+'</i><u class="ns nl">Score</u>'+ss+'<i class="ns nt">'+(ts||"–")+'</i></div>'}
function viewField(p,date){var rd=M.rounds.find(function(r){return r.date===date});if(!rd)return frame("Round",'<div class="hbp-note">No results.</div>',true);
 var pars=rd.pars||[],rows=rd.rows.slice().sort(function(a,b){return a.place-b.place});
 var h='<div class="hbp-sum"><b>'+esc(fmtDate(date))+'</b><span>'+rows.length+' teams</span></div><div class="hbp-fg">'+rows.map(function(r){var me=r.partners.indexOf(p.key)>=0,s9=r.scores;
  var strip=s9&&pars.length?'<div class="fs">'+s9.slice(0,9).map(function(v,i){return'<i class="'+sc(v,pars[i])+'">'+(Number(v)||"–")+'</i>'}).join("")+'</div><div class="fs">'+s9.slice(9,18).map(function(v,i){return'<i class="'+sc(v,pars[i+9])+'">'+(Number(v)||"–")+'</i>'}).join("")+'</div>':"";
  return'<div class="hbp-ft'+(me?" me":"")+'"><div class="hd"><u>'+r.place+'</u><span>'+r.partners.map(nameLink).join(" / ")+'</span><b class="v '+cl(r.rel)+'">'+H.fmt.rel(r.rel)+'</b><small>'+r.total+' strokes</small></div>'+strip+'</div>'}).join("")+'</div>';
 return frame("Round",h,true)}
function viewRound(p,kind,idx){
 if(kind==="s"){var x=p.skins.history[idx];var h='<div class="hbp-sum"><b>'+esc(fmtDate(x.date))+'</b><span>'+x.skins+' skin'+(x.skins===1?"":"s")+' · '+H.fmt.money(x.payout)+(x.ace?' (incl. ace pot '+H.fmt.money(x.ace)+')':'')+'</span></div>';
  h+=(x.holes&&x.holes.length?'<div class="hbp-cg">'+x.holes.map(function(q){return'<div class="hbp-rc plain"><b>'+(q.n==="F"?"Front":"Back")+' '+esc(q.hole)+'</b><span class="v">'+H.fmt.money(q.v)+'</span><small>'+q.skins+' skin'+(q.skins===1?"":"s")+'</small></div>'}).join("")+'</div>':'<div class="hbp-note">No holes won.</div>');
  return frame("Skins event",h,true)}
 var x=p.glow.history[idx],mp=!!(x.scores&&x.pars&&x.scores.length);
 var h='<div class="hbp-sum"><b>'+esc(fmtDate(x.date))+'</b><span>'+placeS(x)+'</span><span>'+x.total+' <b class="'+cl(x.rel)+'" style="font-size:1em">'+H.fmt.rel(x.rel)+'</b></span>'+(function(){if(!x.partner)return"";var team=[p.name].concat(x.partner.split(" / "));return'<span>'+team.map(nameLink).join(" & ")+'</span>'})()+(x.pay?'<span>Won '+H.fmt.money(x.pay)+'</span>':'')+'</div>';
 var sc9=x.scores&&x.pars?nine(x.scores,x.pars,0,9,"Front")+nine(x.scores,x.pars,9,18,"Back"):'<div class="hbp-note">No hole scores.</div>';
 h+='<div class="hbp-rv'+(mp?" m":"")+'"><div>'+sc9+'</div>'+(mp?'<div class="hbp-mapbox" id="hbp-map"></div>':'')+'</div>';
 h+='<div class="hbp-links"><button class="hbp-btn pri" data-field="'+esc(x.date)+'">All scores</button>'+(x.eventId?'<a class="hbp-btn" target="_blank" rel="noopener" href="https://udisc.com/events/'+esc(x.eventId)+'">UDisc</a>':'')+'</div>';
 return frame("Round",h,true)}

/* ---------- share card ---------- */
function shareCard(p,av){
 var W=1080,Hh=1350,c=document.createElement("canvas");c.width=W;c.height=Hh;var x=c.getContext("2d");
 var gr=x.createLinearGradient(0,0,W,Hh);gr.addColorStop(0,"#2a1a0c");gr.addColorStop(1,"#0e0804");x.fillStyle=gr;x.fillRect(0,0,W,Hh);
 x.fillStyle="#c9a45c";x.fillRect(0,0,W,14);
 if(av){x.save();x.beginPath();x.arc(130,170,80,0,7);x.clip();x.drawImage(av,50,90,160,160);x.restore();x.lineWidth=5;x.strokeStyle="#c9a45c";x.beginPath();x.arc(130,170,78,0,7);x.stroke()}else drawIcon(x,130,170,80,p.key);
 x.textAlign="left";x.fillStyle="#f3e9dc";x.font="800 76px system-ui,sans-serif";x.textBaseline="alphabetic";var nm=p.name;while(x.measureText(nm).width>770&&nm.length>3)nm=nm.slice(0,-1);x.fillText(nm,240,170);
 var tg=handle(p);x.fillStyle="rgba(243,233,220,.65)";x.font="500 38px system-ui,sans-serif";x.fillText(tg?tg+" on UDisc":"HB Night Flyers",240,222);
 var ids=["glow_rounds","glow_wins","glow_money","glow_avgplace","glow_avgrel","skins_total","skins_pay","glow_birdies"].filter(function(i){var st=M.statById[i];return st&&val(st,p)!=null}).slice(0,6);
 var cw=470,ch=250,gx=40,gy=36,x0=50,y0=340;
 ids.forEach(function(id,i){var st=M.statById[id],cx=x0+(i%2)*(cw+gx),cy=y0+Math.floor(i/2)*(ch+gy),r=H.rankOf(M,id,p.key);
  x.fillStyle="rgba(255,255,255,.07)";rr(x,cx,cy,cw,ch,28);x.fill();x.strokeStyle="rgba(255,255,255,.14)";x.lineWidth=2;x.stroke();
  x.fillStyle="rgba(243,233,220,.7)";x.font="600 32px system-ui,sans-serif";x.fillText(st.label,cx+32,cy+60);
  x.fillStyle="#f3e9dc";x.font="800 92px system-ui,sans-serif";x.fillText(st.fmt(val(st,p)),cx+32,cy+160);
  if(r){x.fillStyle="#c9a45c";x.font="700 30px system-ui,sans-serif";x.fillText((r.tie?"T":"#")+r.place+" of "+r.of,cx+32,cy+212)}});
 if(p.tag!=null){x.fillStyle="#c9a45c";x.font="700 40px system-ui,sans-serif";x.fillText("Bag tag #"+p.tag,50,y0+3*(ch+gy)+30)}
 var d=new Date().toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"});
 x.fillStyle="rgba(243,233,220,.55)";x.font="500 34px system-ui,sans-serif";x.fillText("HB Night Flyers · "+(/hbnf|nightflyers/i.test(location.host)?location.host:"hbnightflyers.com")+" · "+d,50,Hh-60);
 return c}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function shareLink(p){var h=/hbnf|nightflyers/i.test(location.host)?location.origin:"https://hbnightflyers.com";return h+"/?player="+encodeURIComponent(p.name)}
function share(p){var lk=shareLink(p),fn=p.name.replace(/\W+/g,"-").toLowerCase()+"-hbnf.png";
 avLoadImage(p.key,function(av){var c=shareCard(p,av);
 c.toBlob(function(b){if(!b)return;var f=null;try{f=new File([b],fn,{type:"image/png"})}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:lk}).catch(function(){})}
  else{try{navigator.clipboard.writeText(lk)}catch(e){}var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}},"image/png")})}


/* inline leaderboard dropdown under a stat tile: tap to open, tap the same tile again to close */
var DD=null;
function closeDD(){var o=document.querySelector(".hbp-dd");if(o)o.remove();[].forEach.call(document.querySelectorAll(".hbp-tile.open"),function(x){x.classList.remove("open")});DD=null}
function fillDD(dd,full){if(!dd||!DD)return;var t=DD.t,sid=DD.sid,st=M.statById[sid],b=H.board(M,sid),body=document.getElementById("hbp-b");if(!st||!b||!body)return;
 var rows=b.rows,me=rows.findIndex(function(r){return r.key===t.key}),fs=parseFloat(getComputedStyle(body).fontSize),rowH=Math.max(34,fs*2.5+4);
 var avail=body.clientHeight-fs*9,n=Math.max(3,Math.min(rows.length,Math.floor(avail/rowH)));
 var show=rows,extra=null;if(!full){show=rows.slice(0,n);if(me>=n){show=rows.slice(0,Math.max(2,n-2));extra=rows[me]}}
 function row(r){return'<button class="hbp-lb'+(r.key===t.key?" me":"")+'" data-p="'+esc(r.key)+'"><span class="pl">'+(r.tie?"T":"")+r.place+'</span><span>'+esc(r.name)+'</span><span class="v">'+esc(st.fmt(r.v))+'</span></button>'}
 var h='<div class="hbp-dd-h"><b>'+esc(st.label)+'</b><small>'+(st.dir==="asc"?"lower is better":"")+'</small></div>'+(show.length?show.map(row).join(""):'<div class="hbp-note" style="padding:.4em">No results yet.</div>');
 if(extra)h+='<div class="hbp-lb gap">...</div>'+row(extra);
 var more=!full&&rows.length>show.length+(extra?1:0),d=drill(st,M.profiles[t.key]);
 h+='<div class="hbp-dd-f">'+(d?'<button class="hbp-btn" data-rounds="'+esc(sid)+'">Rounds</button>':'')+(more?'<button class="hbp-btn pri" data-more="1">See more</button>':'')+'</div>';
 dd.innerHTML=h}
function toggleDD(el,t){var sid=el.getAttribute("data-stat"),was=el.classList.contains("open");closeDD();if(was)return;
 var body=document.getElementById("hbp-b");if(!M.statById[sid]||!body)return;DD={sid:sid,t:t};
 var dd=document.createElement("div");dd.className="hbp-dd";var last=el;while(last.nextElementSibling&&last.nextElementSibling.offsetTop===el.offsetTop)last=last.nextElementSibling;el.parentNode.insertBefore(dd,last.nextSibling);el.classList.add("open");fillDD(dd,false);
 body.scrollTop=Math.max(0,body.scrollTop+dd.getBoundingClientRect().top-body.getBoundingClientRect().top-8)}

/* ---------- controller ---------- */
function formHook(p,t){if(t.field||t.stat||t.round||!window.HBForm)return;HBForm.probe(p.name,function(){if(ov&&stack[stack.length-1]===t)paint()});var h=document.getElementById("hbp-form");if(h&&t.tab==="fm")HBForm.section(h,p.name)}
function paint(){if(!ov)return;var t=stack[stack.length-1];if(t.picker){picker(M);return}var p=M.profiles[t.key],box=ov.firstChild;
 if(!p){box.innerHTML=frame("Player",'<div class="hbp-note">No stats found for this name yet.</div>',stack.length>1);return}
 if(window.HBMapRelease)HBMapRelease();box.innerHTML=t.field?viewField(p,t.field):t.stat?viewStat(p,t.stat):t.round?viewRound(p,t.round[0],t.round[1]):viewCard(p);if(t.round&&t.round[0]==="g"){var rx=p.glow.history[t.round[1]],mb=document.getElementById("hbp-map");if(rx&&mb){(function(){var ev=rx.eventId||("hist:"+rx.date);function go(){if(!window.HoleMap||!HoleMap.attach)return setTimeout(go,150);HoleMap.attach(mb,null,{layers:false});HoleMap.sync({active:true,done:true,glow:true,event:ev,cur:0})}function loadMap(){if(!window.HoleMap){var c=document.createElement("link");c.rel="stylesheet";c.href="../holemap.css";document.head.appendChild(c);var sc=document.createElement("script");sc.src="../holemap.js";sc.onload=go;document.head.appendChild(sc)}else go()}if(window.HBD)loadMap();else{var hd=document.createElement("script");hd.src="../holedata.js";hd.onload=loadMap;hd.onerror=loadMap;document.head.appendChild(hd)}})()}}
 formHook(p,t);var b=document.getElementById("hbp-b");if(b)b.scrollTop=t.y||0;
 if(!t.stat&&!t.round){avSync(ov,p.key).then(function(){var l=ov&&ov.querySelector('[data-act=unphoto]');if(l)l.hidden=!AVC[avKey(p.key)]});moreHint(t)}else{var o=ov&&ov.querySelector(".hbp-more");if(o)o.remove()}}
function bind(){ov.addEventListener("click",function(e){e.stopPropagation();/* the host page also acts on [data-tab]: a tap in this window must not switch the page behind it */var el=e.target.closest("[data-act],[data-stat],[data-r],[data-p],[data-board],[data-rounds],[data-more],[data-jump],[data-tab],[data-field]");if(e.target===ov){close();return}if(!el)return;
 var t=stack[stack.length-1],b=document.getElementById("hbp-b");if(b)t.y=b.scrollTop;
 var a=el.getAttribute("data-act");
 if(a==="close")close();else if(a==="back"){if(stack.length<2)close();else{stack.pop();paint()}}else if(a==="share")share(M.profiles[t.key]);
 else if(a==="photo")changePhoto(t.key);else if(a==="unphoto")removePhoto(t.key);
 else if(el.hasAttribute("data-tab")){t.tab=el.getAttribute("data-tab");t.y=0;paint()}else if(el.hasAttribute("data-field")){stack.push({key:t.key,field:el.getAttribute("data-field")});paint()}
 else if(el.hasAttribute("data-jump"))jump(el.getAttribute("data-jump"));
 else if(el.hasAttribute("data-stat")){toggleDD(el,t)}
 else if(el.hasAttribute("data-more")){fillDD(document.querySelector(".hbp-dd"),true)}
 else if(el.hasAttribute("data-rounds")){stack.push({key:t.key,stat:el.getAttribute("data-rounds")});paint()}
 else if(el.hasAttribute("data-r")){stack.push({key:t.key,round:el.getAttribute("data-r").split("|").map(function(v,i){return i?+v:v})});paint()}
 else if(el.hasAttribute("data-p")){stack.push({key:el.getAttribute("data-p")});paint()}
 else if(el.hasAttribute("data-board")){var id=el.getAttribute("data-board");if(OPT.board)OPT.board(id);else location.href=OPT.statsUrl+"#b/"+id}})}
function closeQ(){if(window.HBMapRelease)HBMapRelease();if(ov){ov.remove();ov=null;document.documentElement.style.overflow=""}stack=[]}
function close(){var had=!!ov;closeQ();if(had&&OPT.onClose)OPT.onClose()}
function show(key,extra){css();if(!ov){ov=document.createElement("div");ov.className="hbp";ov.innerHTML='<div class="hbp-box" role="dialog" aria-modal="true"></div>';document.body.appendChild(ov);bind();document.documentElement.style.overflow="hidden"}var st={key:key},k;for(k in (extra||{}))st[k]=extra[k];stack.push(st);paint()}
/* open straight to a player's tab or one round (scorecard and map), from any chart or line anywhere */
function openAt(model,key,extra){M=model;if(model.profiles[key])show(key,extra)}
function openRound(model,date){var rd=model.rounds.filter(function(r){return r.date===date})[0];if(!rd)return;var rows=rd.rows.slice().sort(function(a,b){return (b.win?1:0)-(a.win?1:0)||a.place-b.place}),i,j,k,h;
 for(i=0;i<rows.length;i++)for(j=0;j<rows[i].partners.length;j++){k=rows[i].partners[j];if(!model.profiles[k])continue;h=model.profiles[k].glow.history;for(var n=0;n<h.length;n++)if(h[n].date===date)return openAt(model,k,{round:["g",n]})}}
function open(model,key,opt){M=model;for(var k in (opt||{}))OPT[k]=opt[k];if(!model.profiles[key]){var lk=Object.keys(model.profiles).find(function(n){return n.toLowerCase()===String(key).toLowerCase()});if(lk)key=lk}show(key)}

function picker(model,opt){M=model;for(var k in (opt||{}))OPT[k]=opt[k];css();closeQ();
 ov=document.createElement("div");ov.className="hbp";ov.innerHTML='<div class="hbp-box" role="dialog" aria-modal="true"></div>';document.body.appendChild(ov);bind();document.documentElement.style.overflow="hidden";stack=[{picker:1}];
 var ps=Object.keys(model.profiles).map(function(k){return model.profiles[k]}).filter(function(p){return !p.arcadeOnly}).sort(function(a,b){return a.name.localeCompare(b.name)});
 var box=ov.firstChild;box.innerHTML=frame("Player profiles",'<input id="hbp-q" type="search" placeholder="Search players" autocomplete="off" style="width:100%;height:2.8em;border-radius:12px;border:1px solid var(--hbp-line,rgba(255,255,255,.18));background:var(--hbp-surface,rgba(255,255,255,.06));color:inherit;padding:0 .9em;font:inherit"><div class="hbp-list" id="hbp-l"></div>',false);
 function paintL(){var q=(document.getElementById("hbp-q").value||"").toLowerCase();document.getElementById("hbp-l").innerHTML=ps.filter(function(p){return !q||p.name.toLowerCase().indexOf(q)>=0||handle(p).indexOf(q)>=0}).map(function(p){var g=p.glow;return'<button class="hbp-row" data-p="'+esc(p.key)+'"><div><b>'+esc(p.name)+'</b></div><small>'+esc((handle(p)?handle(p)+" · ":"")+(g.totalRounds?g.totalRounds+" rounds · "+g.totalWins+" wins":"No rounds yet"))+'</small><span class="v">›</span></button>'}).join("")}
 paintL();document.getElementById("hbp-q").oninput=paintL}

/* the same default icon for any tag number (null: no number), once the logo and digits have loaded */
function tagIcon(tag,cb){var n=0;(function go(){if(!brandReady()){if(++n<80)setTimeout(go,150);return}var c=document.createElement("canvas");c.width=c.height=160;drawBrand(c.getContext("2d"),80,80,80,tag==null?"":String(tag));try{cb(c.toDataURL("image/png"))}catch(e){}})()}
root.HBProfile={openAt:openAt,openRound:openRound,tagIcon:tagIcon,shareLink:shareLink,picker:picker,open:open,close:close,share:share,handle:handle,setModel:function(m){M=m},shareCard:shareCard,avatar:function(k){return avImg(k,false)},syncAvatars:function(scope){return avSync(scope||document)},discURL:discURL};
})(window);
/* HBForm: throw form analysis popups (Form tab of the player profile, ?form= links). Data from the free hbnf-share store. */
/* HBForm: throw form analysis on HBNF. Popups over the current display: throw view (video, skeleton, tip pauses), profile Form section, top tips dashboard, tip slideshow. Data from the free hbnf-share store. */
(function (root) {
  var API = root.__SHARE || "https://hbnf-share.azworker.workers.dev";
  var KEY = "hbnf_share_key", ov = null, stackV = [], live = [];
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hdr(json) { var k = ls(KEY), h = {}; if (k) h.Authorization = "Bearer " + k; if (json) h["Content-Type"] = "application/json"; return h; }
  function jf(path, opt) { opt = opt || {}; return fetch(API + path, opt).then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) { var e = new Error(b.error || "Request failed"); e.status = r.status; throw e; } return b; }); }); }
  function fmtDate(d) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ""); if (!m) return d || ""; return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m[2] - 1] + " " + +m[3] + ", " + m[1]; }
  var CSS = ".hbf{position:fixed;inset:0;z-index:100000;background:rgba(8,5,3,.78);display:flex;align-items:flex-end;justify-content:center;font-family:inherit;-webkit-font-smoothing:antialiased}.hbf *{box-sizing:border-box}" +
    ".hbf-box{position:relative;width:100%;max-width:760px;height:94%;background:#150d07;color:#f3e7d3;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(243,231,211,.14)}@media(min-width:800px){.hbf{align-items:center}.hbf-box{height:92%;border-radius:22px}}" +
    ".hbf-top{display:flex;align-items:center;gap:.5em;padding:.8em .9em;border-bottom:1px solid rgba(243,231,211,.12);flex:none}.hbf-top b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".hbf-b{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:.8em .9em 2em;display:flex;flex-direction:column;gap:.8em}" +
    ".hbf-btn{border:1px solid rgba(243,231,211,.2);background:rgba(243,231,211,.07);color:inherit;border-radius:999px;height:2.4em;padding:0 1em;font:inherit;font-weight:700;font-size:.9em;cursor:pointer;white-space:nowrap}.hbf-btn.on,.hbf-btn.pri{background:#d9a35f;color:#150d07;border-color:transparent}" +
    ".hbf-pv{position:relative;background:#000;border-radius:12px;overflow:hidden}.hbf-pv canvas{width:100%;height:auto;display:block}.hbf-pv video{display:none}" +
    ".hbf-tl{position:relative;height:30px}.hbf-tl input{width:100%;margin:0;position:absolute;left:0;top:5px;z-index:1;accent-color:#d9a35f}.hbf-mk{position:absolute;top:0;bottom:0;width:14px;margin-left:-7px;z-index:2;border:0;background:transparent;padding:0}.hbf-mk:after{content:'';position:absolute;left:6px;top:2px;width:2px;height:26px;background:#d9a35f;opacity:.85}" +
    ".hbf-ctl{display:flex;gap:.4em;align-items:center;flex-wrap:wrap}.hbf-ctl label{font-size:.85em;color:#a89679;display:flex;gap:.3em;align-items:center}" +
    ".hbf-card{background:#231610;border-radius:14px;padding:.8em .9em;border:1px solid rgba(243,231,211,.08)}.hbf-card h3{margin:0 0 .25em;font-size:1.05em}.hbf-muted{color:#a89679;font-size:.88em}" +
    ".hbf-tip{display:flex;align-items:center;gap:.7em;padding:.7em .3em;border-bottom:1px solid rgba(243,231,211,.08);background:none;border-left:0;border-right:0;border-top:0;color:inherit;font:inherit;width:100%;text-align:left;cursor:pointer}.hbf-n{flex:none;width:1.8em;height:1.8em;border-radius:50%;background:#b5573a;color:#150d07;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:.9em}.hbf-tip b{flex:1;min-width:0}.hbf-ct{color:#a89679;font-size:.85em;white-space:nowrap}" +
    ".hbf-b>*{flex:none}.hbf input[type=checkbox]{accent-color:#d9a35f;width:1.2em;height:1.2em}.hbf-btn[data-r].on{background:transparent;color:#d9a35f;border-color:#d9a35f}.hbf-tip.on{background:rgba(217,163,95,.1)}.hbf-h{font-weight:700;font-size:.74em;text-transform:uppercase;letter-spacing:.05em;color:#a89679}.hbf-good{display:flex;flex-wrap:wrap;gap:.35em;margin-top:.35em}.hbf-good span{background:rgba(138,154,107,.16);color:#a9b98a;border-radius:999px;padding:.25em .7em;font-size:.85em}.hbf-th img.off{visibility:hidden}" +
    ".hbf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(10.5em,1fr));gap:.6em}.hbf-th{background:#231610;border-radius:12px;overflow:hidden;border:1px solid rgba(243,231,211,.08);cursor:pointer;padding:0;color:inherit;text-align:left;font:inherit}.hbf-th img{width:100%;display:block;aspect-ratio:1200/630;object-fit:cover;background:#000}.hbf-th div{padding:.45em .6em;font-size:.82em}.hbf-badge{color:#a89679;font-size:.78em;text-transform:uppercase;letter-spacing:.04em}" +
    ".hbf-seg{display:inline-flex;border:1px solid rgba(243,231,211,.2);border-radius:999px;overflow:hidden}.hbf-seg button{border:0;background:transparent;color:#a89679;padding:.55em .9em;font:inherit;font-weight:700;font-size:.85em}.hbf-seg button.on{background:#d9a35f;color:#150d07}" +
    ".hbf-ss{position:relative}.hbf-cap{position:absolute;left:0;right:0;bottom:0;padding:.6em .8em;background:linear-gradient(transparent,rgba(21,13,7,.92));font-size:.9em}.hbf-cap b{display:block}" +
    ".hbf-sec{display:flex;align-items:center;justify-content:space-between;gap:.6em}.hbf details summary{cursor:pointer;color:#d9a35f;min-height:2.2em;display:flex;align-items:center}.hbf input.kc{font:inherit;padding:.6em;border-radius:10px;border:1px solid rgba(243,231,211,.2);background:#231610;color:inherit}";
  function css() { if (document.getElementById("hbf-css")) return; var s = document.createElement("style"); s.id = "hbf-css"; s.textContent = CSS; document.head.appendChild(s); }

  // ---- data
  function loadBlob(id, tok, kind) {
    var q = tok ? "?t=" + encodeURIComponent(tok) : "", out = [];
    function next(i) { return fetch(API + "/api/throw/" + id + "/blob/" + kind + "/" + i + q, { headers: hdr() }).then(function (r) { if (!r.ok) { if (i === 0) throw new Error("Not available"); return null; } return r.text(); }).then(function (t) { if (t == null) return out; out.push(t); return next(i + 1); }); }
    return next(0).then(function (parts) { var bytes = []; parts.forEach(function (p) { var bin = atob(p), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); bytes.push(u); }); return bytes; });
  }
  var LM = {}, CLIP = {};
  function getLm(id, tok, n) { var k = id; if (!LM[k]) LM[k] = loadBlob(id, tok, "lm").then(function (b) { var u = b[0], dv = new DataView(u.buffer, u.byteOffset, u.byteLength), x = new Float32Array(n * 33), y = new Float32Array(n * 33), q = new Float32Array(n * 33); for (var i = 0; i < n * 33; i++) { var v = dv.getUint32(i * 4); q[i] = (v >>> 28) / 2; x[i] = ((v >>> 14) & 16383) / 16383; y[i] = (v & 16383) / 16383; } return { x: x, y: y, q: q }; }); return LM[k]; }
  function getClip(id, tok, mime) { if (!CLIP[id]) CLIP[id] = loadBlob(id, tok, "hd").then(function (b) { return URL.createObjectURL(new Blob(b, { type: mime || "video/mp4" })); }); return CLIP[id]; }

  // ---- skeleton
  function drawSk(x, W, H, sm, i) {
    function g(k) { var o = i * 33 + k, q = sm.q[o]; return q > 0 ? [sm.x[o] * W, sm.y[o] * H, q] : null; }
    function ln(a, b, col, w) { if (a && b) { x.globalAlpha = a[2] < 1 || b[2] < 1 ? 0.4 : 1; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineWidth = w; x.strokeStyle = col; x.lineCap = "round"; x.stroke(); x.globalAlpha = 1; } }
    function dot(p, col) { if (!p) return; x.beginPath(); x.arc(p[0], p[1], W / 110, 0, 7); if (p[2] < 1) { x.lineWidth = 2; x.strokeStyle = col; x.stroke(); } else { x.fillStyle = col; x.fill(); } }
    var w = Math.max(2, W / 200);
    [[11, 12], [23, 24], [11, 23], [12, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28]].forEach(function (p) { ln(g(p[0]), g(p[1]), "#d9a35f", w); });
    [0, 15, 16, 27, 28].forEach(function (k) { dot(g(k), k === 0 ? "#e3c27a" : k > 20 ? "#c79a8a" : "#8a9a6b"); });
  }

  // ---- shell
  function shell(title, body, back) { css(); return '<div class="hbf-top">' + (back ? '<button class="hbf-btn" data-a="back">\u2039 Back</button>' : "") + "<b>" + esc(title) + '</b><button class="hbf-btn" data-a="close" aria-label="Close">Close</button></div><div class="hbf-b" id="hbf-b">' + body + "</div>"; }
  function mount(title, body, back, bind) {
    css(); if (!ov) { ov = document.createElement("div"); ov.className = "hbf"; ov.innerHTML = '<div class="hbf-box" role="dialog" aria-modal="true"></div>'; document.body.appendChild(ov); document.documentElement.style.overflow = "hidden"; ov.addEventListener("click", function (e) { if (e.target === ov) close(); var b = e.target.closest && e.target.closest("[data-a]"); if (!b) return; var a = b.getAttribute("data-a"); if (a === "close") close(); else if (a === "back") back_(); }); }
    stopLive(); ov.firstChild.innerHTML = shell(title, body, back); if (bind) bind(ov.firstChild);
  }
  function stopLive() { live.forEach(function (f) { try { f(); } catch (e) {} }); live = []; }
  function close() { stopLive(); if (ov) { ov.remove(); ov = null; document.documentElement.style.overflow = ""; } stackV = []; }
  function push(fn) { stackV.push(fn); fn(); }
  function back_() { stackV.pop(); var f = stackV[stackV.length - 1]; if (f) f(); else close(); }

  // ---- throw view
  function openThrow(id, tok, jumpTip) {
    css(); push(function () { mount("Loading", '<div class="hbf-muted">Loading\u2026</div>', stackV.length > 1); });
    jf("/api/throw/" + id + (tok ? "?t=" + encodeURIComponent(tok) : ""), { headers: hdr() }).then(function (t) { stackV[stackV.length - 1] = function () { throwView(t, tok, jumpTip); }; stackV[stackV.length - 1](); }).catch(function () { mount("Throw", '<div class="hbf-card">This throw is not available.</div>', stackV.length > 1); });
  }
  function clock(t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); }
  function throwView(t, tok, jumpTip) {
    var s = t.summary || {}, c = s.clip || {}, tips = s.tips || [], own = !!t.link_token, nfr = c.nf || 1, lmfps = c.lmfps || 30;
    var body = '<div class="hbf-pv"><canvas id="hbf-cv"></canvas><video id="hbf-v" playsinline muted preload="auto"></video></div><div class="hbf-tl" id="hbf-tl"><input type="range" id="hbf-sk" min="0" max="1000" value="0" aria-label="Position"></div>' +
      '<div class="hbf-ctl"><button class="hbf-btn pri" id="hbf-pl">Play</button><button class="hbf-btn" data-r="0.25">0.25x</button><button class="hbf-btn on" data-r="0.5">0.5x</button><button class="hbf-btn" data-r="1">1x</button><label><input type="checkbox" id="hbf-st" checked> Pause at each tip</label></div><div class="hbf-card" id="hbf-pop"></div>' +
      (s.good && s.good.length ? '<div><div class="hbf-h">Already good</div><div class="hbf-good">' + s.good.map(function (g) { return "<span>\u2713 " + esc(g) + "</span>"; }).join("") + "</div></div>" : "") +
      '<div><div class="hbf-h">' + (tips.length > 1 ? tips.length + " tips, most important first" : tips.length ? "1 tip" : "No tips") + "</div>" + tips.map(function (x, i) { return '<button class="hbf-tip" data-i="' + i + '"><span class="hbf-n">' + x.rank + "</span><b>" + esc(x.title) + '</b><span class="hbf-ct">' + clock(x.t) + "</span></button>"; }).join("") + "</div>" + (own ? ownBar(t) : "");
    mount((s.name || "Player") + " \u00b7 " + fmtDate(t.date), body, stackV.length > 1, function (box) {
      var cv = box.querySelector("#hbf-cv"), v = box.querySelector("#hbf-v"), sk = box.querySelector("#hbf-sk"), tl = box.querySelector("#hbf-tl"), pop = box.querySelector("#hbf-pop"), pl = box.querySelector("#hbf-pl"), stop = box.querySelector("#hbf-st");
      var sm = null, act = -1, rate = 0.5, dur = c.dur || 5, stopped = {}, ctx = cv.getContext("2d"), raf = 0, off = false;
      cv.width = c.w || 1280; cv.height = c.h || 720; live.push(function () { off = true; cancelAnimationFrame(raf); try { v.pause(); } catch (e) {} });
      tips.forEach(function (x, i) { var b = document.createElement("button"); b.className = "hbf-mk"; b.style.left = Math.max(0, Math.min(100, (x.t / dur) * 100)) + "%"; b.setAttribute("aria-label", x.title); b.onclick = function () { seek(x.t - 0.4); setAct(i); }; tl.appendChild(b); });
      function setAct(i) { act = i; box.querySelectorAll(".hbf-tip").forEach(function (q) { q.classList.toggle("on", +q.getAttribute("data-i") === i); }); var x = tips[i]; if (!x) { pop.innerHTML = '<div class="hbf-muted">Press play</div>'; return; } pop.innerHTML = '<span class="hbf-badge">' + esc(x.when) + " \u00b7 tip " + (i + 1) + " of " + tips.length + "</span><h3>" + esc(x.title) + "</h3><div>" + esc(x.fix) + '</div><details><summary>How to fix it and why</summary><div class="hbf-muted" style="margin:.4em 0">Practice: ' + esc(x.drill) + "</div><div class=\"hbf-muted\">" + esc(x.effect) + '</div></details>' + (CUR && CUR.length > 1 ? '<button class="hbf-btn" data-tip="' + i + '" style="margin-top:.5em">See this tip in all my throws</button>' : ""); var tb = pop.querySelector("[data-tip]"); if (tb) tb.onclick = function () { openTip(x.k, t); }; }
      function seek(tm) { v.currentTime = Math.max(0, Math.min(dur, tm)); draw(); }
      function frameIdx() { return Math.max(0, Math.min(nfr - 1, Math.round(v.currentTime * lmfps))); }
      function draw() { if (v.readyState >= 2) ctx.drawImage(v, 0, 0, cv.width, cv.height); if (sm) drawSk(ctx, cv.width, cv.height, sm, frameIdx()); sk.value = Math.round((v.currentTime / dur) * 1000); }
      function loop() { if (off) return; draw(); if (!v.paused) { var tm = v.currentTime; for (var i = 0; i < tips.length; i++) if (tm >= tips[i].t - 0.15 && tm <= tips[i].t + 0.6) { if (act !== i) setAct(i); if (stop.checked && !stopped[i] && tm >= tips[i].t) { stopped[i] = 1; v.pause(); pl.textContent = "Continue"; } break; } if (v.ended || tm >= dur - 0.02) { v.pause(); pl.textContent = "Play"; } } raf = requestAnimationFrame(loop); }
      pl.onclick = function () { if (v.paused) { if (v.ended || v.currentTime >= dur - 0.05) { v.currentTime = 0; stopped = {}; } v.playbackRate = rate; v.play(); pl.textContent = "Pause"; } else { v.pause(); pl.textContent = "Play"; } };
      box.querySelectorAll("[data-r]").forEach(function (b) { b.onclick = function () { rate = +b.getAttribute("data-r"); v.playbackRate = rate; box.querySelectorAll("[data-r]").forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
      sk.oninput = function () { v.pause(); pl.textContent = "Play"; v.currentTime = (sk.value / 1000) * dur; stopped = {}; draw(); var best = -1; tips.forEach(function (x, i) { if (Math.abs(x.t - v.currentTime) < 0.5) best = i; }); if (best >= 0) setAct(best); };
      box.querySelectorAll(".hbf-tip").forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-i"); seek(tips[i].t - 0.5); setAct(i); box.querySelector(".hbf-pv").scrollIntoView({ block: "nearest" }); }; });
      setAct(-1); if (tips[0]) setAct(0);
      bindOwn(box, t);
      v.onseeked = draw;
      Promise.all([getLm(t.id, tok, nfr), getClip(t.id, tok, c.mime)]).then(function (r) { if (off) return; sm = r[0]; v.src = r[1]; v.onloadeddata = function () { seek(jumpTip != null && tips[jumpTip] ? tips[jumpTip].t - 0.5 : 0); if (jumpTip != null) setAct(jumpTip); }; v.load(); loop(); }).catch(function () { pop.innerHTML = '<div class="hbf-muted">Video not available</div>'; });
    });
  }
  function ownBar(t) {
    return '<div class="hbf-card"><div class="hbf-sec"><span class="hbf-seg" id="hbf-vis">' + ["private", "link", "public"].map(function (x) { return '<button data-v="' + x + '" class="' + (t.vis === x ? "on" : "") + '">' + x[0].toUpperCase() + x.slice(1) + "</button>"; }).join("") + '</span><button class="hbf-btn" id="hbf-lk">Send link</button></div><div class="hbf-muted" id="hbf-os" style="margin-top:.4em"></div><button class="hbf-btn" id="hbf-del" style="margin-top:.5em">Delete this throw</button></div>';
  }
  function bindOwn(box, t) {
    var vis = box.querySelector("#hbf-vis"); if (!vis) return; var st = box.querySelector("#hbf-os");
    vis.querySelectorAll("button").forEach(function (b) { b.onclick = function () { jf("/api/throw/" + t.id + "/vis", { method: "POST", headers: hdr(1), body: JSON.stringify({ vis: b.getAttribute("data-v") }) }).then(function () { t.vis = b.getAttribute("data-v"); vis.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); st.textContent = t.vis === "public" ? "Public on the profile" : t.vis === "link" ? "Anyone with the link can watch" : "Only you"; }).catch(function (e) { st.textContent = e.message; }); }; });
    box.querySelector("#hbf-lk").onclick = function () { var u = API + "/t/" + t.id + "?t=" + t.link_token; if (navigator.share) navigator.share({ url: u, title: (t.summary && t.summary.headline) || "Throw" }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { st.textContent = "Link copied"; }); };
    box.querySelector("#hbf-del").onclick = function () { if (!confirm("Delete this throw from the shared store? The original stays on your phone.")) return; jf("/api/throw/" + t.id, { method: "DELETE", headers: hdr() }).then(back_).catch(function (e) { st.textContent = e.message; }); };
  }

  // ---- tips: aggregate, dashboard, slideshow
  function aggregate(list) {
    var m = {}; list.forEach(function (t) { var s = t.summary || {}; (s.tips || []).forEach(function (x) { var e = m[x.k] || (m[x.k] = { k: x.k, title: x.title, fix: x.fix, drill: x.drill, effect: x.effect, n: 0, score: 0, items: [], last: "" }); e.n++; e.score += 1 / x.rank; e.items.push({ t: t, tip: x }); if ((t.date || "") >= e.last) { e.last = t.date || ""; e.title = x.title; e.fix = x.fix; e.drill = x.drill; e.effect = x.effect; } }); });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.score - a.score || b.n - a.n; });
  }
  var CUR = null; // last list shown, for slideshow
  function dashboardHtml(list, head) {
    var ag = aggregate(list), n = list.length; CUR = list;
    if (!ag.length) return '<div class="hbf-muted">No tips yet</div>';
    return '<div class="hbf-sec"><b>' + esc(head || "Top tips") + '</b><span class="hbf-ct">from ' + n + (n === 1 ? " throw" : " throws") + "</span></div><div>" + ag.map(function (e, i) { return '<button class="hbf-tip" data-tk="' + esc(e.k) + '"><span class="hbf-n">' + (i + 1) + "</span><b>" + esc(e.title) + '</b><span class="hbf-ct">' + e.n + " of " + n + "</span></button>"; }).join("") + "</div>";
  }
  function openTip(k, one) {
    var list = one && one.id ? (CUR && CUR.some(function (x) { return x.id === one.id; }) ? CUR : [one]) : CUR || [], e = aggregate(list).filter(function (x) { return x.k === k; })[0];
    if (!e) return;
    push(function () { tipView(e, list); });
  }
  function tipView(e, list) {
    var items = e.items.slice().sort(function (a, b) { return (b.t.date || "").localeCompare(a.t.date || ""); }).slice(0, 8);
    var body = '<div class="hbf-pv hbf-ss"><canvas id="hbf-cv"></canvas><video id="hbf-v" playsinline muted preload="auto"></video><div class="hbf-cap" id="hbf-cap"></div></div><div class="hbf-ctl"><button class="hbf-btn" id="hbf-pv0">\u2039</button><button class="hbf-btn pri" id="hbf-pp">Pause</button><button class="hbf-btn" id="hbf-nx">\u203a</button><span class="hbf-muted" id="hbf-no"></span></div>' +
      '<div class="hbf-card"><h3>' + esc(e.title) + '</h3><div>' + esc(e.fix) + '</div><details><summary>How to fix it and why</summary><div class="hbf-muted" style="margin:.4em 0">Practice: ' + esc(e.drill) + '</div><div class="hbf-muted">' + esc(e.effect) + '</div></details></div><div class="hbf-muted">Seen in ' + e.n + (e.n === 1 ? " throw" : " throws") + ". Tap the video to open that throw.</div>";
    mount("Tip", body, true, function (box) {
      var cv = box.querySelector("#hbf-cv"), v = box.querySelector("#hbf-v"), cap = box.querySelector("#hbf-cap"), no = box.querySelector("#hbf-no"), pp = box.querySelector("#hbf-pp"), ctx = cv.getContext("2d"), i = 0, off = false, raf = 0, sm = null, cur = null, tok = function (t) { return t.vis === "link" ? t.link_token : null; };
      live.push(function () { off = true; cancelAnimationFrame(raf); try { v.pause(); } catch (x) {} });
      function go(n) {
        i = (n + items.length) % items.length; cur = items[i]; var t = cur.t, s = t.summary || {}, c = s.clip || {}; cv.width = c.w || 1280; cv.height = c.h || 720; no.textContent = (i + 1) + " of " + items.length; cap.innerHTML = "<b>" + esc(s.name || "") + "</b>" + esc(fmtDate(t.date)); sm = null;
        Promise.all([getLm(t.id, tok(t), c.nf || 1), getClip(t.id, tok(t), c.mime)]).then(function (r) { if (off || cur !== items[i]) return; sm = r[0]; v.src = r[1]; v.onloadeddata = function () { v.currentTime = Math.max(0, cur.tip.t - 1.0); v.playbackRate = 0.5; v.play(); }; v.load(); }).catch(function () { if (!off) go(i + 1); });
      }
      function loop() { if (off) return; if (cur) { var c = (cur.t.summary || {}).clip || {}, lf = c.lmfps || 30; if (v.readyState >= 2) ctx.drawImage(v, 0, 0, cv.width, cv.height); if (sm) drawSk(ctx, cv.width, cv.height, sm, Math.max(0, Math.min((c.nf || 1) - 1, Math.round(v.currentTime * lf)))); if (!v.paused && v.currentTime >= cur.tip.t + 1.2) go(i + 1); } raf = requestAnimationFrame(loop); }
      box.querySelector("#hbf-nx").onclick = function () { go(i + 1); }; box.querySelector("#hbf-pv0").onclick = function () { go(i - 1); };
      pp.onclick = function () { if (v.paused) { v.play(); pp.textContent = "Pause"; } else { v.pause(); pp.textContent = "Play"; } };
      cv.onclick = function () { var t = cur.t, k = cur.tip.k; push(function () { throwView(t, tok(t), (t.summary.tips || []).findIndex(function (x) { return x.k === k; })); }); };
      go(0); loop();
    });
  }

  // ---- profile Form section (for the player profile popup) and key entry
  function keyForm(done) { return '<div class="hbf-card"><div class="hbf-muted" style="margin-bottom:.4em">Access code</div><div class="hbf-ctl"><input class="kc" id="hbf-kc" autocapitalize="off" autocorrect="off" size="20"><button class="hbf-btn pri" id="hbf-kb">Enter</button></div><div class="hbf-muted" id="hbf-ke"></div></div>'; }
  function thumbs(list, own) {
    if (!list.length) return '<div class="hbf-muted">No throws yet</div>';
    return '<div class="hbf-grid">' + list.map(function (t) { var s = t.summary || {}, tk = t.vis === "link" || own ? "&t=" + encodeURIComponent(t.link_token || "") : ""; return '<button class="hbf-th" data-id="' + t.id + '" data-tok="' + esc(t.link_token || "") + '"><img alt="" data-card="' + API + "/api/throw/" + t.id + "/blob/card/0.png?x=1" + (t.link_token ? "&t=" + encodeURIComponent(t.link_token) : "") + '"><div><b>' + esc(s.headline || "Throw") + '</b><br><span class="hbf-muted">' + esc(fmtDate(t.date)) + (own ? " \u00b7 " + t.vis : "") + "</span></div></button>"; }).join("") + "</div>";
  }
  function loadCards(box) { box.querySelectorAll("img[data-card]").forEach(function (im) { fetch(im.getAttribute("data-card"), { headers: hdr() }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { im.src = URL.createObjectURL(b); }).catch(function () { im.className = "off"; }); }); }
  function bindList(box, list) {
    loadCards(box);
    box.querySelectorAll(".hbf-th").forEach(function (b) { b.onclick = function () { openThrow(b.getAttribute("data-id"), b.getAttribute("data-tok") || null); }; });
    box.querySelectorAll("[data-tk]").forEach(function (b) { b.onclick = function () { CUR = list; openTip(b.getAttribute("data-tk")); }; });
  }
  // Renders the Form section into host element for a player name. Own view (all throws) when an access code for this person is present.
  function section(host, name) {
    css(); host.innerHTML = '<div class="hbf-muted">Loading\u2026</div>';
    var key = ls(KEY), own = Promise.resolve(null);
    if (key) own = jf("/api/mine", { headers: hdr() }).then(function (m) { return m.person.name.toLowerCase().replace(/\s+/g, " ") === String(name).toLowerCase().replace(/\s+/g, " ") ? m : null; }).catch(function () { return null; });
    own.then(function (m) {
      if (m) return { list: m.throws, own: true };
      return jf("/api/profile/" + encodeURIComponent(name)).then(function (p) { return { list: p.throws, own: false }; }).catch(function () { return { list: [], own: false }; });
    }).then(function (r) {
      if (!r.list.length && !r.own) { host.innerHTML = ""; host.style.display = "none"; return; }
      host.style.display = ""; host.innerHTML = dashboardHtml(r.list, "Top tips") + '<div class="hbf-h" style="margin:1em 0 .5em">' + (r.own ? "Your throws" : "Throws") + "</div>" + thumbs(r.list, r.own) + (!r.own && !key ? '<details><summary>My access code</summary>' + keyForm() + "</details>" : "");
      bindList(host, r.list); bindKey(host, function () { section(host, name); });
    });
  }
  function bindKey(host, done) { var b = host.querySelector("#hbf-kb"); if (!b) return; b.onclick = function () { var v = host.querySelector("#hbf-kc").value.trim(); if (!v) return; ls(KEY, v); jf("/api/mine", { headers: hdr() }).then(function () { done(); }).catch(function () { ls(KEY, null); host.querySelector("#hbf-ke").textContent = "Code not recognized"; }); }; }
  // Open from a link: ?form=<id>&t=<token>
  function fromUrl() { var m = /[?&]form=([a-f0-9]{32})/.exec(location.search); if (!m) return false; var t = /[?&]t=([a-f0-9]+)/.exec(location.search); openThrow(m[1], t ? t[1] : null); return true; }
  function norm(n) { return String(n || "").trim().toLowerCase().replace(/\s+/g, " "); }
  var PROBE = {};
  function has(name) { return PROBE[norm(name)] === true; }
  function probe(name, cb) {
    var k = norm(name); if (k in PROBE) return; PROBE[k] = false;
    (ls(KEY) ? jf("/api/mine", { headers: hdr() }).then(function (m) { return norm(m.person.name) === k ? true : null; }).catch(function () { return null; }) : Promise.resolve(null))
      .then(function (own) { return own ? true : jf("/api/profile/" + encodeURIComponent(name)).then(function (p) { return p.throws.length > 0; }).catch(function () { return false; }); })
      .then(function (v) { if (v) { PROBE[k] = true; if (cb) cb(); } });
  }
  function openMine() {
    if (!ls(KEY)) return;
    jf("/api/mine", { headers: hdr() }).then(function (m) { push(function () { mount(m.person.name, '<div id="hbf-host"></div>', false, function (box) { section(box.querySelector("#hbf-host"), m.person.name); }); }); }).catch(function () { ls(KEY, null); });
  }
  function keyFromHash() { var m = /[#&]fk=([a-f0-9]{16,64})/.exec(location.hash); if (!m) return false; ls(KEY, m[1]); try { history.replaceState(null, "", location.pathname + location.search + location.hash.replace(/[#&]fk=[a-f0-9]+/, "")); } catch (e) {} openMine(); return true; }
  root.HBForm = { open: openThrow, section: section, fromUrl: function () { return keyFromHash() || fromUrl(); }, close: close, aggregate: aggregate, has: has, probe: probe, mine: openMine, setKey: function (k) { ls(KEY, k); } };
  if (document.readyState !== "loading") setTimeout(root.HBForm.fromUrl, 0); else document.addEventListener("DOMContentLoaded", function () { root.HBForm.fromUrl(); });
})(window);
