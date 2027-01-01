// Display-only smoothing of pose landmarks. Analysis keeps using the raw landmarks.
// lm: Float32Array n*33*4 (x,y,z,vis). Returns {x,y,q} Float32Array n*33; q: 1 seen, 0.5 bridged, 0 hidden.
const VIS = 0.5, MAXGAP = 12;
function oneEuro(a, fps, minc, beta, dcut) {
  const n = a.length, o = new Float64Array(n), al = (f) => { const tau = 1 / (2 * Math.PI * f), te = 1 / fps; return 1 / (1 + tau / te); };
  let xp = a[0], dx = 0; o[0] = a[0];
  for (let i = 1; i < n; i++) {
    const d = (a[i] - xp) * fps; dx = dx + al(dcut) * (d - dx);
    const f = minc + beta * Math.abs(dx); xp = xp + al(f) * (a[i] - xp); o[i] = xp;
  }
  return o;
}
function bidir(a, fps, minc, beta) {
  const f = oneEuro(a, fps, minc, beta, 1), r = oneEuro(Float64Array.from(a).reverse(), fps, minc, beta, 1).reverse(), o = new Float64Array(a.length);
  for (let i = 0; i < a.length; i++) o[i] = (f[i] + r[i]) / 2;
  return o;
}
const PAIRS = [[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]];
// the model sometimes swaps left and right for a frame or two: undo swaps that teleport a joint
export function fixSwaps(lm, n) {
  const o = Float32Array.from(lm), P = (i, k) => (i * 33 + k) * 4;
  for (let i = 1; i < n; i++) for (const [a, b] of PAIRS) {
    const pa = P(i - 1, a), pb = P(i - 1, b), ca = P(i, a), cb = P(i, b);
    if (!(o[pa + 3] >= 0.5 && o[pb + 3] >= 0.5 && o[ca + 3] >= 0.5 && o[cb + 3] >= 0.5)) continue;
    const keep = Math.hypot(o[ca] - o[pa], o[ca + 1] - o[pa + 1]) + Math.hypot(o[cb] - o[pb], o[cb + 1] - o[pb + 1]);
    const sw = Math.hypot(o[cb] - o[pa], o[cb + 1] - o[pa + 1]) + Math.hypot(o[ca] - o[pb], o[ca + 1] - o[pb + 1]);
    if (keep > 0.08 && sw < keep * 0.6) for (let m = 0; m < 4; m++) { const t = o[ca + m]; o[ca + m] = o[cb + m]; o[cb + m] = t; }
  }
  return o;
}
export function smoothLm(lm0, n, fps, opt = {}) {
  const lm = fixSwaps(lm0, n);
  const minc = opt.minc ?? 2.0, beta = opt.beta ?? 30.0, dead = opt.dead ?? 0.0025;
  const X = new Float32Array(n * 33), Y = new Float32Array(n * 33), Q = new Float32Array(n * 33);
  for (let k = 0; k < 33; k++) {
    const good = new Uint8Array(n), xs = new Float64Array(n), ys = new Float64Array(n);
    for (let i = 0; i < n; i++) { const o = (i * 33 + k) * 4; if (lm[o + 3] >= VIS && isFinite(lm[o])) { good[i] = 1; xs[i] = lm[o]; ys[i] = lm[o + 1]; } }
    // single-frame outlier removal among good points (median of 3)
    const med = (a, b, c) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
    const gx = Float64Array.from(xs), gy = Float64Array.from(ys);
    for (let i = 1; i < n - 1; i++) if (good[i - 1] && good[i] && good[i + 1]) { const mx = med(xs[i - 1], xs[i], xs[i + 1]), my = med(ys[i - 1], ys[i], ys[i + 1]); if (Math.hypot(xs[i] - mx, ys[i] - my) > 0.05) { gx[i] = mx; gy[i] = my; } }
    // bridge short gaps, hide long ones
    const q = new Float32Array(n); let i = 0;
    while (i < n) {
      if (good[i]) { q[i] = 1; i++; continue; }
      let j = i; while (j < n && !good[j]) j++;
      const L = j - i;
      if (i > 0 && j < n && L <= MAXGAP) for (let m = i; m < j; m++) { const s = (m - i + 1) / (L + 1); gx[m] = gx[i - 1] + (gx[j] - gx[i - 1]) * s; gy[m] = gy[i - 1] + (gy[j] - gy[i - 1]) * s; q[m] = 0.5; }
      i = j;
    }
    // smooth each contiguous visible run on its own so hidden spans never pull neighbours
    i = 0;
    while (i < n) {
      if (q[i] === 0) { i++; continue; }
      let j = i; while (j < n && q[j] > 0) j++;
      if (j - i >= 3) {
        const sx = bidir(gx.subarray(i, j), fps, minc, beta), sy = bidir(gy.subarray(i, j), fps, minc, beta);
        // deadband: hold position while true motion is below the noise floor
        let hx = sx[0], hy = sy[0];
        for (let m = 0; m < j - i; m++) { if (Math.hypot(sx[m] - hx, sy[m] - hy) > dead) { hx = sx[m]; hy = sy[m]; } else { sx[m] = hx; sy[m] = hy; } }
        for (let m = i; m < j; m++) { X[m * 33 + k] = sx[m - i]; Y[m * 33 + k] = sy[m - i]; Q[m * 33 + k] = q[m]; }
      } else for (let m = i; m < j; m++) { X[m * 33 + k] = gx[m]; Y[m * 33 + k] = gy[m]; Q[m * 33 + k] = q[m]; }
      i = j;
    }
  }
  return { x: X, y: Y, q: Q };
}
