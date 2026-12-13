/* Browser-side checks. Every exported function is serialised into the page by Playwright:
   no imports, no closures over module scope. Escape hatch for deliberate exceptions: data-lg-ignore on an element
   (applies to its subtree) or data-lg-joined on a container whose controls are intentionally flush with each other. */

export function collect(cfg) {
  const vw = innerWidth, vh = innerHeight;
  const F = [];
  const caps = {};
  const MAXPER = 25;
  const INTERACTIVE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=link],[role=switch],[onclick],[tabindex]:not([tabindex="-1"])';
  const R = (r) => ({ x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 });
  const sel = (el) => {
    if (!el || !el.tagName) return '?';
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const c = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3);
    if (c.length) s += '.' + c.join('.');
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    if (t) s += ' "' + t + '"';
    return s;
  };
  const add = (check, el, msg, rects, sev) => {
    caps[check] = (caps[check] || 0) + 1;
    if (caps[check] > MAXPER) return;
    F.push({ check, sev: sev || 'fail', el: sel(el), msg, rects: (rects || []).map(R) });
  };
  { // installed-app shell: the root paints its own background (no default-dark vignette under the status bar or below the content), viewport-fit=cover whenever the status bar is translucent, a fixed shell reaches the bottom edge
    const cs = getComputedStyle(document.documentElement), bs = getComputedStyle(document.body);
    const clear = (c) => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
    if (clear(cs.backgroundColor) && !clear(bs.backgroundColor)) add('root-bg', document.documentElement, 'html has no background while body paints one: iOS shows the default color in the status-bar and bottom bands', []);
    const vm = document.querySelector('meta[name=viewport]'), tr = document.querySelector('meta[name=apple-mobile-web-app-status-bar-style][content=black-translucent]');
    if (tr && !(vm && /viewport-fit=cover/.test(vm.content))) add('viewport-fit', document.documentElement, 'black-translucent status bar without viewport-fit=cover: env(safe-area-inset-*) is 0 and the header sits under the status bar', []);
    if (bs.position === 'fixed') { const b = document.body.getBoundingClientRect(); if (Math.abs(b.bottom - vh) > 1.5 || Math.abs(b.top) > 1.5) add('shell-fill', document.body, 'fixed app shell does not span the viewport (top ' + Math.round(b.top) + ', bottom ' + Math.round(b.bottom) + ' of ' + vh + ')', []); }
  }
  const scope = cfg && cfg.scope ? document.querySelector(cfg.scope) : null; // open modal/sheet: only its content is checked
  const inScope = (e) => !scope || scope === e || scope.contains(e);
  const isSkip = (el) => { const a = el.closest('a'); return !!a && (a.matches('.skip-link,.skip,[class*=skip-]') || /^skip to/i.test((a.textContent || '').trim())); }; // off-screen skip links are deliberate
  const srOnly = (el) => { if (el.closest('.sr-only,.visually-hidden,.screen-reader-text')) return true; for (let a = el, i = 0; a && i < 4; a = a.parentElement, i++) { const r = a.getBoundingClientRect(); if (r.width <= 2 && r.height <= 2 && getComputedStyle(a).overflow !== 'visible') return true; } return false; };
  const ignored = (el) => srOnly(el) || !!el.closest('[data-lg-ignore]') || !inScope(el) || isSkip(el);
  const vis = (el) => {
    try { if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; } catch (e) {}
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const inter = (a, b) => {
    const l = Math.max(a.left, b.left), t = Math.max(a.top, b.top), r = Math.min(a.right, b.right), bt = Math.min(a.bottom, b.bottom);
    return { w: r - l, h: bt - t, left: l, top: t, right: r, bottom: bt };
  };
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HEAD|META|LINK|TITLE|OPTION|OPTGROUP|TEXTAREA|SELECT|svg|SVG|CANVAS|IFRAME)$/;
  const isScroller = (cs, axis) => { const o = axis === 'x' ? cs.overflowX : cs.overflowY; return o === 'auto' || o === 'scroll'; };
  const clipsAxis = (cs, axis) => { const o = axis === 'x' ? cs.overflowX : cs.overflowY; return o !== 'visible'; };
  const boxParent = (el) => { let p = el.parentElement; while (p && getComputedStyle(p).display === 'contents') p = p.parentElement; return p; };
  // clip rectangle imposed by ancestors (overflow != visible), including scrollers
  const clipOf = (el, self) => {
    let c = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 };
    let p = self && getComputedStyle(el).display !== 'inline' ? el : boxParent(el);
    while (p && p !== document.documentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        const r = p.getBoundingClientRect();
        const l = r.left + p.clientLeft, t = r.top + p.clientTop;
        const box = { left: l, top: t, right: l + p.clientWidth, bottom: t + p.clientHeight };
        if (cs.overflowX !== 'visible') { c.left = Math.max(c.left, box.left); c.right = Math.min(c.right, box.right); }
        if (cs.overflowY !== 'visible') { c.top = Math.max(c.top, box.top); c.bottom = Math.min(c.bottom, box.bottom); }
      }
      p = boxParent(p);
    }
    return c;
  };
  const hasScrollAncestor = (el, axis) => {
    let p = boxParent(el);
    while (p && p !== document.documentElement && p !== document.body) { if (isScroller(getComputedStyle(p), axis)) return true; p = boxParent(p); }
    return false;
  };
  const hasScrollAncestorUntil = (el, stop, axis) => { let p = boxParent(el); while (p && p !== stop) { if (isScroller(getComputedStyle(p), axis)) return true; p = boxParent(p); } return false; };

  // ---------- gather
  const all = [...document.body.querySelectorAll('*')].filter((e) => !SKIP.test(e.tagName) && !ignored(e) && vis(e));
  const ints = [...document.body.querySelectorAll(INTERACTIVE)].filter((e) => !ignored(e) && vis(e)).filter((e) => {
    const r = e.getBoundingClientRect();
    if (e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type) && (r.width <= 2 || r.height <= 2)) return false;
    return r.width > 1 && r.height > 1;
  });
  const intRect = (e) => { const r = e.getBoundingClientRect(), c = clipOf(e); return { left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom), full: r }; };

  // text boxes
  const texts = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = tw.nextNode())) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || SKIP.test(el.tagName) || ignored(el) || !vis(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    const rs = [...rg.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    if (!rs.length) continue;
    const c = clipOf(el, true);
    for (const r of rs) {
      const v = inter(r, c);
      texts.push({ node: n, el, rect: r, clip: c, visible: v.w > 0 && v.h > 0 ? { left: v.left, top: v.top, right: v.right, bottom: v.bottom } : null, text: n.nodeValue.trim().slice(0, 30) });
    }
  }

  // floating overlays (position:fixed launchers/FABs) sit above scrolling content by design; reach() verifies content can scroll clear of them
  const fixedUp = (e) => { for (let a = e; a && a !== document.documentElement; a = a.parentElement) { const cs2 = getComputedStyle(a), ps = cs2.position; if (ps === 'fixed' || ps === 'sticky' || (ps === 'absolute' && cs2.pointerEvents === 'none')) return a; } return null; };
  // a click-through absolute layer (game HUD, labels over a picture) still shares its container with the controls next to it,
  // so it resolves to the container's layer; only fixed or sticky layers truly float over the page (2026-12-05: HUD text under Pause was missed)
  const layer = (e) => { let f = fixedUp(e); while (f && getComputedStyle(f).position === 'absolute') f = fixedUp(f.parentElement); return f; };
  const floatsOver = (a, b) => layer(a) !== layer(b);
  // ---------- 1. text overlapping interactive / other text
  const seen = new Set();
  for (const t of texts) {
    if (!t.visible) continue;
    for (const I of ints) {
      if (I.contains(t.el)) continue;
      if (floatsOver(I, t.el)) continue;
      const ir = intRect(I);
      const x = inter(t.visible, ir);
      if (x.w > 2 && x.h > 2) {
        const k = 'ti' + t.text + sel(I);
        if (seen.has(k)) continue; seen.add(k);
        add('text-overlap', t.el, 'text "' + t.text + '" overlaps control ' + sel(I), [t.rect, I.getBoundingClientRect()]);
      }
    }
  }
  for (let i = 0; i < texts.length; i++) {
    const a = texts[i]; if (!a.visible) continue;
    for (let j = i + 1; j < texts.length; j++) {
      const b = texts[j]; if (!b.visible || a.node === b.node) continue;
      const x = inter(a.visible, b.visible);
      if (x.w <= 2 || x.h <= 2) continue;
      const area = x.w * x.h, small = Math.min((a.visible.right - a.visible.left) * (a.visible.bottom - a.visible.top), (b.visible.right - b.visible.left) * (b.visible.bottom - b.visible.top));
      if (area < 0.3 * small) continue;
      const k = 'tt' + a.text + '|' + b.text;
      if (seen.has(k)) continue; seen.add(k);
      if (floatsOver(a.el, b.el)) continue;
      add('text-overlap', a.el, 'text "' + a.text + '" overlaps text "' + b.text + '" (' + sel(b.el) + ')', [a.rect, b.rect]);
    }
  }

  // ---------- 2. text clipped / overflowing its own container
  const doneBox = new Set();
  const blockOf = (el) => { let p = el; while (p && getComputedStyle(p).display.startsWith('inline') && p.tagName !== 'BUTTON' && p.tagName !== 'A') { p = p.parentElement; } return p || el; };
  for (const t of texts) {
    const B = blockOf(t.el);
    if (!B || B === document.body || B === document.documentElement) continue;
    const cs = getComputedStyle(B);
    const br = B.getBoundingClientRect();
    const box = { left: br.left + B.clientLeft, top: br.top + B.clientTop, right: br.left + B.clientLeft + B.clientWidth, bottom: br.top + B.clientTop + B.clientHeight };
    const r = t.rect;
    const ox = Math.max(box.left - r.left, r.right - box.right), oy = Math.max(box.top - r.top, r.bottom - box.bottom);
    const interactive = !!B.closest('button,a[href],[role=button],[role=tab]');
    if (ox > 1.5 && !isScroller(cs, 'x')) {
      const k = 'ox' + sel(B); if (doneBox.has(k)) continue; doneBox.add(k);
      if (cs.textOverflow === 'ellipsis' && clipsAxis(cs, 'x') && !interactive) add('text-truncated', B, 'text "' + t.text + '" truncated with ellipsis (' + Math.round(ox) + 'px)', [br], 'warn');
      else add('text-clipped', B, 'text "' + t.text + '" ' + (clipsAxis(cs, 'x') ? 'is clipped' : 'spills out') + ' horizontally by ' + Math.round(ox) + 'px', [r, br]);
    } else if (oy > 1.5 && !isScroller(cs, 'y')) {
      const k = 'oy' + sel(B); if (doneBox.has(k)) continue; doneBox.add(k);
      // visible (unclipped) vertical spill is just a tight line-height: harmless unless it is large; clipped text is a real defect
      const fs = parseFloat(cs.fontSize) || 16;
      if (!clipsAxis(cs, 'y') && oy <= 0.5 * fs) add('text-tight', B, 'text "' + t.text + '" overshoots its box vertically by ' + Math.round(oy) + 'px (tight line-height, not clipped)', [r, br], 'warn');
      else add('text-clipped', B, 'text "' + t.text + '" ' + (clipsAxis(cs, 'y') ? 'is clipped' : 'spills out') + ' vertically by ' + Math.round(oy) + 'px', [r, br]);
    }
  }
  // text wholly hidden by an overflow:hidden ancestor (cut-off content)
  for (const t of texts) {
    if (t.visible) continue;
    let p = boxParent(t.el), hidden = false;
    while (p && p !== document.documentElement) {
      const cs = getComputedStyle(p);
      if (isScroller(cs, 'x') || isScroller(cs, 'y')) break;
      if (cs.overflowX === 'hidden' || cs.overflowX === 'clip' || cs.overflowY === 'hidden' || cs.overflowY === 'clip') { hidden = true; break; }
      p = boxParent(p);
    }
    if (hidden) { const pr = p.getBoundingClientRect(), tr = t.rect; if (tr.left >= pr.left - 1 && tr.right <= pr.right + 1 && tr.top >= pr.top - 1 && tr.bottom <= pr.bottom + 1 && hasScrollAncestorUntil(p, document.documentElement, 'x')) hidden = false; }
    if (hidden && p && getComputedStyle(p).textOverflow === 'ellipsis') hidden = false;
    if (hidden) add('content-cut-off', t.el, 'text "' + t.text + '" is entirely cut off by ' + sel(p), [t.rect, p.getBoundingClientRect()]);
  }
  // controls whose own scroll size exceeds their box
  for (const I of ints) {
    if (I.tagName === 'INPUT' || I.tagName === 'TEXTAREA') continue;
    if (I.scrollWidth > I.clientWidth + 1.5 && getComputedStyle(I).overflowX !== 'visible') add('text-clipped', I, 'control content wider than control (' + I.scrollWidth + '>' + I.clientWidth + ')', [I.getBoundingClientRect()]);
  }

  // ---------- 3. element leaves its parent panel / frame
  const framed = (el) => {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed') return true;
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') return true;
    if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0) return true;
    const bg = cs.backgroundColor; if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) return true;
    if (cs.backgroundImage !== 'none') return true;
    return false;
  };
  const frameOf = (el) => { let p = boxParent(el); while (p && p !== document.body && p !== document.documentElement) { if (framed(p)) return p; p = boxParent(p); } return null; };
  const escSeen = new Set();
  for (const E of all) {
    const cs = getComputedStyle(E);
    if (cs.position === 'fixed') continue;
    if (cs.display === 'inline' && E.tagName !== 'IMG') continue;
    if (cs.display === 'contents') continue;
    const F2 = frameOf(E); if (!F2) continue;
    if (cs.position === 'absolute' && E.offsetParent && E.offsetParent !== F2 && !F2.contains(E.offsetParent)) continue;
    const fr = F2.getBoundingClientRect(), er = E.getBoundingClientRect(), fcs = getComputedStyle(F2);
    const sx = isScroller(fcs, 'x') || hasScrollAncestorUntil(E, F2, 'x'), sy = isScroller(fcs, 'y') || hasScrollAncestorUntil(E, F2, 'y');
    const dl = fr.left - er.left, dr = er.right - fr.right, dt = fr.top - er.top, db = er.bottom - fr.bottom;
    let msg = '';
    if (!sx && (dl > 1.5 || dr > 1.5)) msg += (dl > 1.5 ? ' left ' + Math.round(dl) : '') + (dr > 1.5 ? ' right ' + Math.round(dr) : '');
    if (!sy && (dt > 1.5 || db > 1.5)) msg += (dt > 1.5 ? ' top ' + Math.round(dt) : '') + (db > 1.5 ? ' bottom ' + Math.round(db) : '');
    if (msg) {
      const par = boxParent(E);
      if (par && escSeen.has(par)) continue;
      escSeen.add(E);
      add('escapes-panel', E, 'extends beyond ' + sel(F2) + ' by px:' + msg, [er, fr]);
    }
  }

  // ---------- 4. viewport / app frame / page scroll
  const se = document.scrollingElement;
  if (se.scrollWidth > vw + 1) {
    let worst = null, wr = 0;
    for (const E of all) { const r = E.getBoundingClientRect(); if (r.right > wr && !hasScrollAncestor(E, 'x') && getComputedStyle(E).position !== 'fixed') { wr = r.right; worst = E; } }
    add('horizontal-scroll', worst || document.body, 'page scrolls horizontally: scrollWidth ' + se.scrollWidth + ' > viewport ' + vw + (worst ? ' (widest: ' + sel(worst) + ' to ' + Math.round(wr) + ')' : ''), worst ? [worst.getBoundingClientRect()] : []);
  }
  const hcs = getComputedStyle(document.documentElement), bcs = getComputedStyle(document.body);
  const vOverflow = hcs.overflowY !== 'visible' ? hcs.overflowY : bcs.overflowY;
  const canScroll = se.scrollHeight > vh + 1 && vOverflow !== 'hidden' && vOverflow !== 'clip';
  const shell = !canScroll;
  for (const E of all) {
    const cs = getComputedStyle(E);
    if (cs.display === 'inline' && E.tagName !== 'IMG') continue;
    const inX = hasScrollAncestor(E, 'x'), inY = hasScrollAncestor(E, 'y');
    if (inX && inY) continue;
    const r = E.getBoundingClientRect();
    if (!inX && (r.right > vw + 1.5 || r.left < -1.5)) { add('outside-viewport', E, 'extends beyond viewport horizontally (' + Math.round(r.left) + '..' + Math.round(r.right) + ' of ' + vw + ')', [r]); continue; }
    if (!inY && shell && (r.bottom > vh + 1.5 || r.top < -1.5)) add('cut-off-bottom', E, 'app-shell content cut off: ' + Math.round(r.top) + '..' + Math.round(r.bottom) + ' of viewport height ' + vh + ' and the page cannot scroll', [r]);
  }

  // ---------- 5. tap targets
  for (const I of ints) {
    const r = I.getBoundingClientRect(), cs = getComputedStyle(I);
    if (I.tagName === 'INPUT' && /^(checkbox|radio)$/.test(I.type)) { const l = I.closest('label'); if (l) { const lr = l.getBoundingClientRect(); if (lr.width >= 40 && lr.height >= 40) continue; } }
    if (I.tagName === 'A' && cs.display === 'inline' && I.parentElement && (I.parentElement.textContent || '').trim().length > (I.textContent || '').trim().length + 3) continue;
    if (Math.min(r.width, r.height) < 40 - 0.5) add('tap-target', I, 'tap target ' + Math.round(r.width) + 'x' + Math.round(r.height) + 'px is smaller than 40px', [r]);
  }

  // ---------- 6. touching / overlapping controls
  for (let i = 0; i < ints.length; i++) {
    for (let j = i + 1; j < ints.length; j++) {
      const a = ints[i], b = ints[j];
      if (a.contains(b) || b.contains(a)) continue;
      if (floatsOver(a, b)) continue;
      if (a.closest('[role=tablist]') && a.closest('[role=tablist]') === b.closest('[role=tablist]')) continue; // segmented tab strip: flush by design
      if (a.closest('[data-lg-joined]') && a.closest('[data-lg-joined]') === b.closest('[data-lg-joined]')) continue;
      if (a.tagName === 'LABEL' || b.tagName === 'LABEL') continue;
      const ra = intRect(a), rb = intRect(b);
      if (ra.right <= ra.left || rb.right <= rb.left || ra.bottom <= ra.top || rb.bottom <= rb.top) continue;
      const gx = Math.max(ra.left - rb.right, rb.left - ra.right), gy = Math.max(ra.top - rb.bottom, rb.top - ra.bottom);
      if (gx < 4 && gy < 4) {
        const ov = gx < 0 && gy < 0;
        add(ov ? 'controls-overlap' : 'controls-touching', a, (ov ? 'overlaps ' : 'only ' + Math.max(0, Math.round(Math.max(gx, gy) * 10) / 10) + 'px from ') + sel(b), [a.getBoundingClientRect(), b.getBoundingClientRect()]);
      }
    }
  }

  // ---------- 7. font size
  const fsSeen = new Set();
  for (const t of texts) {
    const fs = parseFloat(getComputedStyle(t.el).fontSize);
    if (fs < 11 - 0.01) { const k = sel(t.el); if (fsSeen.has(k)) continue; fsSeen.add(k); add('small-text', t.el, 'font-size ' + fs.toFixed(1) + 'px is below 11px', [t.rect]); }
  }

  // ---------- 8. contrast (only where the background is a computable flat colour)
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgFor = (el) => {
    const layers = []; let p = el, opac = 1;
    while (p && p.nodeType === 1) {
      const cs = getComputedStyle(p);
      if (cs.backgroundImage !== 'none') return null;
      opac *= parseFloat(cs.opacity);
      const c = parse(cs.backgroundColor); if (!c) return null;
      if (c.a > 0) layers.push(c);
      if (c.a >= 1) break;
      p = p.parentElement;
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return { bg: base, opacity: opac };
  };
  const cSeen = new Set();
  for (const t of texts) {
    const el = t.el, cs = getComputedStyle(el);
    if (el.closest(':disabled,[aria-disabled=true]')) continue;
    const info = bgFor(el); if (!info) continue;
    const fg = parse(cs.color); if (!fg) continue;
    const tc = over({ ...fg, a: fg.a * info.opacity }, info.bg);
    const L1 = lum(tc), L2 = lum(info.bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const fs = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
    const need = (fs >= 24 || (fs >= 18.66 && bold)) ? 3 : 4.5;
    if (ratio < need) { const k = sel(el) + Math.round(ratio * 10); if (cSeen.has(k)) continue; cSeen.add(k); add('low-contrast', el, 'contrast ' + ratio.toFixed(2) + ':1 (needs ' + need + ') for "' + t.text + '"', [t.rect]); }
  }

  // ---------- 9. images
  for (const im of document.querySelectorAll('img')) {
    if (ignored(im)) continue;
    const src = im.currentSrc || im.getAttribute('src');
    if (!src && !im.closest('picture')) { add('broken-image', im, 'img without src', [im.getBoundingClientRect()]); continue; }
    if (im.complete && im.naturalWidth === 0) add('broken-image', im, 'image failed to load: ' + String(src).slice(0, 80), [im.getBoundingClientRect()]);
  }
  // ---------- 13. recurring-pattern checks found in the visual audit
  // (a) squeezed text: a block of words wrapped so narrow that lines hold 1-3 characters (a grid/flex column collapsed to min-content)
  for (const t of texts) {
    if (!t.visible || t.text.length < 10) continue;
    try {
      const rg = document.createRange(); rg.selectNodeContents(t.node);
      const lines = new Set([...rg.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top / 4)));
      const full = (t.node.nodeValue || '').trim().length;
      if (lines.size >= 6 && full / lines.size < 5) add('text-squeezed', t.el, 'text "' + t.text + '" wraps to ' + lines.size + ' lines of ~' + Math.round(full / lines.size) + ' chars: its column collapsed (check overflow-wrap:anywhere / auto grid tracks)', [t.rect]);
    } catch (e) {}
  }
  // (b) a column that is much narrower than its container while a sibling column is empty (list pinned into a sidebar track)
  for (const g of document.querySelectorAll('main *')) {
    const cs = getComputedStyle(g); if (cs.display !== 'grid' || ignored(g)) continue;
    const cols = cs.gridTemplateColumns.split(' ').map(parseFloat).filter((x) => !isNaN(x)); if (cols.length < 2) continue;
    const kids = [...g.children].filter((k) => { const r = k.getBoundingClientRect(); return r.width > 1 && r.height > 1; }); if (kids.length < 1) continue;
    const gw = g.getBoundingClientRect().width; const kidMax = Math.max(...kids.map((k) => k.getBoundingClientRect().width));
    if (kids.length === 1 && gw > 500 && kidMax < gw * 0.4 && cols.some((w) => w > kidMax * 1.5)) add('empty-track', g, 'only child is ' + Math.round(kidMax) + 'px wide inside a ' + Math.round(gw) + 'px grid with a wider empty track', [g.getBoundingClientRect()], 'warn');
  }
  // (c) iOS 12 (iPad mini) cannot parse these; the page must not depend on them for layout
  if (!window.__lgCssLint) {
    window.__lgCssLint = 1; const bad = {};
    const re = /clamp\(|:is\(|:where\(|:has\(|aspect-ratio\s*:|\binset\s*:|(?:^|[;{\s])(?:min|max)\(/;
    const walk = (rules) => { for (const r of rules) { try { if (r.cssRules && !r.selectorText) walk(r.cssRules); const t = r.cssText || ''; const m = re.exec(t); if (m && r.selectorText) bad[m[0].replace(/[^a-z-]/g, '') || m[0]] = (bad[m[0]] || 0) + 1; } catch (e) {} } };
    for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (e) {} }
    const k = Object.keys(bad); if (k.length) add('ios12-css', document.body, 'CSS features unsupported on iOS 12 appear in ' + k.map((x) => x + ' x' + bad[x]).join(', ') + ' (give a plain fallback declaration first)', [], 'warn');
  }
  // ---------- 14. browser-with-chrome failures (added v73): page/dash scroll needed, button label wraps or breaks mid-word
  if (cfg && cfg.fit) {
    const se2 = document.scrollingElement || document.documentElement;
    if (se2.scrollHeight > vh + 1.5) add('scroll-needed', document.body, 'page needs vertical scrolling: content ' + se2.scrollHeight + 'px in a ' + vh + 'px viewport', []);
    for (const e of document.querySelectorAll('body *')) {
      if (ignored(e) || e.closest('[data-lg-scroll-ok]') || !vis(e)) continue;
      const cs = getComputedStyle(e);
      if (!isScroller(cs, 'y') || e.closest('.sheet')) continue;
      if (e.scrollHeight > e.clientHeight + 2) add('scroll-needed', e, 'panel needs scrolling to show all content (' + e.scrollHeight + 'px content, ' + e.clientHeight + 'px visible); the main view must fit without scrolling at this size', [e.getBoundingClientRect()]);
    }
  }
  for (const b of document.querySelectorAll('button,a.t,a.pill,.pill,.t,[role=button],[role=tab],summary,label.t')) {
    if (ignored(b) || !vis(b) || b.closest('[data-lg-wrap]') || b.matches('input')) continue;
    if ([...b.children].some((c) => !/^inline/.test(getComputedStyle(c).display) && c.tagName !== 'BR')) continue; // card-like button (several blocks of text): multi-line by design
    const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n, tops = new Set(), broke = null, total = 0;
    while ((n = tw.nextNode())) {
      const v = n.nodeValue; if (!v.trim()) continue;
      const re = /\S+/g; let m;
      while ((m = re.exec(v))) {
        const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const rs = [...rg.getClientRects()].filter((q) => q.width > 0.5);
        total++;
        const wt = new Set(rs.map((q) => Math.round(q.top / 3)));
        if (wt.size > 1 && !broke) broke = m[0];
        rs.forEach((q) => tops.add(Math.round((q.top + q.height / 2) / 6)));
      }
    }
    if (!total) continue;
    if (broke) add('label-broken', b, 'button text "' + broke + '" is broken in the middle of a word', [b.getBoundingClientRect()]);
    else if (tops.size > 1) add('label-wraps', b, 'button text "' + (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '" wraps to ' + tops.size + ' lines (labels must stay on one line)', [b.getBoundingClientRect()]);
  }
  // ---------- 15. icon not centred in its circular/square frame (close X, icon buttons): glyph centre vs frame centre, frame equal width/height
  for (const b of document.querySelectorAll('button,[role=button],a')) {
    if (ignored(b) || !vis(b)) continue;
    const txt = (b.textContent || '').trim(), glyphOnly = !b.querySelector('svg,img') && txt.length > 0 && txt.length <= 2 && !/[A-Za-z0-9]/.test(txt); // text glyph such as a close cross
    const g = glyphOnly ? b : b.querySelector('svg,img'); if (!g || (!glyphOnly && txt)) continue;
    const r = b.getBoundingClientRect(); if (r.width < 16 || r.height < 16) continue;
    const bs = getComputedStyle(b), round = parseFloat(bs.borderTopLeftRadius) >= Math.min(r.width, r.height) / 2 - 1;
    if (!round && Math.abs(r.width - r.height) > 2) continue;
    let gr = g.getBoundingClientRect();
    if (glyphOnly) { const rg = document.createRange(); rg.selectNodeContents(b); gr = rg.getBoundingClientRect(); }
    try { if (g.tagName.toLowerCase() === 'svg' && g.getBBox) { const bb = g.querySelector('path,circle,line,rect,polyline,polygon'); if (bb) gr = [...g.children].filter((c) => c.getBoundingClientRect).reduce((a, c) => { const q = c.getBoundingClientRect(); return { left: Math.min(a.left, q.left), top: Math.min(a.top, q.top), right: Math.max(a.right, q.right), bottom: Math.max(a.bottom, q.bottom) }; }, { left: 1e9, top: 1e9, right: -1e9, bottom: -1e9 }); } } catch (e) {}
    const gw = (gr.right !== undefined ? gr.right - gr.left : gr.width), gh = (gr.bottom !== undefined ? gr.bottom - gr.top : gr.height);
    const dx = (gr.left + gw / 2) - (r.left + r.width / 2), dy = (gr.top + gh / 2) - (r.top + r.height / 2);
    if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) add('icon-off-centre', b, 'icon is ' + dx.toFixed(1) + 'px / ' + dy.toFixed(1) + 'px off the centre of its frame', [r]);
    else if (round && Math.abs(r.width - r.height) > 1.5) add('icon-off-centre', b, 'round frame is not square: ' + r.width.toFixed(1) + ' x ' + r.height.toFixed(1), [r]);
  }
  return { findings: F, meta: { vw, vh, canScroll, shell, scrollW: se.scrollWidth, scrollH: se.scrollHeight, interactive: ints.length, textBoxes: texts.length } };
}

/* Reachability: every control can be scrolled to, is fully inside the viewport there, and is not covered by another element. */
export function reach(cfg) {
  const F = [];
  const scope = cfg && cfg.scope ? document.querySelector(cfg.scope) : null;
  const INTERACTIVE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=link],[onclick]';
  const vw = innerWidth, vh = innerHeight;
  const sel = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; const c = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2); if (c.length) s += '.' + c.join('.'); const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 20); return t ? s + ' "' + t + '"' : s; };
  const els = [...document.body.querySelectorAll(INTERACTIVE)].filter((e) => {
    if (e.closest('[data-lg-ignore]') || (scope && !scope.contains(e)) || (e.closest('a') && /^skip to/i.test((e.closest('a').textContent || '').trim()))) return false;
    try { if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; } catch (x) {}
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    if (cs.pointerEvents === 'none') return false;
    return r.width > 1 && r.height > 1 && !(e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type) && r.width <= 2);
  });
  const isFixed = (e) => { for (let a = e; a && a !== document.documentElement; a = a.parentElement) { const p = getComputedStyle(a).position; if (p === 'fixed') return true; } return false; };
  const coverOf = (e) => {
    const r = e.getBoundingClientRect();
    const ix = Math.min(12, r.width * 0.3), iy = Math.min(12, r.height * 0.3); // inset sample points so round/pill shapes are not judged by their empty corners
    const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + ix, r.top + iy], [r.right - ix, r.bottom - iy]];
    for (const [x, y] of pts) {
      if (x < 0 || y < 0 || x > vw || y > vh) continue;
      const t = document.elementFromPoint(x, y);
      if (!t || e.contains(t) || t.contains(e) || (e.closest('label') && e.closest('label').contains(t)) || (t.closest && t.closest('label') && t.closest('label').contains(e))) continue;
      return t;
    }
    return null;
  };
  for (const e of els) {
    const fixedEl = isFixed(e);
    let covered = null, r = null;
    // a person can scroll: try several scroll positions; only a control that is covered at ALL of them is reported
    for (const blk of ['nearest', 'center', 'start', 'end']) {
      try { e.scrollIntoView({ block: blk, inline: 'nearest', behavior: 'instant' }); } catch (x) {}
      r = e.getBoundingClientRect();
      covered = fixedEl ? null : coverOf(e);
      if (!covered) break;
    }
    const fitsH = r.height <= vh, fitsW = r.width <= vw;
    if ((fitsH && (r.bottom > vh + 1.5 || r.top < -1.5)) || (fitsW && (r.right > vw + 1.5 || r.left < -1.5))) { F.push({ check: 'unreachable', sev: 'fail', el: sel(e), msg: 'cannot be brought fully into view (' + Math.round(r.left) + ',' + Math.round(r.top) + ' to ' + Math.round(r.right) + ',' + Math.round(r.bottom) + ' in ' + vw + 'x' + vh + ')', rects: [] }); continue; }
    if (covered) F.push({ check: 'covered', sev: 'fail', el: sel(e), msg: 'control is covered by ' + sel(covered) + ' at its tap point', rects: [] });
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.querySelectorAll('*').forEach((e) => { if (e.scrollTop || e.scrollLeft) { e.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } });
  return F.slice(0, 25);
}

export function annotate(items) {
  const old = document.getElementById('__lg_overlay'); if (old) old.remove();
  const o = document.createElement('div'); o.id = '__lg_overlay';
  o.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none';
  const sx = scrollX, sy = scrollY;
  const colors = { fail: '#ff2d55', warn: '#ff9f0a' };
  items.forEach((it, i) => {
    (it.rects || []).forEach((r, k) => {
      const b = document.createElement('div');
      b.style.cssText = 'position:absolute;box-sizing:border-box;border:2px ' + (k ? 'dashed' : 'solid') + ' ' + colors[it.sev || 'fail'] + ';left:' + (r.x + sx) + 'px;top:' + (r.y + sy) + 'px;width:' + r.w + 'px;height:' + r.h + 'px';
      if (!k) { const l = document.createElement('span'); l.textContent = i + 1; l.style.cssText = 'position:absolute;left:-2px;top:-16px;background:' + colors[it.sev || 'fail'] + ';color:#fff;font:700 11px/14px Arial;padding:0 4px;border-radius:3px'; b.appendChild(l); }
      o.appendChild(b);
    });
  });
  document.documentElement.appendChild(o);
}
