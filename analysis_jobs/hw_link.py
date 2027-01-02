import sys, json, csv, re, numpy as np
meas = json.load(open(sys.argv[1])); rows = list(csv.DictReader(open(sys.argv[2])))
by = {r['id'].strip(): r for r in rows}
HW = ['speedMph', 'spinRpm', 'launchAngle', 'noseAngle', 'hyzerAngle', 'wobbleAngle', 'distanceFeet']
pairs = []
for name, m in meas.items():
    ids = re.findall(r'\d{6,}', name); r = next((by[i] for i in ids if i in by), None)
    if r: pairs.append((m, r))
res = {'meas_clips': len(meas), 'paired': len(pairs), 'csv_rows': len(rows)}
if len(pairs) < 12: json.dump(res, open(sys.argv[3], 'w')); sys.exit(0)
keys = sorted(k for k in pairs[0][0] if isinstance(pairs[0][0][k], (int, float)) and k not in ('t', 't_reach', 't_xstep') and all(k in p[0] for p in pairs))
X = np.array([[p[0][k] for k in keys] for p in pairs], float)
def rank(a): return np.argsort(np.argsort(a)).astype(float)
for h in HW:
    y = []; ok = []
    for i, (m, r) in enumerate(pairs):
        try: v = float(r[h]); ok.append(i); y.append(v)
        except Exception: pass
    y = np.array(y); Xi = X[ok]; n = len(y)
    if n < 12: continue
    cor = {}
    for j, k in enumerate(keys):
        c = np.corrcoef(rank(Xi[:, j]), rank(y))[0, 1]
        if np.isfinite(c): cor[k] = round(float(c), 3)
    top = sorted(cor.items(), key=lambda kv: -abs(kv[1]))[:5]
    Z = (Xi - Xi.mean(0)) / (Xi.std(0) + 1e-9); yc = y - y.mean(); pred = np.zeros(n)
    for i in range(n):
        tr = np.arange(n) != i; A = Z[tr]; b = yc[tr]
        w = np.linalg.solve(A.T @ A + 10.0 * np.eye(A.shape[1]), A.T @ b); pred[i] = Z[i] @ w + y[tr].mean()
    r2 = 1 - ((y - pred) ** 2).sum() / ((y - y.mean()) ** 2).sum()
    res[h] = {'n': n, 'top_rank_corr': top, 'loo_ridge_r2': round(float(r2), 3), 'y_sd': round(float(y.std()), 2)}
res['chance_note'] = 'with n this small, |rank corr| below about 0.3 is noise'
json.dump(res, open(sys.argv[3], 'w'))
