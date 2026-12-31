# R12 heavy vs full: do expert ranges built on the full pose model still apply when the phone uses the heavy model? Pairs the same throw measured with both models.
# Proposed gate (Claude): median paired shift (heavy minus full) within 0.25 of the across-event IQR, and paired rank correlation >= 0.6.
import sys, os, json, glob, math
import numpy as np
T = sys.argv[1]; OUT = sys.argv[2]; S345 = sys.argv[3]; M3 = sys.argv[4]
src = open(S345).read(); a = src.index("def sm("); b = src.index("chan={}")
g = {"np": np, "math": math}; exec(src[a:b], g); events_from = g["events_from"]
g3 = {"np": np}; exec(open(M3).read(), g3); core3 = g3["core3"]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
def inputs(lm, fps, e):
    n = len(lm); vis = lm[:, :, 3]; xy = lm[:, :, :2]
    def P(i, mn=0.5):
        x = xy[:, i, :].copy(); x[(vis[:, i] < mn) | np.isnan(x[:, 0])] = np.nan; return x
    sh = (P(11) + P(12)) / 2; hp = (P(23) + P(24)) / 2
    L = float(np.nanmedian(np.linalg.norm(sh - hp, axis=1)))
    wi, ei, si = (15, 13, 11) if e["side"] == "left" else (16, 14, 12)
    K = int(round(e["t"] * fps)); k = K
    w = P(wi); wa = w[max(0, k - int(0.25 * fps))]; wb = w[k]
    if np.isnan(wa).any() or np.isnan(wb).any(): return None
    dr = 1 if wb[0] > wa[0] else -1
    lo = max(0, K - int(1.5 * fps)); hi = max(lo + 1, K - int(0.1 * fps))
    pr = (w[lo:hi, 0] - hp[lo:hi, 0]) * dr
    if np.isnan(pr).all(): return None
    bi = int(np.nanargmin(pr)) + lo
    return P, sh, hp, L, dr, K, bi, wi, ei, si
def measure(lm, fps, e):
    x = inputs(lm, fps, e)
    if x is None: return None
    P, sh, hp, L, dr, K, bi, wi, ei, si = x
    if K <= bi + 2 or K >= len(lm) - 12: return None
    return core3(P, sh, hp, L, dr, K, bi, fps, wi, ei, si, e["side"])
def rank(v):
    o = np.argsort(np.argsort(v)); return o.astype(float)
pairs = {}
nclips = 0
for f in sorted(glob.glob(T + "/*.npz")):
    d = np.load(f, allow_pickle=True)
    if "lmF" not in d or "lmH" not in d: continue
    nclips += 1; fps = float(d["fps"])
    lmF = d["lmF"].astype(np.float32); lmH = d["lmH"].astype(np.float32)
    eF = [(e, measure(lmF, fps, e)) for e in events_from(lmF, fps) if e["reach_amp"] >= 0.6]
    eH = [(e, measure(lmH, fps, e)) for e in events_from(lmH, fps) if e["reach_amp"] >= 0.6]
    for e, mF in eF:
        if not mF: continue
        best = None
        for e2, mH in eH:
            if mH and abs(e2["t"] - e["t"]) <= 0.15 and e2["side"] == e["side"]:
                if best is None or abs(e2["t"] - e["t"]) < abs(best[0]["t"] - e["t"]): best = (e2, mH)
        if not best: continue
        for k, v in mF.items():
            if k in best[1] and isinstance(v, (int, float)) and isinstance(best[1][k], (int, float)) and np.isfinite(v) and np.isfinite(best[1][k]):
                pairs.setdefault(k, []).append((float(v), float(best[1][k])))
res = {"clips": nclips, "measures": {}}
for k, pr in sorted(pairs.items()):
    if len(pr) < 8: res["measures"][k] = {"pairs": len(pr), "pass": None}; continue
    F = np.array([p[0] for p in pr]); H = np.array([p[1] for p in pr])
    iqr = float(np.percentile(F, 75) - np.percentile(F, 25))
    shift = float(np.median(H - F)); rho = float(np.corrcoef(rank(F), rank(H))[0, 1]) if len(pr) > 2 else None
    ratio = abs(shift) / iqr if iqr > 0 else None
    res["measures"][k] = {"pairs": len(pr), "median_full": round(float(np.median(F)), 3), "median_heavy": round(float(np.median(H)), 3), "shift": round(shift, 3), "iqr_full": round(iqr, 3), "shift_over_iqr": None if ratio is None else round(float(ratio), 3), "rank_corr": None if rho is None else round(rho, 3), "pass": bool(ratio is not None and ratio <= 0.25 and rho is not None and rho >= 0.6)}
json.dump(res, open(OUT, "w"), indent=1)
print(json.dumps({"clips": nclips, "pass": [k for k, v in res["measures"].items() if v.get("pass")], "fail": [k for k, v in res["measures"].items() if v.get("pass") is False]}))
