// Phone analyzer core. Pure math, no DOM, no network, runs offline.
// Exact port of events_from() in ~/hbnf-tools/stages/s345.py (Mac rules factory).
// lm: flat array length n*33*4 (x,y,z,visibility per landmark, MediaPipe order). NaN = not detected.
const R = (x, d) => { const m = 10 ** d; return Math.round(x * m) / m; };
const nz = (v) => (Number.isNaN(v) ? 0 : v);
function sm(a, k = 2) {
  const n = a.length, o = new Float64Array(n), w = 2 * k + 1;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i - k; j <= i + k; j++) if (j >= 0 && j < n) s += a[j]; o[i] = s / w; }
  return o;
}
function nanMedian(arr) {
  const v = []; for (const x of arr) if (!Number.isNaN(x)) v.push(x);
  if (!v.length) return NaN; v.sort((p, q) => p - q);
  const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
function ang(ax, ay, bx, by, cx, cy) {
  const ux = ax - bx, uy = ay - by, vx = cx - bx, vy = cy - by;
  const n = Math.hypot(ux, uy) * Math.hypot(vx, vy);
  if (n === 0 || Number.isNaN(n)) return NaN;
  const c = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / n));
  return (Math.acos(c) * 180) / Math.PI;
}
function argExt(arr, lo, hi, wantMax) { // first extreme over non-NaN, -1 if none
  let bi = -1, bv = NaN;
  for (let i = lo; i < hi; i++) { const v = arr[i]; if (Number.isNaN(v)) continue; if (bi < 0 || (wantMax ? v > bv : v < bv)) { bi = i; bv = v; } }
  return bi;
}
const pyRound = (x) => { const f = Math.floor(x), d = x - f; if (d === 0.5) return f % 2 === 0 ? f : f + 1; return Math.round(x); };
// v6 measures: exact ports of Mac measure_v2b _core (raw, at release frame) and measure_v3 core3 (window medians). Definitions fixed; see Drive analysis/measurement_table_v4.md.
function v6measures(P, shx, shy, hpx, hpy, L, dr, K, bi, n, fps, wi, si, ei) {
  const m = {};
  const put = (k, v, dp) => { if (v === null || v === undefined || Number.isNaN(v)) return; const s = 10 ** dp; m[k] = Math.round(v * s) / s; };
  const nf0 = (t) => pyRound(t * fps), nf1 = (t) => Math.max(1, pyRound(t * fps));
  const w = P(wi), s_ = P(si), p0 = P(0), A27 = P(27), A28 = P(28), L23 = P(23), R24 = P(24), K25 = P(25), K26 = P(26);
  const nn = (...v) => v.some((q) => Number.isNaN(q));
  const med = (v) => { const s = v.slice().sort((p, q) => p - q), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  if (!nn(p0.x[K], p0.y[K], hpx[K], hpy[K], p0.x[bi], p0.y[bi], hpx[bi], hpy[bi]))
    put("head_drift", ((p0.x[K] - hpx[K]) * dr) / L - ((p0.x[bi] - hpx[bi]) * dr) / L, 2);
  if (!nn(hpx[K], hpy[K], hpx[bi], hpy[bi])) put("hip_travel", ((hpx[K] - hpx[bi]) * dr) / L, 2);
  { const r0 = Math.max(0, bi - nf0(1.0)); if (bi > r0 && !nn(hpx[bi], hpy[bi], hpx[r0], hpy[r0])) put("runup_speed", Math.hypot(hpx[bi] - hpx[r0], hpy[bi] - hpy[r0]) / ((bi - r0) / fps) / L, 2); }
  { const lo = Math.max(0, K - nf0(1.0)), d = [], ix = [];
    for (let j = lo; j <= K; j++) if (!nn(A27.x[j], A27.y[j], A28.x[j], A28.y[j])) { d.push((A27.x[j] - A28.x[j]) * dr); ix.push(j); }
    if (d.length > 3) { put("x_step_spread", Math.max(...d.map(Math.abs)) / L, 2); let bj = 0; d.forEach((q, i) => { if (Math.abs(q) > Math.abs(d[bj])) bj = i; }); m.t_xstep = Math.round((ix[bj] / fps) * 100) / 100; } }
  const Kf = Math.min(n - 1, K + nf0(0.3));
  if (Kf > K && !nn(w.x[Kf], w.y[Kf], s_.x[Kf], s_.y[Kf])) {
    put("ft_wrist_h", (s_.y[Kf] - w.y[Kf]) / L, 2);
    if (!nn(shx[Kf], shy[Kf])) put("ft_wrist_cross", ((w.x[Kf] - shx[Kf]) * dr) / L, 2);
  }
  const sm3 = (a, j) => { const lo = Math.max(0, j - 1), hi = Math.min(n, j + 2), xs = [], ys = [];
    for (let i = lo; i < hi; i++) if (!Number.isNaN(a.x[i]) && !Number.isNaN(a.y[i])) { xs.push(a.x[i]); ys.push(a.y[i]); }
    return xs.length ? [med(xs), med(ys)] : [NaN, NaN]; };
  const wmed = (fn, lo, hi) => { const vals = []; for (let j = Math.max(0, lo); j <= Math.min(n - 1, hi); j++) { const v = fn(j); if (v !== null && v !== undefined && !Number.isNaN(v)) vals.push(v); } return vals.length >= 2 ? med(vals) : null; };
  const a0 = K - nf1(0.3), a1 = K - nf1(0.1);
  put("ankle_sep_v3", wmed((j) => Math.abs(A27.x[j] - A28.x[j]) / L, a0, a1), 3);
  const lead = (j) => (((A27.x[j] - hpx[j]) * dr) / L >= ((A28.x[j] - hpx[j]) * dr) / L) ? [A27, L23, K25] : [A28, R24, K26];
  put("plant_fwd_v3", wmed((j) => { const l = lead(j); return ((l[0].x[j] - hpx[j]) * dr) / L; }, a0, a1), 3);
  put("plant_knee_deg_v3", wmed((j) => { const l = lead(j); return ang(l[1].x[j], l[1].y[j], l[2].x[j], l[2].y[j], l[0].x[j], l[0].y[j]); }, a0, a1), 3);
  const Kf3 = K + nf1(0.3);
  put("ft_ext_v3", wmed((j) => { const a = sm3(w, j), b = sm3(s_, j); return Math.hypot(a[0] - b[0], a[1] - b[1]) / L; }, Kf3 - nf1(0.05), Kf3 + nf1(0.05)), 3);
  // v7 measures (R12 stable on the full model; exact ports of measure_v3.core3, Drive code folder measure_v3.py). Release-window medians.
  { const el = P(ei), L11 = P(11), R12 = P(12), HP = { x: hpx, y: hpy }, SH = { x: shx, y: shy };
    const CC = { x: new Float64Array(n), y: new Float64Array(n) };
    for (let j = 0; j < n; j++) { CC.x[j] = (shx[j] + hpx[j]) / 2; CC.y[j] = (shy[j] + hpy[j]) / 2; }
    const smp = (a, j) => sm3(a, j), b0 = K - nf1(0.3), b1 = K - nf1(0.05);
    put("wrist_fwd_v3", wmed((j) => ((smp(w, j)[0] - smp(HP, j)[0]) * dr) / L, a0, a1), 3);
    put("elbow_win_deg_v3", wmed((j) => { const s2 = smp(s_, j), e2 = smp(el, j), w2 = smp(w, j); return ang(s2[0], s2[1], e2[0], e2[1], w2[0], w2[1]); }, b0, b1), 3);
    put("shoulder_tilt_deg_v3", wmed((j) => { const dx = R12.x[j] - L11.x[j], dy = R12.y[j] - L11.y[j]; if (Math.abs(dx) / L < 0.15) return null; return (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI; }, a0, a1), 3);
    const wS = (j) => Math.abs(L11.x[j] - R12.x[j]) / L, wH = (j) => Math.abs(L23.x[j] - R24.x[j]) / L;
    const rmax = (f, A, B) => { let r = NaN; for (let j = bi; j <= K; j++) { if (Number.isNaN(A.x[j]) || Number.isNaN(B.x[j])) continue; const v = f(j); if (Number.isNaN(r) || v > r) r = v; } return r; };
    const rs = rmax(wS, L11, R12), rh = rmax(wH, L23, R24);
    const op = (wd, ref) => (ref && !Number.isNaN(ref) && ref > 0.05 ? (Math.acos(Math.max(0, Math.min(1, wd / ref))) * 180) / Math.PI : null);
    const Kr = K - nf1(0.15), bE = bi + nf1(0.1);
    const so_r = wmed((j) => op(wS(j), rs), Kr - 3, Kr + 3), so_b = wmed((j) => op(wS(j), rs), bi, bE);
    const ho_r = wmed((j) => op(wH(j), rh), Kr - 3, Kr + 3), ho_b = wmed((j) => op(wH(j), rh), bi, bE);
    if (so_r !== null && so_b !== null) put("shoulder_open_deg_v3", so_r - so_b, 3);
    if (ho_r !== null && ho_b !== null) put("hip_open_deg_v3", ho_r - ho_b, 3);
    const k0 = K - nf1(0.4), k1 = K - nf1(0.1);
    if (k0 >= 0 && k1 > k0) { const A = smp(HP, k1), B = smp(HP, k0); put("hip_speed_v3", Math.hypot(A[0] - B[0], A[1] - B[1]) / ((k1 - k0) / fps) / L, 3); }
    let cm = NaN; for (let j = bi; j <= K; j++) { const a = smp(w, j), c = smp(CC, j), d = Math.hypot(a[0] - c[0], a[1] - c[1]) / L; if (!Number.isNaN(d) && (Number.isNaN(cm) || d < cm)) cm = d; }
    put("chest_dist_min_v3", cm, 3);
    // v8/R13 measures (Claude proposals): exact ports of measure_v4.py core4 (Drive code folder), tuned on 64 TechDisc clips with heavy pose.
    // Gate (Claude proposal): stable_pct >= 90 with n >= 20 at 120 fps with a 1 frame release shift. Release-window measures need slow motion video.
    { const smh = (a, j, h) => { const lo = Math.max(0, j - h), hi = Math.min(n, j + h + 1), xs = [], ys = [];
        for (let i = lo; i < hi; i++) if (!Number.isNaN(a.x[i]) && !Number.isNaN(a.y[i])) { xs.push(a.x[i]); ys.push(a.y[i]); }
        return xs.length ? [med(xs), med(ys)] : [NaN, NaN]; };
      const ix = P(wi === 16 ? 20 : 19, 0.3), thr = wi === 16 ? R12 : L11, off = wi === 16 ? L11 : R12;
      put("wrist_h_v4", wmed((j) => (smh(s_, j, 1)[1] - smh(w, j, 1)[1]) / L, a0, a1), 3);
      put("arm_elev_deg_v4", wmed((j) => { const s2 = smh(s_, j, 1), w2 = smh(w, j, 1); return (Math.atan2(s2[1] - w2[1], Math.abs(w2[0] - s2[0])) * 180) / Math.PI; }, a0, a1), 3);
      put("shoulder_tilt_thrw_deg_v4", wmed((j) => { const dx = Math.abs(thr.x[j] - off.x[j]); if (dx / L < 0.15) return null; return (Math.atan2(thr.y[j] - off.y[j], dx) * 180) / Math.PI; }, a0, a1), 3);
      put("arm_ext_v4", wmed((j) => { const a = smh(w, j, 2), b = smh(s_, j, 2); return Math.hypot(a[0] - b[0], a[1] - b[1]) / L; }, K - nf1(0.2), K), 3);
      put("wrist_win_deg_v4", wmed((j) => { const e2 = smh(el, j, 2), w2 = smh(w, j, 2), i2 = smh(ix, j, 2); return ang(e2[0], e2[1], w2[0], w2[1], i2[0], i2[1]); }, K - nf1(0.15), K), 3);
      const wid2 = (A, B, j) => Math.abs(smh(A, j, 2)[0] - smh(B, j, 2)[0]) / L;
      let rs2 = NaN, rh2 = NaN;
      for (let j = bi; j <= K; j++) { const a = wid2(L11, R12, j), b = wid2(L23, R24, j); if (!Number.isNaN(a) && (Number.isNaN(rs2) || a > rs2)) rs2 = a; if (!Number.isNaN(b) && (Number.isNaN(rh2) || b > rh2)) rh2 = b; }
      const op2 = (wd, ref) => (ref > 0.05 ? (Math.acos(Math.max(0, Math.min(1, wd / ref))) * 180) / Math.PI : NaN);
      const Kr2 = K - nf1(0.15), half = nf1(0.06);
      const sr = wmed((j) => op2(wid2(L11, R12, j), rs2), Kr2 - half, Kr2 + half), sb = wmed((j) => op2(wid2(L11, R12, j), rs2), bi, bi + nf1(0.1));
      if (sr !== null && sb !== null) put("shoulder_open_deg_v4", sr - sb, 3);
      { const ds = []; for (let j = Math.max(bi, K - nf1(0.4)); j <= K - nf1(0.02); j++) { const d = op2(wid2(L11, R12, j), rs2) - op2(wid2(L23, R24, j), rh2); if (Number.isFinite(d)) ds.push(d); }
        if (ds.length > 4) put("hip_shoulder_sep_deg_v4", ds.reduce((p, q) => p + q, 0) / ds.length, 3); }
      { const pts = []; for (let j = Math.max(0, K - nf1(0.5)); j <= K - nf1(0.1); j++) { const p = smh(w, j, 2); if (!Number.isNaN(p[0]) && !Number.isNaN(p[1])) pts.push(p); }
        if (pts.length >= 8) { const kk = Math.max(3, nf1(0.08)) | 1, h2 = kk >> 1, N = pts.length;
          const ps = pts.map((_, i) => { let sx = 0, sy = 0; for (let t = i - h2; t <= i + h2; t++) { const q = pts[Math.min(N - 1, Math.max(0, t))]; sx += q[0]; sy += q[1]; } return [sx / kk, sy / kk]; });
          const cx = ps[N - 1][0] - ps[0][0], cy = ps[N - 1][1] - ps[0][1], cl = Math.hypot(cx, cy);
          if (cl >= 0.1 * L) { let mx = 0; for (const p of ps) mx = Math.max(mx, Math.abs((cx * (p[1] - ps[0][1]) - cy * (p[0] - ps[0][0])) / cl)); put("round_dev_v4", mx / cl, 3); } } }
      // shot type (Claude proposal, thresholds unvalidated): low release = roller, else chest path decides backhand or forehand.
      const lowR = wmed((j) => { const w2 = smh(w, j, 1), h2 = smh({ x: hpx, y: hpy }, j, 1); return (w2[1] - h2[1]) / L; }, a0, a1);
      if (lowR !== null && lowR > 0.1) m.shot_type = "roller"; else if (!Number.isNaN(cm)) m.shot_type = cm < 0.45 ? "backhand" : "forehand";
    }
  }
  // v9 measures (R12 sweep 2026-12-31, stable on the full model, coach ranges from 870 coach events): torso-length arm extension at release, wrist peak speed and release timing relative to that peak. Exact ports of r12_coach.py candidates.
  { const sm1 = (a, h) => { const x = new Float64Array(n).fill(NaN), y = new Float64Array(n).fill(NaN);
      for (let i = 0; i < n; i++) { const xs = [], ys = []; for (let j = Math.max(0, i - h); j < Math.min(n, i + h + 1); j++) if (!Number.isNaN(a.x[j]) && !Number.isNaN(a.y[j])) { xs.push(a.x[j]); ys.push(a.y[j]); } if (xs.length) { x[i] = med(xs); y[i] = med(ys); } }
      return { x, y }; };
    const W1 = sm1(w, 1), S1 = sm1(s_, 1), W2 = sm1(w, 2);
    put("arm_ext_torso_v4", wmed((j) => Math.hypot(W1.x[j] - S1.x[j], W1.y[j] - S1.y[j]) / L, K - nf1(0.2), K), 3);
    { const sp = []; for (let j = 0; j + 1 < n; j++) sp.push((Math.hypot(W2.x[j + 1] - W2.x[j], W2.y[j + 1] - W2.y[j]) * fps) / L);
      const lo = Math.max(0, K - nf1(0.6)), hi = Math.min(sp.length, K + nf1(0.1)); let cnt = 0, bj = -1, bv = -Infinity;
      for (let j = lo; j < hi; j++) { if (Number.isNaN(sp[j])) continue; cnt++; if (sp[j] > bv) { bv = sp[j]; bj = j; } }
      if (cnt > 3) { put("release_after_peak_s_v4", (K - bj) / fps, 3); put("peak_wrist_speed_v4", bv, 3); } }
  }
  return m;
}

export function eventsFrom(lm, n, fps, dbg) {
  const out = [], dt = 1 / fps;
  if (n < Math.trunc(1.5 * fps)) return out;
  const X = (f, i) => lm[(f * 33 + i) * 4], Y = (f, i) => lm[(f * 33 + i) * 4 + 1], V = (f, i) => lm[(f * 33 + i) * 4 + 3];
  const P = (i, mn = 0.5) => {
    const x = new Float64Array(n), y = new Float64Array(n);
    for (let f = 0; f < n; f++) { let px = X(f, i), py = Y(f, i); if (V(f, i) < mn || Number.isNaN(px)) { px = NaN; py = NaN; } x[f] = px; y[f] = py; }
    return { x, y };
  };
  const p11 = P(11), p12 = P(12), p23 = P(23), p24 = P(24);
  const shx = new Float64Array(n), shy = new Float64Array(n), hpx = new Float64Array(n), hpy = new Float64Array(n), Lf = new Float64Array(n);
  for (let f = 0; f < n; f++) {
    shx[f] = (p11.x[f] + p12.x[f]) / 2; shy[f] = (p11.y[f] + p12.y[f]) / 2;
    hpx[f] = (p23.x[f] + p24.x[f]) / 2; hpy[f] = (p23.y[f] + p24.y[f]) / 2;
    Lf[f] = Math.hypot(shx[f] - hpx[f], shy[f] - hpy[f]);
  }
  if (Lf.every((v) => Number.isNaN(v))) return out;
  const L = nanMedian(Lf);
  if (L < 0.08) return out;
  const jump = new Array(n).fill(false);
  for (let f = 0; f < n - 1; f++) jump[f + 1] = nz(Math.hypot(hpx[f + 1] - hpx[f], hpy[f + 1] - hpy[f])) > 0.12;
  const br = [0]; for (let i = 0; i < n; i++) if (jump[i]) br.push(i); br.push(n);
  const p0 = P(0), p27 = P(27), p28 = P(28);
  for (let bb = 0; bb + 1 < br.length; bb++) {
    const a = br[bb], b = br[bb + 1];
    if (b - a < Math.trunc(1.5 * fps)) continue;
    for (const [side, wi, ei, si] of [["left", 15, 13, 11], ["right", 16, 14, 12]]) {
      const w = P(wi), pe_ = P(ei), ps_ = P(si);
      const sp = new Float64Array(b - a);
      for (let k = 1; k < b - a; k++) sp[k] = nz(Math.hypot(w.x[a + k] - w.x[a + k - 1], w.y[a + k] - w.y[a + k - 1]) / dt / L);
      const s = sm(sp), Wd = Math.trunc(1.0 * fps);
      let k = 0;
      while (k < s.length) {
        const lo_ = Math.max(0, k - Wd), hi_ = Math.min(s.length, k + Wd + 1);
        let mx = -Infinity; for (let j = lo_; j < hi_; j++) if (s[j] > mx) mx = s[j];
        if (s[k] >= 8 && s[k] <= 40 && s[k] === mx) {
          const K = a + k;
          const e = { spd: R(s[k], 1), t: R(K * dt, 2), side };
          const ok = V(K, 27) >= 0.5 && V(K, 28) >= 0.5;
          const ia = a + Math.max(0, k - Math.trunc(0.25 * fps));
          const wax = w.x[ia], way = w.y[ia], wbx = w.x[K], wby = w.y[K];
          if (!ok || Number.isNaN(wax) || Number.isNaN(way) || Number.isNaN(wbx) || Number.isNaN(wby) || Math.abs(wbx - wax) < 0.01 * L) { k += Wd; continue; }
          const dr = wbx > wax ? 1 : -1;
          const lo = Math.max(a, K - Math.trunc(1.5 * fps)), hi = Math.max(lo + 1, K - Math.trunc(0.1 * fps));
          const pr = new Float64Array(hi - lo);
          for (let f = lo; f < hi; f++) pr[f - lo] = (w.x[f] - hpx[f]) * dr;
          const bj = argExt(pr, 0, pr.length, false);
          if (bj < 0) { k += Wd; continue; }
          const bi = bj + lo; e.reach_amp = R(-pr[bj] / L, 2); e.t_reach = R(bi * dt, 2);
          const swd = Math.abs(p11.x[K] - p12.x[K]) / L; e.view_ratio = Number.isNaN(swd) ? null : R(swd, 2);
          const dd = new Float64Array(K + 1 - bi);
          for (let f = bi; f <= K; f++) dd[f - bi] = Math.hypot(w.x[f] - hpx[f], w.y[f] - hpy[f]);
          const dj = argExt(dd, 0, dd.length, false);
          const pi = dj < 0 ? bi : bi + dj;
          const pe = ang(ps_.x[pi], ps_.y[pi], pe_.x[pi], pe_.y[pi], w.x[pi], w.y[pi]);
          if (!Number.isNaN(pe)) e.elbow_pocket_deg = R(pe, 1);
          if (![shx[K], shy[K], hpx[K], hpy[K]].some(Number.isNaN))
            e.trunk_lean_deg = R((Math.atan2((shx[K] - hpx[K]) * dr, hpy[K] - shy[K]) * 180) / Math.PI, 1);
          if (!Number.isNaN(p0.x[K]) && !Number.isNaN(p0.y[K])) e.head_off = R(((p0.x[K] - hpx[K]) * dr) / L, 2);
          Object.assign(e, v6measures(P, shx, shy, hpx, hpy, L, dr, K, bi, n, fps, wi, si, ei));
          if (dbg) dbg.push({ K, bi, dr, side });
          const fw = [];
          for (const [ai, hi_i] of [[27, 29], [28, 30]]) {
            const ax = X(K, ai), ay = Y(K, ai);
            if (!Number.isNaN(ax) && !Number.isNaN(ay) && !Number.isNaN(hpx[K]) && !Number.isNaN(hpy[K])) fw.push([ai, hi_i, (ax - hpx[K]) * dr]);
          }
          if (fw.length === 2) {
            const [ai, hi_i] = fw[1][2] > fw[0][2] ? fw[1] : fw[0];
            const hly = new Float64Array(b - a), hlx = new Float64Array(b - a);
            for (let f = a; f < b; f++) { let x = X(f, hi_i), y = Y(f, hi_i); if (V(f, hi_i) < 0.3) { x = NaN; y = NaN; } hlx[f - a] = x; hly[f - a] = y; }
            const hs0 = new Float64Array(b - a);
            for (let j = 1; j < b - a; j++) hs0[j] = nz(Math.hypot(hlx[j] - hlx[j - 1], hly[j] - hly[j - 1]) / dt / L);
            const hs = sm(hs0);
            const lo2 = Math.max(0, k - Math.trunc(1.5 * fps));
            const pk = argExt(hs, lo2, k + 1, true);
            if (hs[pk] >= 2.0) {
              let ymax = NaN; for (let j = lo2; j <= k; j++) if (!Number.isNaN(hly[j]) && (Number.isNaN(ymax) || hly[j] > ymax)) ymax = hly[j];
              const thr = Math.max(1.0, 0.25 * hs[pk]);
              for (let j = pk; j <= k; j++) {
                if (hs[j] < thr && !Number.isNaN(hly[j]) && hly[j] >= ymax - 0.15 * L) {
                  e.lag_s = R((a + j - bi) * dt, 2); e.plant_before_release_s = R((k - j) * dt, 2);
                  const o = ai === 27 ? 28 : 27;
                  const sx = Math.abs(X(a + j, ai) - X(a + j, o)) / L;
                  if (!Number.isNaN(sx)) e.stride_L = R(sx, 2);
                  break;
                }
              }
            }
          }
          out.push(e); k += Wd;
        } else k += 1;
      }
    }
  }
  return out;
}
// Thin placeholder comparison (v1 rules: coach p10 to p90). Replaced by fault-vs-good rules from the factory.
export function checkRules(events, rules) {
  const res = [];
  for (const e of events) {
    if (e.reach_amp < 0.6) continue;
    const flags = [];
    if (e.view_ratio != null && e.view_ratio >= 0.6) flags.push({ cant_tell: "camera is not side-on enough for this check" });
    else for (const [fn, rl] of Object.entries(rules)) {
      if (rl.status !== "supported" || !(fn in e)) continue;
      if (e[fn] < rl.p10 || e[fn] > rl.p90) flags.push({ feature: fn, value: e[fn], coach_range: [rl.p10, rl.p90] });
    }
    res.push({ t: e.t, side: e.side, flags });
  }
  return res;
}
