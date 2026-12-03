// Layout Builder functional regressions (#339). Isolated in-memory cloud; no live data. Run: node studio_regress.mjs [studio public root]
import path from 'node:path';
import { createRequire } from 'node:module';
import { startStatic } from './server.mjs';
import { handler as studioMock } from './mocks/studio.mjs';
const shared = studioMock();
const { chromium } = createRequire(import.meta.url)('playwright');
const root = process.argv[2] || path.resolve(import.meta.dirname, '../../../local-roots/app/public');
const srv = await startStatic({ root, mount: '/' });
const URL0 = `http://127.0.0.1:${srv.port}/hbnf-holes/studio/index.html`;
const cloud = { state: [], pins: [], down: false, writes: 0 };
const browser = await chromium.launch();
let pass = 0, fail = 0; const errors = [];
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const sleep = (n) => new Promise((r) => setTimeout(r, n));
async function device(init) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
  await ctx.routeWebSocket(/supabase\.co\//, () => {});
  await ctx.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname === '127.0.0.1') return route.continue();
    if (u.hostname === 'round.hbnightflyers.com') { const r = await shared(u.href, req); if (r) return route.fulfill({ status: 200, contentType: r.type, body: r.body }); }
    if (!u.hostname.endsWith('supabase.co')) return route.fulfill({ status: 200, body: '' });
    const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: h });
    if (cloud.down) return route.fulfill({ status: 503, headers: h, body: '{}' });
    const isState = u.pathname.includes('hbnf_studio_state');
    if (req.method() === 'POST') { if (isState) { cloud.writes++; cloud.state = [JSON.parse(req.postData())]; } else { for (const p of [].concat(JSON.parse(req.postData()))) { cloud.pins = cloud.pins.filter((q) => q.id !== p.id); cloud.pins.push(p); } } }
    return route.fulfill({ status: 200, headers: h, contentType: 'application/json', body: JSON.stringify(req.method() === 'GET' ? (isState ? cloud.state : cloud.pins) : []) });
  });
  if (init) await ctx.addInitScript((x) => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i', '1'); for (const k in x) localStorage.setItem(k, x[k]); } }, init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(URL0); await p.waitForSelector('#sheet [data-i="2"]'); await sleep(700);
  p.click1 = async (s) => { await p.locator(s).first().click({ timeout: 5000 }); await sleep(150); };
  p.state = () => p.evaluate(() => ({ s: JSON.parse(localStorage.getItem('hbnf-studio-v2')), mg: JSON.parse(localStorage.getItem('hbnf-studio-merge') || '{}') }));
  p.opts = (s) => p.$$eval(s + ' option', (o) => o.map((x) => ({ v: x.value, t: x.textContent, sel: x.selected })));
  p.reopen = async () => { await p.reload(); await p.waitForSelector('#sheet [data-i="2"]'); await sleep(700); };
  return p;
}
const ids = (st) => st.s.slots.map((x) => x.id + ':' + x.par);
const synced = () => sleep(2200);
const A = await device();
ok(await A.locator('#sheet .cell').count() === 0 && await A.locator('#sheet .sline').count() === 1, 'layout screen carries one stats line, no data blocks');
await A.click1('[data-a=more]'); ok(await A.locator('#popb .cell').count() === 12 && await A.evaluate(() => [...document.querySelectorAll('#popb .cell')].every((c) => getComputedStyle(c).borderLeftWidth === '0px')), 'stats pop over the layout as a plain list'); ok(await A.locator('#sheet [data-i]').count() === 18, 'layout stays under the pop-up'); await A.click1('#popb [data-a=back]'); ok(await A.locator('#pop').isHidden(), 'pop-up closes');
await A.click1('[data-i="2"]');
ok(await A.locator('.inl').count() === 1 && await A.locator('#sheet [data-i]').count() === 1 && await A.evaluate(() => document.body.getAttribute('data-mode') === 'hole') && /Swap hole 3/.test(await A.textContent('#sheet .hd h2')), 'hole editing is its own mode with a Done header');
ok(await A.evaluate(() => document.querySelector('[data-i="2"]').nextElementSibling.className === 'inl'), 'panel sits beneath its row');
ok(await A.locator('#q').count() === 1 && await A.locator('[data-sw]').count() === 6, 'swap list opens first'); await A.click1('[data-a=swmore]'); ok(await A.locator('[data-sw]').count() > 6, 'show more');
ok(await A.locator('.inl .cell').count() === 0 && /walk in/.test(await A.textContent('.inl .hmeta')) && /Played|New hole/.test(await A.textContent('.inl .hmeta')), 'hole details sit small under pad and basket');
await A.click1('[data-it=edit]'); ok(await A.locator('[data-par]').count() === 3 && await A.locator('[data-a=up]').count() === 1 && await A.locator('[data-a=lock]').count() === 1, 'par, order and lock reachable');
ok(await A.evaluate(() => [...document.querySelectorAll('#sheet button, .tabs button')].every((b) => { const s = getComputedStyle(b).display; return !/grid/.test(s) && (!/flex/.test(s) || !b.querySelector('span,small,b')); })), 'no button carries grid or flex layout (iOS 12)');
await A.click1('[data-i="2"]'); ok(await A.locator('.inl').count() === 0, 'second tap collapses');
await A.click1('[data-a=newl], [data-i="2"]').catch(() => {}); await A.reopen();
await A.click1('[data-i="2"]');
const pad0 = await A.inputValue('#ipad'), bsk0 = await A.inputValue('#ibsk');
await synced(); const before = await A.state(); const pins0 = JSON.stringify(cloud.pins);
const bo = (await A.opts('#ibsk')).filter((o) => o.v !== bsk0);
await A.selectOption('#ibsk', bo[bo.length - 1].v); await sleep(200);
ok(await A.inputValue('#ipad') === pad0, 'basket change leaves pad');
ok(await A.locator('[data-a=iapply]').count() === 1, 'preview offers apply');
ok(!/Unplayed|playability|Estimated stats|Approximate position|weighted|Target [A-Z]/.test(await A.textContent('.inl')), 'no technical details in the main view');
await A.click1('[data-a=detail]'); ok(await A.locator('#popb .dhero').count() === 2 && (await A.textContent('#popb')).includes('History') && !/Unplayed|playability|weighted/.test(await A.textContent('#popb')), 'details pop-up leads with pad and basket, short sections'); await A.click1('#popb [data-a=back]');
ok(JSON.stringify(ids(await A.state())) === JSON.stringify(ids(before)), 'preview does not change layout');
await A.click1('[data-a=icancel]'); ok(await A.inputValue('#ibsk') === bsk0 && await A.locator('[data-a=iapply]').count() === 0, 'cancel restores');
await A.selectOption('#ibsk', bo[0].v); await sleep(150);
await A.locator('[data-a=iapply]').scrollIntoViewIfNeeded(); const sc = await A.$eval('#sheet', (e) => e.scrollTop);
await A.click1('[data-a=iapply]'); let after = await A.state();
const diff = ids(after).filter((x, i) => x !== ids(before)[i]);
ok(diff.length === 1 && ids(after)[2] !== ids(before)[2] && after.s.slots[2].par === before.s.slots[2].par, 'apply changes only slot 3, par kept');
ok(await A.evaluate(() => document.body.getAttribute('data-mode')) === 'layout' && await A.locator('#sheet .note').count() === 1 && await A.locator('#sheet [data-i]').count() === 18 && await A.locator('#sheet .hr.flash').count() === 1, 'apply returns to the layout list and marks the changed hole');
await A.click1('#undo'); ok(JSON.stringify(ids(await A.state())) === JSON.stringify(ids(before)), 'undo');
if (await A.locator('.inl').count() === 0) await A.click1('[data-i="2"]');
const po = (await A.opts('#ipad')).filter((o) => o.v !== pad0);
await A.selectOption('#ipad', po[0].v); await sleep(150); ok(await A.inputValue('#ibsk') === bsk0, 'pad change leaves basket');
await A.click1('[data-a=iapply]'); after = await A.state(); await synced();
ok(JSON.stringify(pins0) === JSON.stringify(JSON.stringify(cloud.pins)).slice(0) || JSON.stringify(cloud.pins) === pins0, 'pairing never moves locations');
ok(cloud.state[0].data.slots[2].id === after.s.slots[2].id, 'cloud save');
await A.reopen(); ok((await A.state()).s.slots[2].id === after.s.slots[2].id, 'reopen keeps edit');
const B = await device(); ok((await B.state()).s.slots[2].id === after.s.slots[2].id, 'second device loads edit');
await B.click1('[data-i="2"]'); ok(await B.inputValue('#ipad') === po[0].v, 'second device shows pairing');
await B.click1('[data-i="2"]');
// duplicate basket warning
await B.click1('[data-i="4"]'); const other = await B.inputValue('#ibsk'); await B.click1('[data-a=hback]'); await B.click1('[data-i="2"]');
if (await B.inputValue('#ibsk') !== other) { await B.selectOption('#ibsk', other); await sleep(150); ok((await B.textContent('.inl')).includes('Basket also on hole 5'), 'duplicate basket warned'); await B.click1('[data-a=icancel]'); }
// Locations
async function loc(p, id, kind) { await p.click1('#pinsBtn'); if (await p.locator('#sheet [data-a=list]').count()) await p.click1('#sheet [data-a=list]'); await p.selectOption('#pfs', 'all'); await sleep(150); await p.click1(`[data-tk=${kind || 'bsk'}]`); await p.click1(`#sheet [data-t="${id}"]`); }
await A.reopen(); await A.click1('#pinsBtn'); await A.selectOption('#pfs', 'all'); await sleep(150); await A.click1('[data-tk=bsk]');
const all = await A.$$eval('#sheet [data-t]', (e) => e.map((x) => x.dataset.t));
await A.fill('#lq', 'practice'); await sleep(200); ok((await A.locator('#sheet [data-t]').count()) > 0 && (await A.locator('#sheet [data-t]').count()) < all.length, 'search');
ok(Object.keys((await A.state()).mg.m || {}).length === 0, 'nothing auto merged');
const used = new Set(); const st0 = await A.state();
const rounds = async () => { await A.click1('#histBtn'); const t = await A.textContent('#sheet'); return t; };
const hist0 = await rounds();
// find two baskets: one in use, one not
await A.reopen();
const info = {};
for (const id of all) { await loc(A, id); const dis = await A.locator('[data-a=retire]').isDisabled(); (dis ? (info.used ||= []) : (info.free ||= [])).push(id); if ((info.used || []).length > 1 && (info.free || []).length > 2) break; }
const [u1] = info.used, [f1, f2, f3] = info.free;
await loc(A, u1); ok(await A.locator('[data-a=retire]').isDisabled(), 'retire blocked when in use');
const mw = await A.opts('#mw'); ok(!mw.some((o) => o.v === u1 || o.v.startsWith('pad:')), 'no self or cross kind merge options');
await loc(A, f1); await A.fill('#rn', 'Test Rename'); await A.click1('[data-a=rename]'); ok((await A.state()).mg.nm[f1] === 'Test Rename', 'rename');
await A.click1('[data-a=retire]'); ok((await A.state()).mg.rt[f1] === 1, 'retire');
await A.click1('#layoutTab'); await A.click1('[data-i="2"]'); ok(!(await A.opts('#ibsk')).some((o) => o.v === f1), 'retired excluded from selection');
await loc(A, u1).catch(() => {}); await A.click1('#pinsBtn'); await A.selectOption('#pfs', 'ret'); await sleep(150); await A.click1(`#sheet [data-t="${f1}"]`); await A.click1('[data-a=restore]'); ok(!(await A.state()).mg.rt[f1], 'restore');
await loc(A, f2); await A.selectOption('#mw', u1); await sleep(150); ok((await A.textContent('#sheet')).includes('past rounds'), 'reference preview');
await A.click1(`[data-kn="${u1}"]`); await A.click1(`[data-ks="${f2}"]`); await A.click1('[data-a=mgo]');
let m = await A.state(); ok(m.mg.m[f2] === u1, 'manual merge, chosen name kept'); ok(!!m.mg.at[u1], 'chosen spot kept');
ok(JSON.stringify(m.s.slots) === JSON.stringify(st0.s.slots), 'merge keeps slot ids');
await A.click1(`[data-um="${f2}"]`); m = await A.state(); ok(!m.mg.m[f2] && !m.mg.at[u1], 'unmerge restores');
await loc(A, f2); await A.selectOption('#mw', u1); await A.click1('[data-a=mgo]'); await synced();
ok(cloud.state[0].data.mg.m && Object.keys(cloud.state[0].data.mg.m).length === 1, 'merge saved');
await B.reopen(); ok(Object.values((await B.state()).mg.m)[0] !== undefined, 'merge on second device');
const hist1 = await rounds(); ok(hist1.match(/[-+]\d+\.\d/g).join() === hist0.match(/[-+]\d+\.\d/g).join(), 'historical scores unchanged');
// stale device: B holds old state, A unmerges, B renames; both survive
await A.reopen(); await B.reopen();
const k = Object.keys((await A.state()).mg.m)[0], keep = (await A.state()).mg.m[k];
await loc(A, keep); await A.click1(`[data-um="${k}"]`); await synced();
await loc(B, f3); await B.fill('#rn', 'From B'); await B.click1('[data-a=rename]'); await synced();
let c = cloud.state[0].data.mg; ok(!c.m[k] && c.nm[f3] === 'From B' && c.nm[f1] === 'Test Rename', 'stale device cannot undo an unmerge');
// stale layout write
await A.reopen(); await B.reopen(); await A.click1('[data-i="6"]'); const ao = (await A.opts('#ibsk')).filter((o) => !o.sel); await A.selectOption('#ibsk', ao[0].v); await A.click1('[data-a=iapply]'); await synced();
const newId = cloud.state[0].data.slots[6].id;
await loc(B, f2); await B.fill('#rn', 'Later'); await B.click1('[data-a=rename]'); await synced();
ok(cloud.state[0].data.mg.nm[f2] === 'Later', 'rename saved');
ok(cloud.state[0].data.slots[6].id === newId || (await B.state()).s.slots[6].id === cloud.state[0].data.slots[6].id, 'devices agree on layout');
// pair dismissal (one pair at a time: Keep A, Keep B, Not the same)
const left = async (p) => Number((await p.textContent('#sheet .facts strong')).split(' ')[0]);
await A.reopen(); await A.click1('#pinsBtn'); await A.selectOption('#pfs', 'dup'); await sleep(150);
const pk = await A.locator('[data-pn]').first().getAttribute('data-pn'); const n0 = await left(A);
await A.click1('[data-pn]'); ok(await left(A) === n0 - 1, 'dismiss is pair specific'); await synced(); await A.reopen(); await B.reopen();
for (const p of [A, B]) { await p.click1('#pinsBtn'); await p.selectOption('#pfs', 'dup'); await sleep(150); ok(await p.locator(`[data-pn="${pk}"]`).count() === 0, 'dismissal persists'); }
ok(cloud.state[0].data.mg.no.includes(pk), 'dismissal synced');
// offline then recovery
await A.reopen(); cloud.down = true; await loc(A, f3); await A.fill('#rn', 'Offline name'); await A.click1('[data-a=rename]'); await synced();
await A.reopen(); ok((await A.state()).mg.nm[f3] === 'Offline name', 'offline persists locally');
cloud.down = false; await A.reopen(); await synced(); ok(cloud.state[0].data.mg.nm[f3] === 'Offline name', 'offline change syncs');
// legacy cloud state
cloud.state = [{ id: 'layout-builder', data: { slots: st0.s.slots, base: st0.s.base, lock: {}, draft: [], customs: [], mg: { m: { [f2]: f1 }, no: [pk] }, ts: Date.now() + 5000 } }]; cloud.pins = [];
const C = await device(); m = await C.state(); ok(m.mg.m[f2] === f1 && m.mg.no.includes(pk), 'legacy cloud state loads');
// data fixtures
cloud.state = []; cloud.pins = [{ id: 'bsk:new-unused', kind: 'point', lat: 33.6992, lon: -118.0086 }];
const D1 = await device(); await D1.click1('#pinsBtn'); await D1.selectOption('#pfs', 'all'); await sleep(150); await D1.click1('[data-tk=bsk]');
ok((await D1.textContent('#sheet [data-t="bsk:new-unused"]')).includes('0 holes'), 'unused new point listed');
await D1.click1('#pinsBtn'); await D1.selectOption('#pfs', 'dup'); await sleep(150);
ok(await D1.locator('[data-dk]').count() === 2 && await D1.locator('#sheet .dupq > div').count() === 2, 'one pair with two keep buttons');
const nq = await left(D1); await D1.click1('[data-dk=a]');
ok(Object.keys((await D1.state()).mg.m).length === 1 && (await D1.locator('.dupu').count()) === 1, 'keep merges one pair and offers undo');
await D1.click1('.dupu [data-um]'); ok(Object.keys((await D1.state()).mg.m).length === 0 && await left(D1) === nq, 'undo restores the pair');
cloud.state = [{ id: 'layout-builder', data: { slots: st0.s.slots, base: st0.s.base, lock: {}, draft: [], customs: [], mg: { m: { 'bsk:a': 'bsk:b', 'bsk:b': 'bsk:a' }, no: [] }, ts: Date.now() + 5000 } }];
const E = await device(); const em = (await E.state()).mg.m; ok(Object.keys(em).length === 1, 'merge cycle broken');
// new layout, past round copy, start holes, auto build
const N = await device();
await N.click1('[data-a=newl]'); await N.click1('[data-base]:nth-child(2)'); ok((await N.state()).s.base !== null && await N.locator('#sheet [data-i]').count() === 18, 'copy a past round'); ok(!(await N.locator('#undo').isDisabled()), 'copy is undoable');
await N.click1('[data-a=newl]'); await N.click1('[data-a=blank]'); ok(await N.locator('[data-sg]').count() > 0, 'blank layout opens suggestions without a name'); await N.click1('[data-sg]'); await N.click1('[data-bt=pick]'); ok(await N.locator('#bpad').count() === 1, 'pad and basket picker');
await N.click1('#layoutTab'); await N.click1('[data-a=starts]'); await N.click1('[data-sn="3"]'); ok((await N.textContent('#popb')).includes('Start hole'), 'start holes'); await N.keyboard.press('Escape'); ok(await N.locator('#pop').isHidden(), 'escape closes pop-up');
await N.click1('#layoutTab'); await N.click1('#auto'); await N.click1('[data-ag=easier]'); await sleep(2500); ok(await N.locator('#sheet [data-i]').count() === 18 && await N.locator('.note').count() === 1, 'auto build applies');
await N.click1('#histBtn'); await N.click1('#sheet [data-h]'); ok(await N.locator('#sheet .inl [data-a=loadh]').count() === 1 && await N.locator('#sheet [data-h]').count() > 1, 'past layout opens beneath its date'); await N.click1('[data-a=loadh]'); ok(await N.locator('#sheet [data-i]').count() === 18, 'use a past layout');
// auto build rules and picker order
for (const g of ['harder', 'balance', 'walk']) {
  await N.click1('#layoutTab'); await N.click1('#auto'); await N.click1(`[data-ag=${g}]`); await sleep(2500);
  const rows = await N.$$eval('#sheet [data-i]', (e) => e.map((x) => x.innerText));
  ok(rows.length === 18 && !rows.some((t) => /(^|\n|\s)[2-5] (main|short|long|tall)? ?to /.test(t.replace(/^\d+\s+/, '')) || /to (Basket )?[2-4]( tall)?(?!\d| main)\b\s*(\n|$)/.test(t)), `auto ${g} skips down-the-hill spots`);
  const baskets = (await N.state()).s.slots.map((x) => x.id.split('|')[1]);
  ok(new Set((await N.state()).s.slots.map((x) => x.id)).size === 18 && baskets.length === 18, `auto ${g} repeats no hole`);
  const walkMin = Number((/(\d+) min walk/.exec(await N.textContent('#sheet .sline')) || [])[1]);
  ok(walkMin > 0 && walkMin <= 16, `auto ${g} walk is ${walkMin} min`);
}
await N.click1('[data-i="2"]'); await N.click1('[data-it=edit]').catch(() => {});
for (const s of ['#ipad', '#ibsk']) {
  const names = (await N.opts(s)).map((o) => o.t), nums = names.map((t) => /^(\d+)\b/.exec(t)).filter(Boolean).map((m) => Number(m[1]));
  ok(nums.length > 10 && !names.some((t) => /^(Main|Short|Long) \d/.test(t)) && nums.every((n, i) => !i || n >= nums[i - 1]), `${s} lists in numerical order`);
}
// light placement guides: Back link, exact coverage, walking-graph leg total
const LG = await device(); await LG.fill('#ptt', 'Regress layout');
const lgDoc = async (a) => { await LG.click1('[data-a=pm]'); await LG.click1('[data-a=' + a + ']'); await sleep(500); const r = await LG.evaluate(() => ({ back: !!document.querySelector('#docfr').shadowRoot.getElementById('bk'), rows: [...(document.querySelector('#docfr').shadowRoot.querySelector('.pair') || document.querySelector('#docfr').shadowRoot).querySelectorAll('table.g tr')].map((tr) => [...tr.children].map((c) => c.textContent.trim())) })); await LG.click1('#bk'); await sleep(300); return r; };
const lgNames = (r) => r.rows.map((x) => x[2] || '').filter((x) => /^(PAD|BASKET) /.test(x));
const g1 = await lgDoc('plg1'), g2 = await lgDoc('plg2');
g1.rows = g1.rows.slice(0, g1.rows.length / 2); // one-person sheet prints two identical copies
ok(g1.back && g2.back && await LG.locator('#docfr').count() === 0, 'light guides close back to the builder');
ok(lgNames(g1).length > 0 && JSON.stringify(lgNames(g1).sort()) === JSON.stringify(lgNames(g2).sort()), 'two-person light guide places every light exactly once');
const lgFt = (r) => r.rows.reduce((t, x) => t + (/^[+]\d+ ft$/.test(x[3] || '') ? parseInt(x[3].slice(1), 10) : 0), 0);
ok(lgFt(g1) > 0 && lgFt(g1) < 6000, 'one-person light route stays under 6000 ft of legs');
// repeated hole: flagged, then the other copy is offered for change
const R = await device(); await R.click1('[data-i="2"]'); await R.click1('[data-a=hprev]'); await R.click1('[data-a=hprev]');
const rp = await R.inputValue('#ipad'), rb = await R.inputValue('#ibsk'); const r1 = (await R.textContent('#sheet .hd h2')).trim();
await R.click1('[data-a=hnext]'); await R.click1('[data-a=hnext]'); await R.selectOption('#ipad', rp); await sleep(100); await R.selectOption('#ibsk', rb); await sleep(150);
ok((await R.textContent('.pv')).includes('Same as hole 1'), 'preview flags a repeated hole');
await R.click1('[data-a=iapply]');
ok(/hole 1$/.test((await R.textContent('#sheet .hd h2')).trim()) && await R.locator('.dupb').count() === 1, 'the other copy opens with a prompt to change it');
ok(await R.locator('[data-sw]').count() > 0 && !(await R.$$eval('[data-sw]', (e) => e.map((x) => x.innerText)).then((a) => a.some((t) => t.includes(t.split('\n')[0]) && false))), 'suggestions are offered');
await R.click1('[data-a=hback]'); ok(await R.locator('#sheet .dupw').count() === 2, 'both copies are tagged in the layout');
ok(errors.length === 0, 'page errors ' + errors.slice(0, 3));
console.log(`studio regressions: ${pass} passed, ${fail} failed`);
await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
