// Job 4: actual arcade-host URL resolution and status UI, mock before release, read-only LAN after release.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { handler } from '../../scripts/layout_guard/mocks/mc.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const live = process.argv.includes('--live');
const bridgeMenu = process.argv.includes('--bridge-menu');
assert.ok(!(live&&bridgeMenu),'synthetic input never runs on live cart');
let menuSeq=0, menuEvents=[], opens=[], delayedStatus=false;
const root = fileURLToPath(new URL('../site/', import.meta.url));
const host = 'arcade.hbnightflyers.com';
const origin = 'http://' + host;
const assets = /^(family\.css|arcade\.css|me\.js|arcade_art\.js|arcade\.js|fit\.js|sheet\.js|cartguide\.js|board\.js|stats\/(hbdata|hbseason|hbstats)\.js)$/;
const allowed = new Set(['/hbnf-cart/json/state', '/aux/json/info', '/gb/s']);
const mock = handler('live');
const type = p => p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'text/css';
const browser = await chromium.launch({ args: live ? ['--host-resolver-rules=MAP ' + host + ' 192.168.77.1', '--no-proxy-server'] : [] });
try {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' });
  const payload = {};
  const served = new Map();
  await ctx.route('**/*', async route => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname === host) {
      const p = u.pathname, rel = p === '/' ? 'play/index.html' : p === '/qr.js' ? 'play/qr.js' : p.slice(1);
      if (req.method() !== 'GET') return route.abort();
      if (allowed.has(p)) {
        if (live) return route.continue();
        const target = p === '/gb/s' ? 'http://192.168.77.30/s' : p === '/aux/json/info' ? 'http://192.168.77.11/json/info' : 'http://192.168.77.10/json/state';
        const m = await mock(target, req);
        if (bridgeMenu && p==='/gb/s') {
          if (delayedStatus && !u.searchParams.has('nav')) await new Promise(resolve=>setTimeout(resolve,1100));
          return route.fulfill({json:{...m.json,boot:42,seq:menuSeq,nav:u.searchParams.has('nav')?1:0,events:menuEvents}});
        }
        return route.fulfill({ json: m.json });
      }
      if (p === '/' || p === '/qr.js' || assets.test(rel)) {
        if (live) return route.continue();
        return route.fulfill({ contentType: type(rel), body: fs.readFileSync(path.join(root, rel)) });
      }
      return route.abort();
    }
    // Live smoke makes NO gameplay, controller swap, UV or production-data mutations.
    if (live && u.hostname === '192.168.77.10' && u.pathname === '/hbnf/g' && u.searchParams.get('o') === 'st' && req.method() === 'GET') return route.continue();
    if (bridgeMenu && u.pathname==='/hbnf/g' && u.searchParams.get('o')==='open') opens.push(u.searchParams.get('i'));
    const m = await mock(req.url(), req);
    if (m?.abort) return route.abort();
    if (m?.json !== undefined) return route.fulfill({ status: m.status || 200, json: m.json, headers: { 'Access-Control-Allow-Origin': '*' } });
    if (m?.body !== undefined) return route.fulfill({ status: m.status || 200, body: m.body, contentType: m.type || 'text/plain', headers: { 'Access-Control-Allow-Origin': '*' } });
    return route.abort();
  });
  const page = await ctx.newPage();
  page.on('response', r => {
    const u = new URL(r.url());
    if (u.hostname === host) served.set(u.pathname, r.status());
  });
  await page.goto(origin + '/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForFunction(() => document.querySelectorAll('canvas[data-art]').length === 15 && Array.from(document.querySelectorAll('canvas[data-art]')).every(c => c._f && window.HBArt[c.dataset.art]), null, { timeout: 15000 });
  const painted = await page.locator('canvas[data-art]').evaluateAll(cs => cs.filter(c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    for (let i = 0; i < d.length; i += 4) if (d[i] || d[i+1] || d[i+2]) return true;
    return false;
  }).length);
  assert.equal(painted, 15, 'all 15 previews must contain drawn color');
  console.log('PASS: 15 painted game previews at the arcade hostname');
  assert.equal(await page.locator('#gdS').isVisible(), false);
  const size = await page.locator('#gdB').boundingBox();
  assert.equal(size.width, 44);
  assert.equal(size.height, 44);
  const responses = Array.from(allowed).map(p => page.waitForResponse(r => new URL(r.url()).hostname === host && new URL(r.url()).pathname === p && r.ok(), {timeout:12000}));
  await page.locator('#gdB').click();
  for (const r of await Promise.all(responses)) payload[new URL(r.url()).pathname] = await r.json();
  await page.waitForFunction(() => document.querySelectorAll('#gdL .r').length === 5, null, { timeout: 12000 });
  const rows = await page.locator('#gdL .r').evaluateAll(rs => rs.map(r => [r.querySelector('.n').textContent, r.querySelector('.v').textContent]));
  const labels = rows.map(r => r[0]);
  assert.deepEqual(labels, ['Cart', 'Matrix', 'Underglow', 'UV lights', 'Controllers']);
  assert.equal(rows[0][1], 'Connected');
  assert.notEqual(rows[3][1], 'Not responding');
  assert.notEqual(rows[4][1], 'Box not responding');
  for (const p of ['/', '/family.css', '/arcade.css', '/me.js', '/arcade_art.js', '/arcade.js', '/fit.js', '/sheet.js', '/cartguide.js', '/qr.js', ...allowed]) assert.equal(served.get(p), 200, p + ' must return HTTP 200');
  assert.ok(payload['/hbnf-cart/json/state']?.HBNF, 'missing Elite HBNF state');
  assert.ok(payload['/aux/json/info']?.ver, 'missing AUX info');
  assert.ok(Array.isArray(payload['/gb/s']?.c), 'missing GameBridge controller state');
  const h = payload['/hbnf-cart/json/state'].HBNF;
  assert.equal(rows[1][1], h.allOff ? 'All off' : h.matrixBrightness ? 'On' : 'Off');
  assert.equal(rows[2][1], h.allOff ? 'All off' : h.auxBrightness ? 'On' : 'Off');
  const uv = [h.uv?.rim?.mode, h.uv?.bar?.mode].map(v => v && v !== 'off');
  assert.equal(rows[3][1], uv[0] && uv[1] ? 'Both on' : uv[0] ? 'Rim on' : uv[1] ? 'Bar on' : 'Off');
  const n = payload['/gb/s'].c.filter(Boolean).length;
  assert.equal(rows[4][1], n === 2 ? 'Both on' : n === 1 ? 'One on' : 'None on');
  console.log('PASS: status panel matches reported device state: ' + JSON.stringify(rows));
  await page.locator('#gdS .sx').click();
  assert.equal(await page.locator('#gdS').isVisible(), false);
  console.log('PASS: help opens, shows five statuses and closes');
  if (bridgeMenu) {
    // No browser Gamepad API injection: drive the real GameBridge JSON path.
    const nextNav = () => page.waitForResponse(r=>new URL(r.url()).pathname==='/gb/s'&&new URL(r.url()).searchParams.has('nav'),{timeout:10000});
    await nextNav(); await nextNav(); // seed the newly claimed lease
    delayedStatus=true; await page.waitForTimeout(100);
    const sendMenu = async key => { menuEvents=[...menuEvents,[++menuSeq,key,0]].slice(-8); await nextNav(); await page.waitForTimeout(120); };
    await sendMenu('r');
    await page.locator('.cab.pfoc').waitFor({timeout:5000});
    await sendMenu('a');
    await page.locator('#pop').waitFor({timeout:5000});
    await nextNav(); await nextNav();
    assert.equal(opens.length,0,'replayed select must not start a game');
    await sendMenu('h');
    await page.locator('#pop').waitFor({state:'detached',timeout:5000});
    await sendMenu('r'); await sendMenu('a');
    await page.locator('#pop').waitFor({timeout:5000});
    await sendMenu('d');
    await page.locator('#pop [data-cb].pfoc').waitFor({timeout:5000});
    await sendMenu('a');
    assert.deepEqual(opens,['770301'],'box-controlled game must use GameBridge client id once');
    console.log('PASS: real GameBridge transport, focus, select, back, replay prevention and controller-owned launch');
  } else if (!live) {
    // Fake one browser Gamepad using the standard mapping. Do not start a real game.
    await page.evaluate(() => {
      const g = { index: 0, id: 'Mock controller', connected: true, mapping: 'standard', axes: [0,0,0,0], buttons: Array.from({length:17}, () => ({pressed:false,value:0})) };
      window.__job4pad = g; navigator.getGamepads = () => [g];
      const e = new Event('gamepadconnected'); e.gamepad = g; window.dispatchEvent(e);
    });
    const button = async (i, down) => {
      await page.evaluate(([i, down]) => { window.__job4pad.buttons[i] = { pressed: down, value: down ? 1 : 0 }; }, [i,down]);
      await page.waitForTimeout(180);
    };
    await button(12, true); await button(12, false);
    await button(15, true); await button(15, false);
    await page.locator('.cab.pfoc').waitFor({timeout:5000});
    await button(0, true); await button(0, false);
    await page.locator('#pop').waitFor({timeout:5000});
    await button(9, true); await button(9, false);
    await page.locator('#pop').waitFor({state:'detached',timeout:5000});
    console.log('PASS: simulated D-pad, A select and Home back');
  } else {
    console.log('PASS: live GameBridge status route; physical pairing/input and illumination require device acceptance');
  }
  await ctx.close();
} finally {
  await browser.close();
}
