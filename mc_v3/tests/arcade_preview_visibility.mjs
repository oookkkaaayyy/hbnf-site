// Scoped Arcade preview regression, no live device requests or game starts.
// Run: node mc_v3/tests/arcade_preview_visibility.mjs
// Forced legacy CSS in modern Chromium is a geometry/compositing test, NOT Safari 12 acceptance.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { handler } from '../../scripts/layout_guard/mocks/mc.mjs';
const require=createRequire(import.meta.url), {chromium}=require('playwright');
const root=fileURLToPath(new URL('../site/',import.meta.url));
const origin='http://arcade.hbnightflyers.com';
const mock=handler('live');
const assets=/^(family\.css|arcade\.css|me\.js|arcade_art\.js|arcade\.js|fit\.js|sheet\.js|cartguide\.js|board\.js|stats\/(hbdata|hbseason|hbstats)\.js)$/;
const marker=/\/\* ios12-preview-layout:start \*\/[\s\S]*?\/\* ios12-preview-layout:end \*\//;
const allowed={'/gb/s':'http://192.168.77.30/s','/aux/json/info':'http://192.168.77.11/json/info','/hbnf-cart/json/state':'http://192.168.77.10/json/state'};
const browser=await chromium.launch();
try{
 for(const [width,height,legacy] of [[1024,665,true],[1024,768,true],[768,900,true],[768,1024,true],[390,844,false],[1440,900,false]]){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',reducedMotion:'no-preference'});
  try{
   await ctx.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(req.method()!=='GET')return route.abort();
    if(u.origin===origin){
     const p=u.pathname,rel=p==='/'?'play/index.html':p==='/qr.js'?'play/qr.js':p.slice(1);
     if(allowed[p]){const m=await mock(allowed[p],req);return route.fulfill({json:m.json});}
     if(p==='/'||p==='/qr.js'||assets.test(rel)){
      let body=fs.readFileSync(path.join(root,rel),'utf8');
      if(rel==='arcade.css'&&legacy){assert.ok(marker.test(body),'missing legacy layout rule');body=body.replace(marker,s=>s.replace('@supports not (inset:0)','@supports (display:block)'));}
      return route.fulfill({contentType:rel.endsWith('.html')?'text/html':rel.endsWith('.css')?'text/css':'text/javascript',body});
     }
     return route.abort();
    }
    const m=await mock(req.url(),req);
    if(m?.abort)return route.abort();
    if(m?.json!==undefined)return route.fulfill({status:m.status||200,json:m.json,headers:{'Access-Control-Allow-Origin':'*'}});
    if(m?.body!==undefined)return route.fulfill({status:m.status||200,body:m.body,contentType:m.type||'text/plain',headers:{'Access-Control-Allow-Origin':'*'}});
    return route.abort();
   });
   const page=await ctx.newPage();
   await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:15000});
   await page.waitForFunction(()=>document.querySelectorAll('.cab canvas[data-art]').length===15&&Array.from(document.querySelectorAll('.cab canvas[data-art]')).every(c=>c._f&&window.HBArt[c.dataset.art]),null,{timeout:15000});
   const geometry=await page.locator('.cab').evaluateAll(bs=>bs.map(b=>{
    const c=b.querySelector('canvas'),s=b.querySelector('.scr'),t=b.querySelector('.plate'),r=c.getBoundingClientRect(),sr=s.getBoundingClientRect(),br=b.getBoundingClientRect(),tr=t.getBoundingClientRect();
    return {game:c.dataset.art,w:r.width,h:r.height,contained:r.left>=br.left-1&&r.right<=br.right+1&&r.top>=br.top-1&&r.bottom<=br.bottom+1&&r.left>=sr.left-1&&r.right<=sr.right+1&&r.top>=sr.top-1&&r.bottom<=sr.bottom+1,above:r.bottom<=tr.top+1};
   }));
   assert.equal(geometry.length,15);
   for(const g of geometry)assert.ok(g.w>=24&&g.h>=12&&g.contained&&g.above,JSON.stringify({width,height,legacy,...g}));
   // Examine the composited screenshot, not getImageData from the game's backing canvas.
   const tiles=page.locator('.cab canvas[data-art]');
   for(let i=0;i<15;i++){
    const tile=tiles.nth(i);await tile.scrollIntoViewIfNeeded();
    const hit=await tile.evaluate(c=>{const r=c.getBoundingClientRect(),b=c.closest('.cab');return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));});
    assert.ok(hit,'preview must be inside its selectable cabinet '+i);
    const png=await tile.screenshot({timeout:5000});
    const visible=await page.evaluate(b64=>new Promise((resolve,reject)=>{
     const im=new Image();im.onerror=reject;im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let colored=0,black=0;for(let j=0;j<d.length;j+=4){if(Math.max(d[j],d[j+1],d[j+2])>55&&Math.max(d[j],d[j+1],d[j+2])-Math.min(d[j],d[j+1],d[j+2])>15)colored++;if(Math.max(d[j],d[j+1],d[j+2])<12)black++;}resolve({colored,black});};im.src='data:image/png;base64,'+b64;
    }),png.toString('base64'));
    assert.ok(visible.colored>5&&visible.black>5,JSON.stringify({width,height,legacy,tile:i,visible}));
   }
   const first=tiles.first();await first.scrollIntoViewIfNeeded();
   const a=await first.screenshot();let changed=false;
   for(let i=0;i<4&&!changed;i++){await page.waitForTimeout(390);changed=!a.equals(await first.screenshot());}
   assert.ok(changed,'Snake preview must visibly animate');
   console.log('PASS '+width+'x'+height+' '+(legacy?'forced legacy':'modern')+' 15 visible, selectable previews and animated screenshot');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
