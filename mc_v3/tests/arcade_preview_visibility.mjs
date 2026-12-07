// Scoped Arcade preview regression, no live device requests or game starts.
// Run: node mc_v3/tests/arcade_preview_visibility.mjs
// Network-restricted runner: append --memory (all app assets inline; transports mocked).
// Phone/webapp bundle including actual WASM startup: append --memory --phone.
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
const memory=process.argv.includes('--memory'),phone=process.argv.includes('--phone');
assert.ok(!phone||memory,'--phone requires --memory');
const browser=await chromium.launch();
try{
 for(const [width,height,legacy] of [[1024,665,true],[1024,768,true],[768,900,true],[768,1024,true],[390,844,false],[1440,900,false]]){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',reducedMotion:'no-preference'});
  try{
   const page=await ctx.newPage();
   if(memory){
   // Offline container adaptation: no browser navigation to network origins. Use the exact
   // Git-verified page and assets, inline them at their original positions, and stub transports.
   await ctx.route('**/*',route=>route.abort());
   page.on('pageerror', e=>console.log('PAGE ERROR',e.message));
   await page.exposeBinding('__offlineFetch',async (_src,url,init)=>{
    const u=new URL(url,'http://arcade.hbnightflyers.com/'),p=u.pathname;
    if(p==='/arcade/id')return {ok:true,status:200,json:{d:'test-device-offline'}};
    const m=await mock(allowed[p]||u.href,{method:()=>init.method||'GET',postData:()=>init.body||''});
    return {ok:!!m&&!m.abort&&(m.status||200)<400,status:m?.status|| (m?200:404),json:m?.json??null,body:m?.body??''};
   });
   const localArcadeSource=fs.readFileSync(path.join(root,'arcade.js'),'utf8');
   const setup=`<script>
    (function(){var store={},cookies='';Object.defineProperty(document,'cookie',{configurable:true,get:function(){return cookies},set:function(v){cookies=v}});
    for(var key of ['localStorage','sessionStorage'])try{Object.defineProperty(window,key,{configurable:true,value:{getItem:function(k){return Object.prototype.hasOwnProperty.call(store,k)?store[k]:null},setItem:function(k,v){store[k]=String(v)},removeItem:function(k){delete store[k]}}})}catch(e){}
    window.fetch=function(url,init){var u=typeof url==='string'?url:url.url;var i=init||{};return window.__offlineFetch(u,{method:i.method||'GET',body:typeof i.body==='string'?i.body:''}).then(function(r){return {ok:r.ok,status:r.status,json:function(){return Promise.resolve(r.json)},text:function(){return Promise.resolve(r.body||JSON.stringify(r.json))}}})};
    navigator.sendBeacon=function(){return true};
    var append=Node.prototype.appendChild;
    Node.prototype.appendChild=function(node){if(node&&node.tagName==='SCRIPT'&&/^\\/arcade\\/arcade\\.js(?:\\?|$)/.test(node.getAttribute('src')||'')){node.removeAttribute('src');node.textContent=${JSON.stringify(localArcadeSource).replace(/<\/script/gi,'<\\/script')};}return append.call(this,node)};
    })();<\/script>`;
   let html=fs.readFileSync(path.join(root,phone?'phone/index.html':'play/index.html'),'utf8');
   html=html.replace('<head>','<head>'+setup);
   html=html.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"[^>]*>/g,(_m,u)=>{
    const rel=u.replace(/^\.\.\//,'').replace(/^\/arcade\//,'').split('?')[0];let css=fs.readFileSync(path.join(root,rel==='phone.css'?'phone/phone.css':rel),'utf8');
    if(rel==='arcade.css'&&legacy){assert.ok(marker.test(css),'missing legacy layout rule');css=css.replace(marker,s=>s.replace('@supports not (inset:0)','@supports (display:block)'));}
    return '<style>'+css+'</style>';
   });
   html=html.replace(/<script\s+src="([^"]+)"[^>]*><\/script>/g,(_m,u)=>{
    const asset=u.replace(/^\.\.\//,'').replace(/^\/arcade\//,'').split('?')[0];
    const rel=asset==='qr.js'?'play/qr.js':['engine.js','local.js'].includes(asset)?'phone/'+asset:asset;
    const js=fs.readFileSync(path.join(root,rel),'utf8');return '<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>';
   });
   await page.setContent(html,{waitUntil:'domcontentloaded',timeout:15000});
   }else{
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
   await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:15000});
   }
   if(phone)await page.waitForFunction(()=>!!window.__arcadeLocal&&!!window.HBNF_ENGINE,null,{timeout:15000});
   await page.waitForFunction(()=>document.querySelectorAll('.cab canvas[data-art]').length===15&&Array.from(document.querySelectorAll('.cab canvas[data-art]')).every(c=>c._f&&window.HBArt[c.dataset.art]),null,{timeout:15000});
   const initialFrames=await page.locator('.cab canvas[data-art]').evaluateAll(cs=>cs.map(c=>c._f));
   await page.waitForFunction(old=>Array.from(document.querySelectorAll('.cab canvas[data-art]')).every((c,i)=>c._f!==old[i]),initialFrames,{timeout:5000});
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
   console.log('PASS '+(phone?'phone ':'cart ')+width+'x'+height+' '+(legacy?'forced legacy':'modern')+' 15 visible, selectable previews and animated screenshot');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
