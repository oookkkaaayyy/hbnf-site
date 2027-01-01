# Convert saved pose npz files (keys lm or lmH, fps) to raw float32 plus a small json header, for the node harness.
import sys, os, glob, json
import numpy as np
out = sys.argv[1]; os.makedirs(out, exist_ok=True); n_ok = 0
for d in sys.argv[2:]:
    for f in sorted(glob.glob(d + "/*.npz")):
        try:
            z = np.load(f, allow_pickle=True)
            key = "lm" if "lm" in z.files else ("lmH" if "lmH" in z.files else None)
            if key is None: continue
            a = z[key].astype(np.float32); fps = float(z["fps"]) if "fps" in z.files else 30.0
            b = os.path.basename(f)[:-4]
            a.reshape(-1).tofile(out + "/" + b + ".f32")
            json.dump({"n": int(a.shape[0]), "fps": fps, "name": b, "src": os.path.basename(d.rstrip("/"))}, open(out + "/" + b + ".json", "w"))
            n_ok += 1
        except Exception as e:
            print("skip", f, str(e)[:80])
print("converted", n_ok)
