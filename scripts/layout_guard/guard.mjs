#!/usr/bin/env node
/* Layout guard: loads every page of every site at every device size in populated and empty states, runs the structural
   layout checks in checks.js, and fails (exit 1) on any overlap, clipping, overflow, cut-off, tiny target, etc.
   Usage: node scripts/layout_guard/guard.mjs [--site mc,hbnf,...] [--page substr] [--viewport name,...] [--scenario name,...]
          [--full] [--parallel N] [--all-shots] [--no-large] [--no-shots] [--out dir] [--base-url url] [--list] */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { collect, reach, annotate } from './checks.js';
import { VIEWPORTS, QUICK, FULL, IOS } from './viewports.mjs';
import { startStatic } from './server.mjs';
import { SITES, REPO } from './sites.mjs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  try { ({ chromium } = require(path.join(process.env.NODE_PATH || '/usr/lib/node_modules', 'playwright'))); } catch (e2) {
    console.error('layout guard: Playwright is not installed. Run: npm i --no-save playwright && npx playwright install chromium'); process.exit(2);
  }
}
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf('--' + n); return i < 0 ? null : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const list = (n) => { const v = opt(n); return v && v !== true ? v.split(',') : null; };
const outDir = path.resolve(opt('out') || path.join(REPO, 'layout-guard-report'));
const wantSites = list('site') || Object.keys(SITES).filter((k) => !SITES[k].optional);
const wantPage = list('page'), wantScn = list('scenario'), baseUrl = opt('base-url');
const vpNames = list('viewport') || (opt('full') ? FULL : QUICK);
const shots = !opt('no-shots'); const large = !opt('no-large');
const LARGE_ON = new Set(['chrome-1440x789', 'chrome-1280x720', 'chrome-1366x657', 'chrome-1024x600', 'ipad-safari-l', 'ipad-safari-p', 'iphone-safari', 'ipad-mini-p', 'iphone-390', 'ipad-pro11-l', 'ipad-mini-l']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PNG1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

if (opt('list')) { for (const s of wantSites) for (const p of SITES[s].pages) console.log(s, p.path, (p.scenarios || ['default']).join(',')); process.exit(0); }
fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(path.join(outDir, 'shots'), { recursive: true });

const runs = []; let shotCount = 0; const MAXSHOTS = +(opt('max-shots') || 120);
const browser = await chromium.launch();
const t0 = Date.now();

const colorSchemeOf = (ctx) => ctx.__scheme || 'light';
async function runPage(site, base, page, vpName, vp, scn, scale, ctx) {
  const pg = await ctx.newPage();
  const net = [], cons = [], expect = new Set();
  const handler = site.handler ? site.handler(scn) : null;
  // Mocks must satisfy credentialed requests: a wildcard origin is refused by the browser there.
  const cors = (r) => { const o = r.headers().origin; return o ? { 'access-control-allow-origin': o, 'access-control-allow-credentials': 'true' } : { 'access-control-allow-origin': '*' }; };
  await pg.route('**/*', async (route) => {
    const req = route.request(), url = req.url();
    if (url.startsWith(base) || (site.base && new URL(url).origin === new URL(base).origin) || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('http://127.0.0.1')) return route.continue();
    let r = null;
    try { r = handler ? await handler(url, req) : null; } catch (e) { r = null; }
    if (r && r.passthrough) return route.continue();
    if (r) {
      if (r.expectFail) expect.add(url);
      if (r.abort) return route.abort(r.abort);
      if (r.json !== undefined) return route.fulfill({ status: r.status || 200, contentType: 'application/json', headers: cors(req), body: JSON.stringify(r.json) });
      return route.fulfill({ status: r.status || 200, contentType: r.type || 'text/plain', headers: cors(req), body: r.body || '' });
    }
    const t = req.resourceType();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...cors(req), 'access-control-allow-headers': 'content-type, authorization, apikey, prefer, x-client-info, range', 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS' } });
    if (t === 'image') return route.fulfill({ status: 200, contentType: 'image/png', body: PNG1 });
    if (t === 'stylesheet') return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (t === 'font' || t === 'media') return route.fulfill({ status: 200, contentType: 'application/octet-stream', body: '' });
    if (t === 'script') return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
    if (t === 'document') return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>x</title>' });
    return route.fulfill({ status: 200, contentType: 'application/json', headers: cors(req), body: '{}' });
  });
  pg.on('console', (m) => { if (m.type() === 'error') cons.push(m.text()); });
  pg.on('pageerror', (e) => cons.push('pageerror: ' + e.message));
  pg.on('requestfailed', (r) => { if (!expect.has(r.url()) && !(r.resourceType() === 'image' && /ERR_ABORTED/.test((r.failure() || {}).errorText || ''))) net.push('failed: ' + r.method() + ' ' + r.url().slice(0, 100) + ' ' + (r.failure() || {}).errorText); });
  pg.on('response', (r) => { if (r.status() >= 400 && !expect.has(r.url())) net.push(r.status() + ' ' + r.url().slice(0, 100)); });
  const url = base + page.path + (page.query || '');
  try { await pg.goto(url, { waitUntil: 'load', timeout: 15000 }); } catch (e) { net.push('navigation: ' + e.message.slice(0, 100)); }
  if (page.waitFor) await pg.waitForSelector(page.waitFor, { timeout: 4000 }).catch(() => {});
  const ready = page.ready || site.ready;
  if (ready && scn !== 'nocart' && scn !== 'nointernet') await pg.waitForFunction(ready, null, { timeout: 4000 }).catch(() => {});
  await pg.waitForLoadState('networkidle', { timeout: 1000 }).catch(() => {});
  await sleep(page.settle || 350);
  await pg.waitForFunction(() => !document.fonts || document.fonts.status === 'loaded', null, { timeout: 12000 }).catch(() => {});
  if (scale !== 1) {
    await pg.evaluate((s) => { const st = document.createElement('style'); const cur = parseFloat(getComputedStyle(document.documentElement).fontSize); st.textContent = 'html{font-size:' + (cur * s) + 'px!important}'; document.head.appendChild(st); window.dispatchEvent(new Event('resize')); }, scale);
    await sleep(400);
  }
  const steps = page.steps || [{ name: 'base' }];
  const results = [];
  const doStep = async (label, action, scope) => {
    try { if (action) await action(); } catch (e) { results.push({ label, error: 'step failed: ' + e.message.split('\n')[0].slice(0, 100) }); return; }
    await sleep(250);
    await pg.waitForLoadState('load', { timeout: 5000 }).catch(() => {}); // a step that navigates must be fully styled before it is measured
    await pg.waitForFunction(() => !document.fonts || document.fonts.status === 'loaded', null, { timeout: 3000 }).catch(() => {});
    const res = await pg.evaluate(collect, { scope, fit: !!(page.fit && vp.fit && !scope && scale === 1) && label.indexOf('base') === 0 });
    const rc = await pg.evaluate(reach, { scope });
    res.findings.push(...rc);
    results.push({ label, ...res });
    const fails = res.findings.filter((f) => f.sev === 'fail');
    if (shots && (fails.length || opt('all-shots')) && shotCount < MAXSHOTS) {
      shotCount++;
      const file = [site.id, page.name, vpName, scn, scale !== 1 ? 'large' : 'std', label].join('__').replace(/[^\w.-]/g, '_') + '.png';
      await pg.evaluate(annotate, res.findings.filter((f) => f.rects && f.rects.length));
      await pg.screenshot({ path: path.join(outDir, 'shots', file), fullPage: !!res.meta.canScroll }).catch(() => {});
      res.shot = 'shots/' + file;
      await pg.evaluate(() => { const o = document.getElementById('__lg_overlay'); if (o) o.remove(); });
    }
  };
  for (const s of steps) {
    if (s.only && !s.only.includes(scn)) continue;
    if (s.clickEach) {
      const n = await pg.locator(s.clickEach).count();
      for (let i = 0; i < n; i++) await doStep(s.name + i, async () => { await pg.locator(s.clickEach).nth(i).click({ timeout: 12000 }); });
    } else if (s.click) {
      if (s.optional && !(await pg.locator(s.click).first().isVisible().catch(() => false))) continue; // control only exists at some viewports
      if (await pg.locator(s.click).first().isDisabled().catch(() => false)) continue; // disabled controls (e.g. cart offline) cannot open sheets
      await doStep(s.name, async () => { await pg.locator(s.click).first().click({ timeout: 12000 }); }, s.scope);
      if (s.close) { await pg.locator(s.close).first().click({ timeout: 1500 }).catch(async () => { await pg.keyboard.press('Escape').catch(() => {}); }); await sleep(150); }
    } else if (s.actions) {
      await doStep(s.name, async () => { for (const a of s.actions) { if (a.select) await pg.locator(a.select).first().selectOption(a.value !== undefined ? a.value : { index: a.index }, { timeout: 12000 }); else if (a.fill) await pg.locator(a.fill).first().fill(a.value, { timeout: 12000 }); else if (a.click) await pg.locator(a.click).first().click({ timeout: 12000 }); else if (a.press) await pg.keyboard.press(a.press); else if (a.eval) await pg.evaluate(a.eval); else if (a.wait) await sleep(a.wait); } }, s.scope);
      if (s.close) { await pg.locator(s.close).first().click({ timeout: 1500 }).catch(async () => { await pg.keyboard.press('Escape').catch(() => {}); }); await sleep(150); }
    } else await doStep(s.name, null);
  }
  const extra = [];
  if (site.mustBeDark) { // the app is a night UI on a dark room display: it must be dark whatever the OS colour scheme says
    const lum = await pg.evaluate(() => { const px = (c) => { const m = c.match(/[\d.]+/g).map(Number); return m.length > 3 && m[3] === 0 ? null : (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; }; const b = px(getComputedStyle(document.body).backgroundColor), h = px(getComputedStyle(document.documentElement).backgroundColor), t = px(getComputedStyle(document.body).color); return { bg: b == null ? h : b, text: t, scheme: getComputedStyle(document.documentElement).colorScheme }; }).catch(() => null);
    if (lum && (lum.bg == null || lum.bg > 0.25 || lum.text < 0.4)) extra.push({ check: 'not-dark', sev: 'fail', el: 'body', msg: 'page is not dark (background luminance ' + (lum.bg == null ? 'transparent' : lum.bg.toFixed(2)) + ', text ' + (lum.text == null ? '?' : lum.text.toFixed(2)) + ') under OS colour scheme ' + colorSchemeOf(ctx), rects: [] });
  }
  const bad = scn === 'nocart' || scn === 'nointernet' ? (m) => !/Failed to load resource|ERR_|net::|Failed to fetch|NetworkError|Load failed/i.test(m) : () => true;
  const INFRA = site.ignoreConsole ? new RegExp('cloudflareinsights|cdn-cgi|static\\.cloudflare|' + site.ignoreConsole, 'i') : /cloudflareinsights|cdn-cgi|static\.cloudflare/i;
  for (const m of [...new Set(cons.filter(bad).filter((x) => !INFRA.test(x)))].slice(0, 6)) extra.push({ check: 'console-error', sev: 'fail', el: '', msg: m.slice(0, 160), rects: [] });
  for (const m of [...new Set(net.filter((x) => !INFRA.test(x)))].slice(0, 6)) extra.push({ check: 'network-failure', sev: 'fail', el: '', msg: m, rects: [] });
  await pg.close();
  return { site: site.id, page: page.name, path: page.path, viewport: vpName, scenario: scn, scale, results, extra };
}

const tasks = [];
for (const sid of wantSites) {
  const site = SITES[sid]; if (!site) { console.error('unknown site', sid); process.exit(2); }
  if (!site.base && !fs.existsSync(site.root)) { console.log('skip ' + sid + ' (missing ' + site.root + ')'); continue; }
  for (const vpName of vpNames) { if (!VIEWPORTS[vpName]) { console.error('unknown viewport', vpName); process.exit(2); } for (const scheme of (site.mustBeDark ? ['dark', 'light'] : ['dark'])) tasks.push({ site, vpName, scheme }); }
}
async function doTask({ site, vpName, scheme }) {
  const vp = VIEWPORTS[vpName], isIos = IOS.has(vpName);
  const stat = site.base ? { close() {}, port: 0 } : await startStatic({ root: site.root, mount: site.mount, rewrites: site.rewrites || {}, ios: () => isIos, fallback: (process.env.GUARD_OFFLINE || process.env.CI) ? '' : (site.fallback || '') });
  const base = baseUrl || site.base || ('http://127.0.0.1:' + stat.port + site.mount);
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: vp.touch, hasTouch: vp.touch, userAgent: vp.ua, colorScheme: scheme });
  if (isIos && !/safari|chrome/.test(vpName)) await ctx.addInitScript(() => { try { Object.defineProperty(navigator, 'standalone', { get: () => true }); } catch (e) {} }); // installed home-screen app; '*-safari' viewports are the normal browser with toolbars
  ctx.__scheme = scheme; const vpLabel = scheme === 'light' ? vpName + '~light' : vpName;
  for (const page of site.pages) {
    if ((process.env.GUARD_OFFLINE || process.env.CI) && page.needsLive) continue; // pages whose assets only exist on the live edge (set in CI where the edge blocks runners)
    if (wantPage && !wantPage.some((w) => (page.path + ' ' + page.name).includes(w))) continue;
    if (page.viewports && !page.viewports.includes(vpName)) continue;
    let scns0 = page.scenarios || ['default']; if (scheme === 'light') scns0 = scns0.includes('live') ? ['live'] : scns0.slice(0, 1);
    const scns = wantScn ? scns0.filter((x) => wantScn.includes(x)) : scns0;
    for (const scn of scns) {
      const scales = large && scheme !== 'light' && LARGE_ON.has(vpName) && !page.noLarge ? [1, 1.35] : [1];
      for (const scale of scales) {
        try { runs.push(await runPage(site, base, page, vpLabel, vp, scn, scale, ctx)); } catch (e) { runs.push({ site: site.id, page: page.name, path: page.path, viewport: vpName, scenario: scn, scale, results: [], extra: [{ check: 'guard-error', sev: 'fail', el: '', msg: e.message.slice(0, 200), rects: [] }] }); }
      }
    }
    process.stdout.write('.');
  }
  await ctx.close(); stat.close();
}
const PAR = Math.max(1, +(opt('parallel') || 6));
let ti = 0;
await Promise.all(Array.from({ length: Math.min(PAR, tasks.length) }, async () => { while (ti < tasks.length) await doTask(tasks[ti++]); }));
await browser.close();

