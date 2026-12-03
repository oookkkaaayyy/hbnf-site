#!/usr/bin/env python3
"""End-of-run cleanup. Deletes only material that can be rebuilt or re-downloaded. Dry run unless --apply.
Usage: python3 run_cleanup.py HOME_DIR [--apply] [--days N]   (HOME_DIR = Mac home, or its mount in the device shell)
Never touched: firmware .bin files, secrets, rollbacks, git repositories and their uncommitted work, session history,
anything modified within --days (default 2, so other agents' active builds are left alone)."""
import os, sys, time, shutil, tarfile, glob, hashlib

home = os.path.abspath(sys.argv[1]); apply = '--apply' in sys.argv
days = float(sys.argv[sys.argv.index('--days') + 1]) if '--days' in sys.argv else 2
cut = time.time() - days * 86400
total, log = 0, []
BUILD_ROOTS = ['.codex/builds', 'local-roots/work', 'g28_build', 'Code', 'HBNF']

def size(p):
    if os.path.islink(p) or os.path.isfile(p): return os.lstat(p).st_size
    return sum(os.lstat(os.path.join(d, f)).st_size for d, _, fs in os.walk(p) for f in fs)

def newest(p):
    t = os.lstat(p).st_mtime
    for d, ds, fs in os.walk(p):
        for n in ds + fs: t = max(t, os.lstat(os.path.join(d, n)).st_mtime)
    return t

def note(why, p, n):
    global total
    total += n; log.append((n, why, os.path.relpath(p, home)))

def drop(why, p, keep_bin=False):
    if os.path.islink(p) or not os.path.isdir(p) or newest(p) > cut: return
    freed = 0
    for d, ds, fs in os.walk(p, topdown=False):
        for f in fs:
            if keep_bin and f.endswith('.bin'): continue
            q = os.path.join(d, f); n = os.lstat(q).st_size
            if apply:
                try: os.remove(q)
                except OSError as e: print('skip', q, e); continue
            freed += n
        if apply:
            try: os.rmdir(d)
            except OSError: pass
    if freed: note(why, p, freed)

# 1. compiler output (rebuilt by the next build; .bin results are kept). .pio/libdeps stays: libraries there may be patched.
for root in BUILD_ROOTS:
    for d, ds, _ in os.walk(os.path.join(home, root)):
        for n in list(ds):
            p = os.path.join(d, n); parent = os.path.basename(d)
            if (parent == '.pio' and n == 'build') or n == 'build_output':
                drop('build output', p, keep_bin=True); ds.remove(n)
            elif parent == 'tooling' and n in ('pio-core', 'venv'):
                drop('downloaded toolchain', p); ds.remove(n)
            elif n == 'node_modules':
                # Code/hbnf-site holds the Playwright the Mac runs
                if os.path.isfile(os.path.join(d, 'package.json')) and not d.endswith('Code/hbnf-site') and os.lstat(p).st_mtime < time.time() - 14 * 86400:
                    drop('node_modules', p)
                ds.remove(n)
            elif n == '.git': ds.remove(n)

# 2. package and compiler caches
for p in ('.npm/_cacache', '.zccache'):
    drop('download cache', os.path.join(home, p))

# 3. scratch made by verification runs
for p in glob.glob(os.path.join(home, 'local-roots/work/guardbench*')):
    if os.path.isdir(p): drop('scratch', p)
    else:
        note('scratch', p, size(p))
        if apply: os.remove(p)

# 4. firmware source snapshots: remove the bundled build output, keep sources and libraries (verified by hash).
# src_g147.tgz (build input) and src_g122.tgz (the only archived copy of the firmware libraries) stay whole.
def digest(path):
    out = {}
    with tarfile.open(path) as t:
        for m in t:
            if m.isfile() and '/.pio/build/' not in '/' + m.name and '/build_output/' not in '/' + m.name:
                out[m.name] = hashlib.sha256(t.extractfile(m).read()).hexdigest()
    return out

for p in sorted(glob.glob(os.path.join(home, 'local-roots/work/layers/src_g*.tgz'))):
    if p.endswith(('src_g147.tgz', 'src_g122.tgz')) or os.lstat(p).st_mtime > cut or os.lstat(p).st_size < 20e6: continue
    tmp = p + '.slim'
    try:
        with tarfile.open(p) as src, tarfile.open(tmp, 'w:gz', compresslevel=6) as dst:
            for m in src:
                if '/.pio/build/' in '/' + m.name + '/' or '/build_output/' in '/' + m.name + '/': continue
                if m.islnk() and '.pio/build/' in m.linkname: raise ValueError('hard link into .pio')
                dst.addfile(m, src.extractfile(m) if m.isfile() else None)
        if digest(p) != digest(tmp): raise ValueError('content mismatch')
        saved = os.lstat(p).st_size - os.lstat(tmp).st_size
        if saved > 0:
            note('slimmed snapshot', p, saved)
            if apply: os.replace(tmp, p)
    except Exception as e: print('kept', os.path.basename(p), e)
    finally:
        if os.path.exists(tmp): os.remove(tmp)
    if not apply and any(w == 'slimmed snapshot' for _, w, _ in log): break  # dry run: sample one, they are alike

for n, why, p in sorted(log, reverse=True)[:25]: print(f'{n/1e6:8.1f} MB  {why:18} {p}')
by = {}
for n, why, _ in log: by[why] = by.get(why, 0) + n
print('by kind:', {k: f'{v/1e6:.0f} MB' for k, v in by.items()})
print(('DELETED' if apply else 'WOULD DELETE (dry run)'), f'{total/1e9:.2f} GB in {len(log)} items')
if apply and log:
    with open(os.path.join(home, 'local-roots/work/cleanup.log'), 'a') as f:
        for n, why, p in log: f.write(f'{time.strftime("%F %T")}\t{n}\t{why}\t{p}\n')
