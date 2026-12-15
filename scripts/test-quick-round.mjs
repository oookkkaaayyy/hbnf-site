#!/usr/bin/env node
// Quick Round regression: the shared course list (no duplicates, Layout Builder names and aliases, one order for selector and map),
// the stored round (numeric scores only, hole coordinates for the live map), and the full journey on the home screen
// (set up in the tray, score on the main screen, edit mid-round, reload, finish) on iPhone, iPad and desktop.
// Everything runs against a local copy of the home page with mocked data; nothing reaches production.
//   node scripts/test-quick-round.mjs            model checks, then the browser journey (needs Playwright + Chromium)
//   node scripts/test-quick-round.mjs --model    model checks only
import fs from 'fs';
import vm from 'vm';
import assert from 'assert';
import { createRequire } from 'module';

const root = new URL('..', import.meta.url);
const site = (f) => fs.readFileSync(new URL('mc_v3/site/' + f, root));
const meSrc = site('me.js').toString();
const fx = JSON.parse(fs.readFileSync(new URL('scripts/fixtures/quick-round-course.json', root), 'utf8'));
const fails = [];
const check = (name, fn) => { try { fn(); console.log('ok    ' + name); } catch (e) { fails.push(name); console.log('FAIL  ' + name + '\n      ' + String(e.message).split('\n').slice(0, 6).join('\n      ')); } };

// Reference rows shaped like hbnf_course_reference_points: Main and Short tees, the active basket and an old basket per hole.
const rows = [];
for (let n = 1; n <= 18; n++) {
  const lat = 33.6975 + n * 0.00011, lon = -118.0095 + n * 0.00014;
  rows.push({ id: 'M' + n, hole_n: n, kind: 'tee', label: 'Main', lat, lon, active: true });
  rows.push({ id: 'S' + n, hole_n: n, kind: 'tee', label: 'Short', lat: lat + 0.00004, lon, active: false });
  rows.push({ id: 'A' + n, hole_n: n, kind: 'basket', label: 'A', lat: lat + 0.0002, lon: lon + 0.0003, active: true });
  rows.push({ id: 'B' + n, hole_n: n, kind: 'basket', label: 'B', lat: lat + 0.00022, lon: lon + 0.00031, active: false });
}
rows.push({ id: 'tee_temp9', hole_n: 9, kind: 'tee', label: 'Temp by 6', lat: 33.6982901, lon: -118.0088683, active: false });
rows.push({ id: 'pin_new16', hole_n: 16, kind: 'basket', label: 'New 16', lat: 33.6981767, lon: -118.0070098, active: false });

// ---- model: run the marked block of me.js on its own
const block = /\/\* qr-model:start[\s\S]*?\/\* qr-model:end \*\//.exec(meSrc);
assert(block, 'me.js has no qr-model block');
const ctx = {}; vm.createContext(ctx); vm.runInContext(block[0], ctx);
const Q0 = ctx.QRM, plain = (f) => (...a) => JSON.parse(JSON.stringify(f(...a)) ?? 'null');
const Q = { ...Q0, choices: plain(Q0.choices), payload: plain(Q0.payload), standings: plain(Q0.standings) };
const model = Q.build(rows, fx.studio, fx.pins);
const tees = Q.choices(model, 'tee'), bsks = Q.choices(model, 'basket');
const ids = (a) => a.map((r) => r.id), labels = (a) => a.map((r) => r.label);
const count = (a, v) => a.filter((x) => x === v).length;

