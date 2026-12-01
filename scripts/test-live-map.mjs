// Home map on hbnightflyers.com: the menu must open above it; expanded it must cover the screen, show the map, keep controls apart and close.
// Usage: node scripts/test-live-map.mjs [--css candidate.css]   (--css tests a style change before it is deployed)
import fs from 'fs';
import assert from 'assert';
import { createRequire } from 'module';
const pw = createRequire(import.meta.url)('playwright');
const i = process.argv.indexOf('--css'), css = i > 0 ? fs.readFileSync(process.argv[i + 1], 'utf8') : '';
const engine = process.env.MAP_ENGINE || 'chromium';
const browser = await pw[engine].launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
const bad = [];
for (const [w, h] of [[320, 568], [375, 667], [390, 753], [430, 932], [667, 375], [844, 390], [768, 1024], [1024, 768], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1200, serviceWorkers: 'block' });
  await ctx.route('**/*', async (r) => {
    try {
      // Before a publish the repo's shared map files stand in for the published ones; MAP_LIVE=1 tests what is published.
      const own = !process.env.MAP_LIVE && new URL(r.request().url()).pathname.match(/^\/(hm2\.js|holemap\.(js|css))$/);
      if (own) return await r.fulfill({ contentType: own[2] === 'css' ? 'text/css' : 'application/javascript', body: fs.readFileSync(new URL(`../mc_v3/site/holemap.${own[2] === 'css' ? 'css' : 'js'}`, import.meta.url)) });
      const q = r.request(), x = await fetch(q.url(), { method: q.method(), headers: q.headers(), body: q.postDataBuffer() || undefined });
      const headers = Object.fromEntries(x.headers); delete headers['content-encoding']; delete headers['content-length'];
      let body = Buffer.from(await x.arrayBuffer());
      if (css && new URL(q.url()).pathname === '/') body = Buffer.from(body.toString().replace('</body>', '<style>' + css + '</style></body>'));
      await r.fulfill({ status: x.status, headers, body });
    } catch { await r.abort().catch(() => {}); }
  });
  const page = await ctx.newPage();
  try {
    await page.goto('https://hbnightflyers.com/', { waitUntil: 'load' });
    await page.waitForSelector('.hmp-ex:not(.hmp-ed)', { timeout: 25000 });
    await page.waitForTimeout(2000);
    // Leaflet panes ignore hit tests but still paint over menus and popups, so the collapsed map must be its own stacking context.
    if (await page.evaluate(() => getComputedStyle(document.querySelector('.hmp:not(.full)')).isolation !== 'isolate')) bad.push(`${w}x${h}: collapsed map paints over menus`);
    for (let round = 0; round < 2; round++) {
      await page.click('.hmp-ex:not(.hmp-ed)'); await page.waitForTimeout(1200);
      if (round) { await page.click('.hmp.full .hmp-ch .hmp-c:not(.all)'); await page.waitForTimeout(900); }
      const m = await page.evaluate(() => {
        const box = (e) => e.getBoundingClientRect(), p = document.querySelector('.hmp.full'), map = box(p.querySelector('.hmp-map'));
        const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const btns = [...p.querySelectorAll('.hmp-ex')].filter((e) => e.offsetWidth), chips = [...p.querySelectorAll('.hmp-ch .hmp-c')].filter((e) => e.offsetWidth);
        return { W: innerWidth, H: innerHeight, p: box(p).toJSON(), mw: map.width, mh: map.height, tiles: p.querySelectorAll('.leaflet-tile-loaded').length,
          overlap: btns.some((b) => chips.some((c) => over(box(b), box(c)))),
          hidden: chips.some((c) => { const r = box(c); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }),
          top: !!document.elementFromPoint(innerWidth / 2, innerHeight - 3)?.closest('.hmp.full') };
      });
      const why = [];
      if (m.p.width < m.W - 1 || m.p.height < m.H - 1 || !m.top) why.push('does not cover screen');
      if (m.mh < m.H * 0.4 || m.mw < m.W * 0.4) why.push(`map ${m.mw | 0}x${m.mh | 0}`);
      if (!m.tiles) why.push('no map tiles');
      if (m.overlap) why.push('button over hole chips');
      if (m.hidden) why.push('hole chip off screen');
      if (why.length) bad.push(`${w}x${h} round ${round + 1}: ${why.join(', ')}`);
      if (!round) await page.screenshot({ path: `${process.env.MAP_SHOTS || '/tmp'}/livemap_${w}x${h}.png` });
      await page.click('.hmp.full .hmp-ex:not(.hmp-ed)'); await page.waitForTimeout(700);
      if (await page.$('.hmp.full')) bad.push(`${w}x${h}: close failed`);
    }
  } catch (e) { bad.push(`${w}x${h}: ${e.message.split('\n')[0]}`); }
  await ctx.close();
}
await browser.close();
assert.equal(bad.length, 0, '\n' + bad.join('\n'));
console.log('live expanded map OK');