// ---------- report
let nFail = 0, nWarn = 0; const issues = new Map();
for (const r of runs) {
  const all = [];
  for (const s of r.results) { if (s.error) all.push({ check: 'step', sev: 'fail', el: '', msg: s.error, step: s.label }); for (const f of s.findings || []) all.push({ ...f, step: s.label, shot: s.shot }); }
  for (const f of r.extra) all.push(f);
  r.all = all;
  for (const f of all) {
    if (f.sev === 'fail') nFail++; else nWarn++;
    const norm = f.msg.replace(/-?\d+(\.\d+)?/g, '#');
    const k = [r.site, r.page, f.check, f.el, norm].join('||');
    if (!issues.has(k)) issues.set(k, { site: r.site, page: r.page, check: f.check, sev: f.sev, el: f.el, msg: f.msg, where: new Set(), shot: f.shot });
    issues.get(k).where.add(r.viewport + (r.scale !== 1 ? '+large' : '') + '/' + r.scenario + (f.step && f.step !== 'base' ? '/' + f.step : ''));
    if (!issues.get(k).shot && f.shot) issues.get(k).shot = f.shot;
  }
}
const failing = runs.filter((r) => r.all.some((f) => f.sev === 'fail'));
const L = [];
L.push('# Layout guard report', '', `Runs: ${runs.length}  |  failing runs: ${failing.length}  |  failures: ${nFail}  |  warnings: ${nWarn}  |  ${Math.round((Date.now() - t0) / 1000)}s`, '', 'Viewports: ' + vpNames.join(', '), '');
const byCheck = {}; for (const i of issues.values()) { const k = i.check + ' (' + i.sev + ')'; byCheck[k] = (byCheck[k] || 0) + 1; }
L.push('## Unique issues by check', ...Object.entries(byCheck).sort().map(([k, v]) => `- ${k}: ${v}`), '');
const sorted = [...issues.values()].sort((a, b) => (a.sev === b.sev ? 0 : a.sev === 'fail' ? -1 : 1) || a.site.localeCompare(b.site) || a.page.localeCompare(b.page) || a.check.localeCompare(b.check));
L.push('## Issues', '');
for (const i of sorted) { const w = [...i.where]; L.push(`- [${i.sev.toUpperCase()}] ${i.site}/${i.page} ${i.check}: ${i.el ? '`' + i.el + '` ' : ''}${i.msg}`, `  - at: ${w.slice(0, 8).join(', ')}${w.length > 8 ? ' (+' + (w.length - 8) + ' more)' : ''}${i.shot ? '  | screenshot: ' + i.shot : ''}`); }
if (!sorted.length) L.push('No issues.');
fs.writeFileSync(path.join(outDir, 'report.md'), L.join('\n') + '\n');
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify({ runs: runs.length, failures: nFail, warnings: nWarn, issues: sorted.map((i) => ({ ...i, where: [...i.where] })) }, null, 1));
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
fs.writeFileSync(path.join(outDir, 'index.html'), '<!doctype html><meta charset=utf-8><title>Layout guard</title><body style="font:14px system-ui;max-width:1100px;margin:20px auto;padding:0 16px"><h1>Layout guard</h1><p>' + esc(L[2]) + '</p>' + sorted.map((i) => `<div style="border-left:4px solid ${i.sev === 'fail' ? '#d33' : '#e90'};padding:4px 10px;margin:8px 0"><b>${esc(i.site + '/' + i.page + ' ' + i.check)}</b> ${esc(i.el)}<br>${esc(i.msg)}<br><small>${esc([...i.where].slice(0, 8).join(', '))}</small>${i.shot ? `<br><a href="${i.shot}"><img src="${i.shot}" style="max-width:420px;border:1px solid #ccc"></a>` : ''}</div>`).join('') + '</body>');
console.log('\n' + L.slice(2, 3).join('\n'));
const fl = sorted.filter((i) => i.sev === 'fail'), top = fl.slice(0, 40);
for (const i of top) console.log(`FAIL ${i.site}/${i.page} ${i.check} ${i.el} :: ${i.msg} @ ${[...i.where].slice(0, 3).join(', ')}`);
if (fl.length > top.length) console.log('... ' + (fl.length - top.length) + ' more, see report.md');
console.log('report: ' + path.join(outDir, 'report.md'));
process.exit(nFail ? 1 : 0);