check('no duplicate ids or names in either selector', () => {
  for (const a of [tees, bsks]) { assert.strictEqual(new Set(ids(a)).size, a.length, 'duplicate id'); assert.strictEqual(new Set(labels(a)).size, a.length, 'duplicate name: ' + labels(a).filter((l, i, x) => x.indexOf(l) !== i)); }
});
check('standard tees and baskets come first, in hole order', () => {
  assert.deepStrictEqual(ids(tees).slice(0, 36), [...Array(18)].map((_, i) => 'pad:main-' + (i + 1)).concat([...Array(18)].map((_, i) => 'pad:short-' + (i + 1))));
  assert.deepStrictEqual(ids(bsks).slice(0, 18), [...Array(18)].map((_, i) => 'bsk:' + (i + 1)));
  assert.strictEqual(tees[0].label, 'Main 1'); assert.strictEqual(tees[18].label, 'Short 1'); assert.strictEqual(bsks[17].label, 'Basket 18');
});
check('Parking Lot and Practice 1 appear exactly once', () => {
  assert.strictEqual(count(labels(tees), 'Parking Lot'), 1); assert.strictEqual(count(labels(bsks), 'Practice 1'), 1);
  assert.strictEqual(count(labels(tees).concat(labels(bsks)), 'Parking Lot'), 1);
});
check('custom points keep their Layout Builder names and owner pins', () => {
  assert.deepStrictEqual(labels(tees).slice(37), ['Long 2', 'Near Basket 6', 'Parking Lot', 'Path By 11 Pad', 'Path By 16', 'Path By 9 Basket', 'Path By Stairs']);
  assert.deepStrictEqual(labels(bsks).slice(18), ['Hanging Near Pad 9', 'Practice 1', 'Practice 2', 'Practice 3']);
  const p16 = model.by['pad:path-by-16']; assert.deepStrictEqual([p16.lat, p16.lon], [33.6983584, -118.0070591], 'pin position wins over a review pair');
});
check('aliases and old saved ids resolve to one canonical point', () => {
  const c = model.canon;
  assert.strictEqual(c('pad:parking-near-pad-10'), 'pad:parking-lot'); assert.strictEqual(c('pad:sidewalk-by-memorial-basket'), 'pad:parking-lot');
  assert.strictEqual(c('pad:main-mod-8'), 'pad:main-8'); assert.strictEqual(c('bsk:tree-above-9-pad'), 'bsk:hanging-near-pad-9');
  assert.strictEqual(c('M7'), 'pad:main-7'); assert.strictEqual(c('S7'), 'pad:short-7'); assert.strictEqual(c('A7'), 'bsk:7'); assert.strictEqual(c('nope'), null);
  for (const k of Object.keys(fx.studio.mg.m)) assert(!model.by[k] || k === c(k), 'alias listed as its own point: ' + k);
});
check('active-basket rule: old baskets stay out of the selector and map list', () => {
  assert(!ids(bsks).includes('B3') && !ids(bsks).includes('pin_new16')); assert(ids(tees).includes('tee_temp9'));
});
check('round payload: numeric scores only, real players only, coordinates on every placed hole', () => {
  const st = { players: ['Ava', 'Ben'], holes: [{ hole_n: 1, tee: 'pad:main-1', bsk: 'bsk:1', par: 3 }, { hole_n: 2, tee: 'pad:parking-lot', bsk: 'bsk:practice-1', par: 4 }, { hole_n: 3, tee: null, bsk: 'bsk:3', par: 3 }],
    scores: { 0: { Ava: 3, Ben: '' }, 1: { Ava: '5', Gone: 4 }, 2: { Ben: 0 } }, status: 'live' };
  const p = Q.payload(st, model);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(p.scores)), { 0: { Ava: 3 }, 1: { Ava: 5 } });
  assert.strictEqual(p.holes[1].tee.lat, 33.6983751); assert.strictEqual(p.holes[1].bsk.id, 'bsk:practice-1'); assert(p.holes[1].feet > 0);
  assert.strictEqual(p.holes[2].tee, null); assert.strictEqual(p.holes[1].par, 4);
});
check('standings: best total leads, ties share a rank', () => {
  const st = { players: ['Ava', 'Ben', 'Cy'], holes: [{ par: 3 }, { par: 3 }], scores: { 0: { Ava: 3, Ben: 2, Cy: 3 }, 1: { Ava: 4, Ben: 4 } } };
  const s = Q.standings(st);
  assert.deepStrictEqual(s.map((r) => r.name), ['Ben', 'Cy', 'Ava']); assert.deepStrictEqual(s.map((r) => [r.rank, r.rel, r.thru]), [[1, 0, 2], [1, 0, 1], [3, 1, 2]]); assert.deepStrictEqual(s.map((r) => r.tie), [true, true, false]);
  assert.strictEqual(Q.firstOpen(st), 1);
});

if (process.argv.includes('--model')) finish();

// ---- browser journey
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { console.log('FAIL  browser journey: Playwright is not installed here'); fails.push('browser'); finish(); }

