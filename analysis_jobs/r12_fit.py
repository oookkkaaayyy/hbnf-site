# R12 fit: per-event facts needed for shot type, drill vs full speed, wide-angle band, handedness and popup timing, from stored standard-model poses (lmF). Distribution only; thresholds are PROPOSED by Claude.
import sys, glob, json, math
import numpy as np
T = sys.argv[1]; OUT = sys.argv[2]; S345 = sys.argv[3]
src = open(S345).read(); a = src.index("def sm("); b = src.index("chan={}")
g = {"np": np, "math": math}; exec(src[a:b], g); events_from = g["events_from"]
rows = []; clips = []
for f in sorted(glob.glob(T + "/*.npz")):
    d = np.load(f, allow_pickle=True); fps = float(d["fps"]); lm = d["lmF"].astype(np.float32); n = len(lm); dur = n / fps
    evs = events_from(lm, fps); full = [e for e in evs if e["reach_amp"] >= 0.6]
    clips.append({"clip": f.split("/")[-1][:8], "dur_s": round(dur, 2), "events": len(evs), "full": len(full)})
    vis = lm[:, :, 3]
    def P(i, m=0.5):
        x = lm[:, i, :2].copy(); x[(vis[:, i] < m) | np.isnan(x[:, 0])] = np.nan; return x
    sh = (P(11) + P(12)) / 2; hp = (P(23) + P(24)) / 2; L = float(np.nanmedian(np.linalg.norm(sh - hp, axis=1)))
    for e in evs:
        K = int(round(e["t"] * fps)); wi = 15 if e["side"] == "left" else 16
        r = {"clip": clips[-1]["clip"], "t": e["t"], "dur_s": round(dur, 2), "side": e["side"], "spd": e["spd"], "reach_amp": e["reach_amp"], "view_ratio": e.get("view_ratio"), "full": e["reach_amp"] >= 0.6}
        w = P(wi)
        for lab, off in (("rel", 0), ("fin", int(0.3 * fps))):
            k = min(n - 1, K + off)
            if not (np.isnan(w[k]).any() or np.isnan(sh[k]).any() or not L > 0):
                r["wrist_above_sh_" + lab] = round(float((sh[k][1] - w[k][1]) / L), 2)
        # drive left vs right wrist speed at the same event, for handedness check
        for nm, wj in (("L", 15), ("R", 16)):
            ww = P(wj); sp = np.linalg.norm(np.diff(ww, axis=0), axis=1) * fps / L
            lo, hi = max(0, K - int(0.3 * fps)), min(len(sp), K + int(0.1 * fps))
            r["peak_" + nm] = round(float(np.nanmax(sp[lo:hi])), 1) if hi > lo and np.isfinite(sp[lo:hi]).any() else None
        rows.append(r)
def pc(v, q): v = [x for x in v if x is not None and np.isfinite(x)]; return [round(float(np.percentile(v, p)), 2) for p in q] if len(v) >= 5 else None
fullr = [r for r in rows if r["full"]]
summary = {"clips": len(clips), "events_all": len(rows), "events_full": len(fullr),
  "clips_without_full": [c["clip"] for c in clips if c["full"] == 0],
  "spd_pct_5_25_50_75_95_full": pc([r["spd"] for r in fullr], (5, 25, 50, 75, 95)),
  "spd_pct_non_full": pc([r["spd"] for r in rows if not r["full"]], (5, 25, 50, 75, 95)),
  "reach_amp_pct_all": pc([r["reach_amp"] for r in rows], (5, 25, 50, 75, 95)),
  "view_ratio_pct_full": pc([r["view_ratio"] for r in fullr], (5, 25, 50, 75, 95)),
  "wrist_above_sh_rel_pct": pc([r.get("wrist_above_sh_rel") for r in fullr], (5, 25, 50, 75, 95)),
  "wrist_above_sh_fin_pct": pc([r.get("wrist_above_sh_fin") for r in fullr], (5, 25, 50, 75, 95)),
  "side_counts_full": {s: sum(1 for r in fullr if r["side"] == s) for s in ("left", "right")},
  "side_matches_faster_wrist_pct": round(100 * np.mean([(r["peak_L"] or 0) >= (r["peak_R"] or 0) if r["side"] == "left" else (r["peak_R"] or 0) >= (r["peak_L"] or 0) for r in fullr]), 1) if fullr else None,
  "popup_t_ok_pct": round(100 * np.mean([0.4 <= r["t"] <= r["dur_s"] - 0.4 for r in fullr]), 1) if fullr else None,
  "release_t_min_from_end_s": round(min([r["dur_s"] - r["t"] for r in fullr]), 2) if fullr else None}
json.dump({"summary": summary, "clips": clips, "rows": rows}, open(OUT, "w"))
print(json.dumps(summary))
