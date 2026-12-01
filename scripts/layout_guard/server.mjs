import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain' };
// iOS simulation: Chromium cannot match @supports (-webkit-touch-callout:none), so for iPad/iPhone runs the guard rewrites it to an
// always-true query. The iOS-only rules (e.g. the 36px status-bar offset) then apply exactly as they do on a real iPad.
export function iosRewrite(s) { return s.replace(/@supports\s*\(\s*-webkit-touch-callout\s*:\s*none\s*\)/g, '@supports (display:block)'); }
export function startStatic({ root, mount = '/', rewrites = {}, ios = () => false, fallback = '' }) {
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
    for (const [from, to] of Object.entries(rewrites)) if (p.startsWith(from)) { p = to + p.slice(from.length); break; }
    if (p === '/json/palx') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"p":{},"m":0}'); } // cart-only WLED palette endpoint
    if (p === '/api/public-league') { try { const fx = JSON.parse(fs.readFileSync(new URL('./fixtures/league_state.json', import.meta.url), 'utf8')); res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify([fx[0].state_json || fx[0]])); } catch (e) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('[]'); } } // worker-rendered league feed (recorded public data)
    if (p === '/arcade/id') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"d":"dguardphone123456"}'); } // phone arcade device cookie (worker hbnf-arcade)
    if (p.startsWith('/cdn-cgi/')) { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(''); } // Cloudflare-injected, served by the edge in production
    if (!p.startsWith(mount)) { res.writeHead(404); return res.end('not under mount'); }
    let f = path.join(root, p.slice(mount.length));
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
    if (!fs.existsSync(f) && fallback) { // assets the live edge serves from outside the repo (e.g. cart js/css): read-only GET from the live origin
      try { const r = await fetch(fallback.replace(/\/$/, '') + u.pathname + u.search); const b = Buffer.from(await r.arrayBuffer()); res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'no-store' }); return res.end(b); } catch (e) { res.writeHead(502); return res.end('fallback failed'); }
    }
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(f).toLowerCase(); let body = fs.readFileSync(f);
    if (ext === '.html' && u.searchParams.get('guardkey')) body = Buffer.from(body.toString('utf8').replace(/__RSEC__/g, 'guardkey')); // simulate the secret the deploy injects
    if (/\.(html|css)$/.test(ext) && ios(req)) body = Buffer.from(iosRewrite(body.toString('utf8')));
    let ct = MIME[ext] || 'application/octet-stream'; if (ext === '.png' && /^\s*(<\?xml|<svg)/i.test(body.subarray(0, 64).toString('utf8'))) ct = 'image/svg+xml'; // snapshot QR is SVG content under a .png name
    res.writeHead(200, { 'content-type': ct, 'cache-control': 'no-store' }); res.end(body);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, port: srv.address().port, close: () => srv.close() })));
}
