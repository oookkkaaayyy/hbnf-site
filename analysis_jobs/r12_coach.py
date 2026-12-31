# R12 coach ranges: same candidate definitions as the sweep, measured on the coach video landmarks (Drive hi_lm and scan_lm). Percentiles per candidate. Gates PROPOSED by Claude.
# (derived from) R12 sweep: for each measure that failed stability (hip_shoulder_sep, arm_ext, wrist_win, round_dev, round_path_ratio) plus new ones for the missing list
# (shoulder rotation using depth, release timing, shoulder lag, chest path), test many redefinitions at once on the saved standard-model poses (lmF).
# Stability test as before: release frame +-1 frame, pass = >=90% of shifted values within 25% of the across-event IQR, n >= 20. Gates are PROPOSED by Claude.
import sys, os, json, glob, math, itertools
import numpy as np
DIRS = sys.argv[1]; OUT = sys.argv[2]; S345 = sys.argv[3]; REF = sys.argv[4] if len(sys.argv) > 4 else None
src = open(S345).read(); a = src.index("def sm("); b = src.index("chan={}")
g = {"np": np, "math": math}; exec(src[a:b], g); events_from = g["events_from"]
def build(lm, fps, e, mn=0.5):
    vis = lm[:, :, 3]
    def P(i, m=mn, d=2):
        x = lm[:, i, :d].copy(); x[(vis[:, i] < m) | np.isnan(x[:, 0])] = np.nan; return x
    return P
def med(arr, lo, hi):
    blk = arr[max(0, lo):hi + 1]; blk = blk[~np.isnan(blk)]
    return float(np.median(blk)) if len(blk) >= 2 else np.nan
def sm1(x, h):
    out = np.full_like(x, np.nan)
    for i in range(len(x)):
        blk = x[max(0, i - h):i + h + 1]; blk = blk[~np.isnan(blk).any(axis=1)] if blk.ndim > 1 else blk[~np.isnan(blk)]
        if len(blk): out[i] = np.median(blk, axis=0)
    return out