const HOME = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/holemap.css"><style>body{margin:0;background:#1a140e;color:#f4e9d6;font-family:Arial}main.wrap{display:grid;grid-template-columns:1fr;max-width:1100px;margin:0 auto}.card{background:#30271d;border-radius:14px;padding:6px}#status,#cols{margin:8px;padding:10px;background:#292119}</style></head>
<body><main class="wrap"><div id="status">Next round</div><div id="tabs"></div><div id="cols"><div id="main" class="card">League board</div></div></main>
<script>window.HBMapRelease=function(){var M=window.HoleMap;if(M&&M.P){try{M.P.w.remove()}catch(e){}M.P=null}window.HBMapLock=0}</script>
<script src="/holemap.js"></script><script src="/board.js"></script><script src="/me.js"></script></body></html>`;

const studioRows = [{ data: fx.studio }];
const pinRows = fx.pins.map((p) => ({ id: p.id, lat: p.lat, lon: p.lon }));
const VIEWS = [['iphone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['ipad', { viewport: { width: 820, height: 1180 }, hasTouch: true }], ['desktop', { viewport: { width: 1440, height: 900 } }]];
const browser = await pw.chromium.launch();
for (const [name, opts] of VIEWS) {
  const ups = []; let lastHoles = null;
  const ctx2 = await browser.newContext({ ...opts, serviceWorkers: 'block' });
  await ctx2.route('**/*', async (r) => {
    const u = new URL(r.request().url()), body = (b, t = 'application/json') => r.fulfill({ status: 200, contentType: t, body: typeof b === 'string' ? b : JSON.stringify(b) });
    if (u.hostname === 'hbnightflyers.com' && u.pathname === '/') return body(HOME, 'text/html');
    const f = /^\/(me\.js|board\.js|holemap\.js|holemap\.css|leaflet\.js)$/.exec(u.pathname);
    if (u.hostname === 'hbnightflyers.com' && f) return body(site(f[1]).toString(), f[1].endsWith('.css') ? 'text/css' : 'application/javascript');
    if (u.pathname.endsWith('/rpc/hbnf_quick_round_upsert')) { const b = JSON.parse(r.request().postData() || '{}'); ups.push(b); lastHoles = b.p_holes; return body(JSON.stringify(b.p_id || 'qr-test-1')); }
    if (u.pathname.endsWith('/rpc/hbnf_quick_round_layout')) { const h = (lastHoles || []).filter((x) => x.tee && x.bsk && x.tee.lat != null && x.bsk.lat != null).map((x) => ({ tee: [x.tee.lat, x.tee.lon], basket: [x.bsk.lat, x.bsk.lon], par: x.par, ft: x.feet || 0 })); return body(h.length ? { id: 'qr-test-1', holes: h } : null); }
    if (u.pathname.endsWith('/hbnf_course_reference_points')) return body(rows);
    if (u.pathname.endsWith('/hbnf_studio_state')) return body(studioRows);
    if (u.pathname.endsWith('/hbnf_studio_pins')) return body(pinRows);
    if (u.pathname.includes('/rest/v1/rpc/')) return body('null');
    if (u.pathname.includes('/rest/v1/')) return body([]);
    return r.abort();
  });
  const page = await ctx2.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e.message)));
  const step = async (label, fn) => { try { await fn(); console.log('ok    ' + name + ': ' + label); } catch (e) { fails.push(name + ': ' + label); console.log('FAIL  ' + name + ': ' + label + '\n      ' + String(e.message).split('\n').slice(0, 4).join('\n      ')); } };
  const rowNames = () => page.$$eval('#hbl .hbqs-row .nm b', (a) => a.map((b) => b.textContent));
  const tap = async (sel) => { await page.locator(sel).first().click(); await page.waitForTimeout(80); };
  const scoreBtn = (p, d) => `#hbl .hbqs-row:has(.nm b:text-is("${p}")) [data-qs-d="${d}"]`;
  const state = () => page.evaluate(() => window.HBQuickRoundNative && JSON.parse(JSON.stringify(window.HBQuickRoundNative.state())));

  await page.goto('https://hbnightflyers.com/', { waitUntil: 'load' });
  await step('normal home without a round: no scorecard, Quick Round tab present', async () => {
    await page.waitForSelector('#hbqr-side', { timeout: 10000 }); await page.waitForTimeout(500);
    assert.strictEqual(await page.locator('.hbqs').count(), 0);
  });
  await step('tray sets up players and holes with the shared list', async () => {
    await tap('#hbqr-side'); await page.waitForSelector('#hbqr-tray.open');
    for (const p of ['Ava', 'Ben <b>&']) { await page.fill('[data-qrn-player]', p); await page.press('[data-qrn-player]', 'Enter'); }
    for (let i = 0; i < 3; i++) await tap('[data-qrn-add]');
    await page.waitForFunction(() => document.querySelectorAll('[data-qrn-tee="0"] option').length > 40, null, { timeout: 8000 });
    assert.strictEqual(await page.inputValue('[data-qrn-tee="0"]'), 'pad:main-1'); assert.strictEqual(await page.inputValue('[data-qrn-bsk="0"]'), 'bsk:1');
    await page.selectOption('[data-qrn-tee="1"]', 'pad:parking-lot'); await page.selectOption('[data-qrn-bsk="1"]', 'bsk:practice-1');
    await tap('[data-qrn-par="1|4"]');
    const opt = await page.$$eval('[data-qrn-tee="1"] option, [data-qrn-bsk="1"] option', (a) => a.map((o) => [o.parentElement.dataset.qrnTee ? 't' : 'b', o.value, o.textContent]));
    const t = opt.filter((o) => o[0] === 't' && o[1]), b = opt.filter((o) => o[0] === 'b' && o[1]);
    assert.strictEqual(t.length, 44); assert.strictEqual(b.length, 22);
    assert.strictEqual(new Set(t.map((o) => o[2])).size, t.length); assert.strictEqual(new Set(b.map((o) => o[2])).size, b.length);
    assert.strictEqual(t.filter((o) => o[2] === 'Parking Lot').length, 1); assert.strictEqual(b.filter((o) => o[2] === 'Practice 1').length, 1);
    assert.strictEqual(await page.locator('.qrn-chip').count(), 2);
  });
  await step('Clear sits beside its selector', async () => {
    const boxes = await page.$$eval('.qrn-pair', (a) => a.map((p) => [...p.querySelectorAll('select')].map((s) => { const c = s.nextElementSibling, x = s.getBoundingClientRect(), y = c.getBoundingClientRect(); return [x.right, x.top, x.bottom, y.left, y.top, y.bottom, c.textContent]; })));
    for (const pair of boxes) for (const [sr, st, sb, cl, ct, cb, txt] of pair) { assert.strictEqual(txt, 'Clear'); assert(cl >= sr - 1, 'Clear not to the right'); assert(ct < sb && cb > st, 'Clear not on the select row'); }
    const over = await page.evaluate(() => { const p = document.querySelector('#hbqr-tray .hbqr-panel'); return p.scrollWidth - p.clientWidth; }); assert(over <= 1, 'tray scrolls sideways by ' + over);
  });
  await step('tray map shows the same points as the selectors', async () => {
    await page.waitForFunction(() => document.querySelectorAll('.qrn-map path.leaflet-interactive').length >= 66, null, { timeout: 10000 });
    const box = await page.locator('.qrn-map').boundingBox(); assert(box && box.width > 250 && box.height > 150, 'map box ' + JSON.stringify(box));
    assert.strictEqual(await page.locator('.qrn-map .qrn-hn').count(), 2, 'one number per placed hole');
  });
  await step('touch reorder moves the hole with its choices', async () => {
    const before = await state();
    await page.evaluate(() => { const hs = document.querySelectorAll('[data-qrn-hole]'), h = hs[1].querySelector('[data-qrn-drag]'), t = hs[0].getBoundingClientRect(), a = h.getBoundingClientRect();
      h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch', clientX: a.x + 5, clientY: a.y + 5 }));
      h.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerType: 'touch', clientX: t.x + 60, clientY: t.y + 20 })); });
    const after = await state(); assert.strictEqual(after.holes[0].tee, 'pad:parking-lot'); assert.strictEqual(after.holes[1].tee, before.holes[0].tee);
    assert.strictEqual(await page.inputValue('[data-qrn-tee="0"]'), 'pad:parking-lot');
  });
  await step('Score round opens the main-screen scorecard on hole 1', async () => {
    await tap('[data-qrn-go]'); await page.waitForSelector('#hbl .hbqs', { timeout: 5000 });
    assert(!(await page.locator('#hbqr-tray.open').count())); assert.strictEqual(await page.textContent('.hbqs-hole b'), 'Hole 1');
    assert.match(await page.textContent('.hbqs-hole small'), /Parking Lot to Practice 1 · Par 4/);
    assert.deepStrictEqual((await rowNames()).sort(), ['Ava', 'Ben <b>&'].sort()); assert.strictEqual(await page.locator('#hbl .hbqs b b').count(), 0, 'player name rendered as markup');
  });
  await step('scores across holes, leader to the top, back and forward keep scores', async () => {
    await tap(scoreBtn('Ava', '0')); await tap(scoreBtn('Ben <b>&', '1'));
    let s = await state(); assert.deepStrictEqual(s.scores[0], { Ava: 4, 'Ben <b>&': 5 });
    assert.strictEqual((await rowNames())[0], 'Ava');
    await tap('.hbqs-nav [data-qs-go="1"]'); assert.strictEqual(await page.textContent('.hbqs-hole b'), 'Hole 2');
    await tap(scoreBtn('Ava', '1')); await tap(scoreBtn('Ava', '1')); await tap(scoreBtn('Ben <b>&', '-1'));
    assert.strictEqual((await rowNames())[0], 'Ben <b>&', 'leader moves up once the hole is complete');
    assert.strictEqual(await page.locator('#hbl .hbqs-row .sc').first().textContent(), 'E');
    await tap('.hbqs-nav [data-qs-go="0"]'); assert.strictEqual(await page.textContent(scoreBtn('Ava', '0')), '4');
    await tap('.hbqs-dots [data-qs-go="2"]'); assert.strictEqual(await page.textContent('.hbqs-hole b'), 'Hole 3');
    await tap(scoreBtn('Ava', '-1')); await tap(scoreBtn('Ava', '-1')); await tap(scoreBtn('Ava', '-1')); s = await state(); assert.strictEqual(s.scores[2], undefined, 'stepping below 1 clears the score');
  });
  await step('edit mid-round: add a player and a hole, scores kept', async () => {
    await tap('[data-qs-edit]'); await page.waitForSelector('#hbqr-tray.open');
    await page.fill('[data-qrn-player]', 'Cy'); await page.press('[data-qrn-player]', 'Enter'); await tap('[data-qrn-add]'); await tap('[data-qrn-close]');
    const s = await state(); assert.strictEqual(s.players.length, 3); assert.strictEqual(s.holes.length, 4); assert.strictEqual(s.scores[0].Ava, 4); assert.strictEqual(s.cur, 2);
    assert.strictEqual((await rowNames()).length, 3); assert.strictEqual(await page.textContent('.hbqs-hole b'), 'Hole 3');
  });
  await step('live map follows the current hole', async () => {
    await page.waitForFunction(() => { const w = document.querySelector('#hblmap .hmp'); return w && !w.hidden && w.offsetHeight > 150; }, null, { timeout: 10000 });
  });
  await step('reload restores the round where it was', async () => {
    await page.waitForTimeout(900); await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#hbl .hbqs', { timeout: 8000 });
    assert.strictEqual(await page.textContent('.hbqs-hole b'), 'Hole 3'); assert.strictEqual((await rowNames()).length, 3);
    await tap('.hbqs-dots [data-qs-go="0"]'); assert.strictEqual(await page.textContent(scoreBtn('Ava', '0')), '4');
  });
  await step('finish ends the round and the home screen returns to normal', async () => {
    await tap('[data-qs-fin]'); assert.strictEqual(await page.textContent('[data-qs-fin]'), 'Confirm finish'); await tap('[data-qs-fin]');
    await page.waitForFunction(() => !document.querySelector('#hbl .hbqs'), null, { timeout: 8000 });
    assert(ups.some((u) => u.p_status === 'finished')); const s = await state(); assert.strictEqual(s.players.length, 0);
    await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(800); assert.strictEqual(await page.locator('.hbqs').count(), 0);
  });
  await step('server copy: one round, numeric scores, placed holes carry coordinates', async () => {
    assert(ups.length > 0); assert.strictEqual(ups.filter((u) => !u.p_id).length, 1, 'more than one new round was created');
    for (const u of ups) { for (const k of Object.keys(u.p_scores || {})) for (const v of Object.values(u.p_scores[k])) assert(Number.isInteger(v) && v >= 1, 'stored score ' + JSON.stringify(v));
      for (const h of u.p_holes || []) if (h.tee) assert(typeof h.tee.lat === 'number' && typeof h.tee.id === 'string'); }
    const live = ups.filter((u) => u.p_status === 'live').pop(); assert.strictEqual(live.p_holes[0].tee.id, 'pad:parking-lot');
  });
  await step('no page errors', async () => { assert.deepStrictEqual(errs, []); });
  await ctx2.close();
}
await browser.close();
finish();

function finish() { console.log(fails.length ? 'quick round checks failed (' + fails.length + ')' : 'quick round checks passed'); process.exit(fails.length ? 1 : 0); }
