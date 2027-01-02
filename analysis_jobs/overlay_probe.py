import sys, os, json, base64, cv2, numpy as np
d, out = sys.argv[1], sys.argv[2]
res = []
for i, n in enumerate(sorted(f for f in os.listdir(d) if f.endswith('.mp4'))):
    cap = cv2.VideoCapture(os.path.join(d, n))
    N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); W = int(cap.get(3)); H = int(cap.get(4)); fps = cap.get(5)
    idx = np.linspace(0, max(N - 1, 0), 14).astype(int)
    fr = []
    for k in idx:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(k)); ok, f = cap.read()
        if ok: fr.append(f)
    if len(fr) < 6: res.append({'clip': n, 'err': 'few frames'}); continue
    g = np.stack([cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32) for f in fr])
    sd = g.std(0); ed = cv2.Canny(g[len(g) // 2].astype(np.uint8), 80, 200)
    m = ((sd < 12) & (ed > 0)).astype(np.uint8) * 255
    k = max(3, W // 60)
    m = cv2.dilate(m, np.ones((k, k), np.uint8), iterations=2)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    bx = sorted([cv2.boundingRect(c) for c in cs], key=lambda b: -b[2] * b[3])[:4]
    r = {'clip': n, 'W': W, 'H': H, 'fps': round(fps, 2), 'frames': N, 'boxes': [[round(x / W, 3), round(y / H, 3), round(w / W, 3), round(h / H, 3)] for x, y, w, h in bx]}
    if i < 5:
        for j in (1, 7):
            f = fr[j]; s = 720 / W
            ok, b = cv2.imencode('.jpg', cv2.resize(f, None, fx=s, fy=s), [cv2.IMWRITE_JPEG_QUALITY, 70])
            r['img%d' % j] = base64.b64encode(b).decode()
    res.append(r)
json.dump(res, open(out, 'w'))