def cands(lm, fps, e, K, bi, dr, L):
    P = build(lm, fps, e); nf = lambda t: max(1, int(round(t * fps)))
    wi, ei, si = (15, 13, 11) if e["side"] == "left" else (16, 14, 12)
    out = {}
    for h in (1, 2, 3):
        S = {i: sm1(P(i), h) for i in (wi, ei, si, 11, 12, 23, 24)}
        sp = np.linalg.norm
        for win in (0.05, 0.1, 0.2):
            a0, a1 = K - nf(win), K
            # arm extension: wrist to shoulder normalised by torso L, by arm length, and elbow-shoulder-wrist straightness
            ext = np.array([sp(S[wi][j] - S[si][j]) / L for j in range(len(lm))])
            alen = np.array([(sp(S[ei][j] - S[si][j]) + sp(S[wi][j] - S[ei][j])) for j in range(len(lm))])
            ext_a = np.array([sp(S[wi][j] - S[si][j]) for j in range(len(lm))]) / np.where(alen > 0, alen, np.nan)
            out[f"arm_ext|L|h{h}|w{win}"] = med(ext, a0, a1)
            out[f"arm_ext|armlen|h{h}|w{win}"] = med(ext_a, a0, a1)
        # yaw series from raw 3D (x, z)
        for nm, (l, r) in {"sh": (11, 12), "hp": (23, 24)}.items():
            xl, xr = sm1(lm[:, l, [0, 2]], h), sm1(lm[:, r, [0, 2]], h)
            d = xr - xl; yaw = np.degrees(np.arctan2(d[:, 1], d[:, 0] * dr + 1e-9))
            out[f"_yaw_{nm}|h{h}"] = yaw
    # assemble yaw-based measures
    for h in (1, 2, 3):
        ys, yh = out.pop(f"_yaw_sh|h{h}"), out.pop(f"_yaw_hp|h{h}")
        for off in (0.1, 0.15, 0.25):
            k = K - nf(off); w = 2
            out[f"hip_shoulder_sep_z|h{h}|off{off}"] = med(ys - yh, k - w, k + w)
        k = K - nf(0.15)
        out[f"shoulder_turn_z|h{h}"] = med(ys, k - 2, k + 2) - med(ys, bi, bi + nf(0.1))
        out[f"hip_turn_z|h{h}"] = med(yh, k - 2, k + 2) - med(yh, bi, bi + nf(0.1))
    # wrist angle and rounding variants, chest path, release timing, lag
    for h in (2, 3):
        W = sm1(P(wi), h); E = sm1(P(ei), h); S_ = sm1(P(si), h); H = (sm1(P(23), h) + sm1(P(24), h)) / 2; SH = (sm1(P(11), h) + sm1(P(12), h)) / 2
        pts = W[bi:K + 1]; pts = pts[~np.isnan(pts).any(axis=1)]
        if len(pts) > 4:
            ch = pts[-1] - pts[0]; cl = np.linalg.norm(ch)
            if cl > 0.05 * L:
                perp = np.abs(ch[0] * (pts[:, 1] - pts[0][1]) - ch[1] * (pts[:, 0] - pts[0][0])) / cl
                out[f"round_dev_max|h{h}"] = float(np.max(perp) / L); out[f"round_dev_mean|h{h}"] = float(np.mean(perp) / L)
                out[f"round_ratio|h{h}"] = float(np.sum(np.linalg.norm(np.diff(pts, axis=0), axis=1)) / cl)
                n2 = max(5, len(pts) // 2); q = pts[-n2:]; ch2 = q[-1] - q[0]; cl2 = np.linalg.norm(ch2)
                if cl2 > 0.03 * L: out[f"round_dev_late|h{h}"] = float(np.max(np.abs(ch2[0] * (q[:, 1] - q[0][1]) - ch2[1] * (q[:, 0] - q[0][0])) / cl2) / L)
        sp_w = np.linalg.norm(np.diff(W, axis=0), axis=1) * fps / L
        win = slice(max(0, K - nf(0.6)), min(len(sp_w), K + nf(0.1)))
        if np.isfinite(sp_w[win]).sum() > 3:
            pk = int(np.nanargmax(sp_w[win])) + win.start
            out[f"release_after_peak_s|h{h}"] = (K - pk) / fps
            out[f"peak_wrist_speed|h{h}"] = float(np.nanmax(sp_w[win]))
        for wn in (0.1, 0.2):
            a0 = K - nf(wn)
            v1 = E - S_; v2 = W - E
            ang = np.degrees(np.arccos(np.clip(np.sum(-v1 * v2, axis=1) / (np.linalg.norm(v1, axis=1) * np.linalg.norm(v2, axis=1) + 1e-9), -1, 1)))
            out[f"elbow_ang|h{h}|w{wn}"] = med(ang, a0, K)
    return out

def load(f):
    try:
        d = np.load(f, allow_pickle=True)
        key = "lm" if "lm" in d.files else ("lmF" if "lmF" in d.files else None)
        if key is None: return None
        return d[key].astype(np.float32), (float(d["fps"]) if "fps" in d.files else 30.0), d.files
    except Exception as ex:
        return None
def pcs(v, q=(10, 25, 50, 75, 90)): return [round(float(np.percentile(v, p)), 4) for p in q]
result = {"dirs": {}}
for spec in DIRS.split(","):
    label, path = spec.split("=")
    files = sorted(glob.glob(path + "/*.npz")); vals = {}; evinfo = {"spd": [], "reach_amp": [], "view_ratio": []}; nfiles = 0; skipped = 0; nev = 0; keys0 = None
    for f in files:
        ld = load(f)
        if ld is None: skipped += 1; continue
        lm, fps, keys0 = ld; nfiles += 1
        if lm.ndim != 3 or lm.shape[1] != 33 or lm.shape[2] < 4: skipped += 1; continue
        try: evs = events_from(lm, fps)
        except Exception: skipped += 1; continue
        for e in evs:
            if e["reach_amp"] < 0.6: continue
            P = build(lm, fps, e); sh = (P(11) + P(12)) / 2; hp = (P(23) + P(24)) / 2
            L = float(np.nanmedian(np.linalg.norm(sh - hp, axis=1)))
            wi = 15 if e["side"] == "left" else 16
            K = int(round(e["t"] * fps)); w = P(wi)
            if K >= len(lm) or K - int(0.25 * fps) < 0: continue
            wa = w[K - int(0.25 * fps)]; wb = w[K]
            if np.isnan(wa).any() or np.isnan(wb).any() or not np.isfinite(L) or L <= 0: continue
            dr = 1 if wb[0] > wa[0] else -1
            lo = max(0, K - int(1.5 * fps)); hi = max(lo + 1, K - int(0.1 * fps)); pr = (w[lo:hi, 0] - hp[lo:hi, 0]) * dr
            if np.isnan(pr).all(): continue
            bi = int(np.nanargmin(pr)) + lo
            if K <= bi + 4 or K >= len(lm) - 12: continue
            nev += 1
            for k in ("spd", "reach_amp", "view_ratio"):
                if e.get(k) is not None: evinfo[k].append(float(e[k]))
            try: base = cands(lm, fps, e, K, bi, dr, L)
            except Exception: continue
            for k, v in base.items():
                if np.isfinite(v): vals.setdefault(k, []).append(float(v))
    ref = None
    if REF and os.path.exists(REF):
        rr = json.load(open(REF)); rr = [r for r in rr if r.get("reach_amp", 0) >= 0.6]
        ref = {k: pcs([r[k] for r in rr if r.get(k) is not None]) for k in ("spd", "reach_amp", "view_ratio")}; ref["n"] = len(rr)
    result["dirs"][label] = {"files": len(files), "loaded": nfiles, "skipped": skipped, "keys_example": keys0, "events_measured": nev,
        "event_info_pct_10_25_50_75_90": {k: (pcs(v) if len(v) >= 5 else None) for k, v in evinfo.items()}, "reference_events_measures_v4": ref,
        "cands": {k: {"n": len(v), "pct_10_25_50_75_90": pcs(v)} for k, v in sorted(vals.items()) if len(v) >= 20}}
json.dump(result, open(OUT, "w"), indent=0)
print(json.dumps({l: {"files": r["files"], "loaded": r["loaded"], "events": r["events_measured"], "cands_with_n20": len(r["cands"]), "info": r["event_info_pct_10_25_50_75_90"], "ref": r["reference_events_measures_v4"]} for l, r in result["dirs"].items()}))
