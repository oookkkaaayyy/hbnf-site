#!/usr/bin/env python3
"""Summarize db_recorder output. Usage: python3 analyze.py <db_metrics dir> [start_utc] [end_utc]
Prints disk read/write MB/s, read IOPS per device, swap in/out and major faults per second
for the window. Supabase Nano disk IO baseline is 5 MB/s (dashboard banner); above that the
daily burst budget drains. nvme0n1 carries swap and system files; nvme1n1 is the data disk."""
import re, sys, glob
from datetime import datetime as D
d = sys.argv[1]; s = sys.argv[2] if len(sys.argv) > 2 else ''; e = sys.argv[3] if len(sys.argv) > 3 else '9'
K = {'node_disk_reads_completed_total': 'iops', 'node_disk_read_bytes_total': 'rMBs', 'node_disk_written_bytes_total': 'wMBs'}
V = {'node_vmstat_pswpin': 'swapin_pg', 'node_vmstat_pswpout': 'swapout_pg', 'node_vmstat_pgmajfault': 'majflt'}
rows = []; cur = None
for f in sorted(glob.glob(d + '/2026*.prom')):
    for l in open(f):
        if l.startswith('@'):
            p = l.split(); cur = {'t': p[1], 'ok': p[2] == 'ok'}; rows.append(cur); continue
        m = re.match(r'(\w+)\{([^}]*)\} (\S+)', l)
        if not m or cur is None: continue
        n, lab, v = m.groups(); dev = re.search(r'device="nvme(\d)n1"', lab)
        if n in K and dev: cur[K[n] + dev.group(1)] = float(v)
        elif n in V: cur[V[n]] = float(v)
ok = [r for r in rows if r['ok'] and 'iops0' in r and s <= r['t'] <= e]
fails = [r['t'] for r in rows if not r['ok'] and s <= r['t'] <= e]
tot = {}; secs = 0
for a, b in zip(ok, ok[1:]):
    dt = (D.fromisoformat(b['t'][:19]) - D.fromisoformat(a['t'][:19])).total_seconds()
    if b['iops0'] < a['iops0'] or dt > 700: continue
    secs += dt
    for k in a:
        if k in b and k not in ('t', 'ok'): tot[k] = tot.get(k, 0) + b[k] - a[k]
print('window', ok[0]['t'] if ok else '-', '->', ok[-1]['t'] if ok else '-', 'samples', len(ok), 'FAIL', len(fails))
if secs:
    for k, v in sorted(tot.items()):
        print('%-12s %8.2f /s' % (k, v / secs / (2**20 if 'MB' in k else 1)))
