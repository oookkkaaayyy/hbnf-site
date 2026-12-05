// Mission Control arcade "Controllers" launch, end to end in Chromium: the page is served as on the Opal,
// 192.168.77.10 is the fake Elite (elite_sim.cjs, real cart game code) and 192.168.77.30 a fake GameBridge.
// Checks: the launch seats the box's two fixed ids, the page follows the game as player 1's screen,
// leaving restores the page's own id, and no leaderboard score is submitted for a controllers game.
// Usage: NODE_PATH=<dir with playwright> node page_test.mjs <elite_sim port>
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const PORT = +process.argv[2] || 18080, SITE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../site');
const B1 = 770301, B2 = 770302; let fails = 0, submits = 0;
const ck = (ok, w) => { console.log((ok ? 'PASS ' : 'FAIL ') + w); if (!ok) fails++; };
const log = async () => (await (await fetch(`http://127.0.0.1:${PORT}/_log`)).json());
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1133, height: 744 } }); const page = await ctx.newPage();
await page.route('**/*', async (r) => {
  const u = new URL(r.request().url());
  if (u.hostname === '192.168.77.1' && u.pathname.startsWith('/mission-control-local/')) {
    const f = path.join(SITE, u.pathname.slice('/mission-control-local/'.length) || 'index.html');
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const ct = { html: 'text/html', js: 'text/javascript', css: 'text/css' }[f.split('.').pop()] || 'application/octet-stream';
    return r.fulfill({ status: 200, contentType: ct, body: fs.readFileSync(f) });
  }
  if (u.hostname === '192.168.77.10') { const res = await fetch(`http://127.0.0.1:${PORT}${u.pathname}${u.search}`); return r.fulfill({ status: res.status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: await res.text() }); }
  if (u.hostname === '192.168.77.30') return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ v: 'gb1', c: [1, 1], ids: [B1, B2], cart: 1 }) });
  if (/arcade_(submit|score)/.test(u.pathname)) submits++;
  return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
});
await page.goto('http://192.168.77.1/mission-control-local/play/index.html');
await page.waitForSelector('.cab[data-k="pong"]', { timeout: 10000 });
await page.waitForTimeout(800);
const own = await page.evaluate(() => +localStorage.getItem('hbnfg'));
await page.click('.cab[data-k="pong"]'); await page.waitForSelector('#gbr [data-cb="2"]', { timeout: 4000 });
await page.click('#gbr [data-cb="2"]'); await page.waitForTimeout(2500);
let L = await log();
ck(L.some((e) => e.o === 'open' && e.i === B1 && e.q.g === 'pong'), 'Controllers 2 players: pong opened under the first box id');
ck(L.some((e) => e.o === 'join' && e.i === B2), 'second box id joined');
ck(!L.some((e) => e.i === own && e.o !== 'st'), 'the page sent no game command under its own id');
ck(await page.evaluate(() => !!document.querySelector('.slots')), 'page shows the two-player ready screen');
await fetch(`http://127.0.0.1:${PORT}/hbnf/g?o=ready&i=${B1}`); await fetch(`http://127.0.0.1:${PORT}/hbnf/g?o=ready&i=${B2}`);  // the controllers press A
await page.waitForTimeout(4200);
ck(await page.evaluate(() => window.__arcadeDebug().S.s === 3 && window.__arcadeDebug().S.me === 0), 'page follows play as the box seat');
await fetch(`http://127.0.0.1:${PORT}/hbnf/g?o=exit&i=${B1}`); await page.waitForTimeout(1500);   // Home on a controller
ck(await page.evaluate(() => window.__arcadeDebug().mode === 'm'), 'page back at the games list after Home');
await page.click('.cab[data-k="snake"]'); await page.waitForSelector('[data-pm="play"]'); await page.click('[data-pm="play"]'); await page.waitForTimeout(1200);
L = await log();
ck(L.some((e) => e.o === 'open' && e.i === own && e.q.g === 'snake'), 'a normal Play afterwards uses the page own id again');
ck(submits === 0, 'no leaderboard score submitted for the controllers game');
await b.close(); console.log(fails ? 'PAGE_TEST FAIL' : 'PAGE_TEST PASS'); process.exit(fails ? 1 : 0);
