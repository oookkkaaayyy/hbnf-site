import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain' };
// iOS simulation: Chromium cannot match @supports (-webkit-touch-callout:none), so for iPad/iPhone runs the guard rewrites it to an
// always-true query. The iOS-only rules (e.g. the 36px status-bar offset) then apply exactly as they do on a real iPad.
export function iosRewrite(s) { return s.replace(/@supports\s*\(\s*-webkit-touch-callout\s*:\s*none\s*\)/g, '@supports (display:block)'); }
export function startStatic({ root, mount = '/', rewrites = {}, ios = () => false }) {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
    for (const [from, to] of Object.entries(rewrites)) if (p.startsWith(from)) { p = to + p.slice(from.length); break; }
    if (p.startsWith('/cdn-cgi/')) { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(''); } // Cloudflare-injected, served by the edge in production
    if (!p.startsWith(mount)) { res.writeHead(404); return res.end('not under mount'); }
    let f = path.join(root, p.slice(mount.length));
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(f).toLowerCase(); let body = fs.readFileSync(f);
    if (/\.(html|css)$/.test(ext) && ios(req)) body = Buffer.from(iosRewrite(body.toString('utf8')));
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, port: srv.address().port, close: () => srv.close() })));
}
