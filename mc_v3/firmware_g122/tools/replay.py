#!/usr/bin/env python3
# replay.py in.wav out.log [t0 seconds] : silent replay into the cart (HBF2 = 64-bin spectrum + emulated 16-band GEQ), logs HBNF.audio.lay at ~5 Hz
import sys, os, wave, time, socket, json, threading, urllib.request, numpy as np
sys.path.insert(0, os.path.expanduser(os.environ.get('G75LIB', '~/mnt/andrew/local-roots/work/matrix_tuning/g75/lib')))
import gen
H = '192.168.77.10'; SR, HOP = 22050, 512
w = wave.open(sys.argv[1]); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.0
t0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0; dur = float(sys.argv[4]) if len(sys.argv) > 4 else 1e9
x = x[int(t0 * SR):int((t0 + dur) * SR)] if dur < 1e8 else x[int(t0 * SR):]
geq, vol, pk = gen.emulate(x, 0, gen.KCAL)
win = np.array([0.35875 - 0.48829 * np.cos(2 * np.pi * i / 511) + 0.14128 * np.cos(4 * np.pi * i / 511) - 0.01168 * np.cos(6 * np.pi * i / 511) for i in range(512)])
xi = x * 32768.0; T = min(len(geq), (len(xi) - 512) // HOP)
spec = np.zeros((T, 64), np.uint8)
for i in range(T):
    s = xi[i * HOP:i * HOP + 512]; s = (s - s.mean()) * win; m = np.abs(np.fft.rfft(s))[1:65]
    spec[i] = np.clip(2 * (20 * np.log10(m + 1e-3) - 20) + 0.5, 0, 255).astype(np.uint8)
if os.environ.get('PACK'):
    with open(os.environ['PACK'], 'wb') as f:
        for i in range(T): f.write(b'HBF2' + spec[i].tobytes() + geq[i].tobytes() + np.float32(vol[i]).tobytes() + bytes([int(pk[i])]))
    print('packed', T); sys.exit(0)
us = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); log = open(sys.argv[2], 'w'); stop = [False]
def poll():
    while not stop[0]:
        t = time.time()
        try:
            s = urllib.request.urlopen(f'http://{H}/json/state', timeout=2).read().decode(); i = s.find('"lay":'); j = s.find('}', i)
            log.write('%.3f %s\n' % (t, s[i + 6:j + 1])); log.flush()
        except Exception: pass
        time.sleep(max(0, 0.2 - (time.time() - t)))
th = threading.Thread(target=poll, daemon=True); th.start()
start = time.time(); log.write('START %.3f %d\n' % (start, T))
for i in range(T):
    due = start + i * HOP / SR; d = due - time.time()
    if d > 0: time.sleep(d)
    pkt = b'HBF2' + spec[i].tobytes() + geq[i].tobytes() + np.float32(vol[i]).tobytes() + bytes([int(pk[i])])
    us.sendto(pkt, (H, 21400))
stop[0] = True; th.join(); log.write('END %.3f\n' % time.time()); log.close()
np.save(sys.argv[2] + '.spec.npy', spec)
