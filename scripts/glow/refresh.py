#!/usr/bin/env python3
"""Rebuild hole stats from stored scores and mirror outputs. No network, no Supabase.
Usage: refresh.py [--lr-dir PATH_TO_local-roots/app/public/hbnf-holes]"""
import shutil, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
subprocess.run([sys.executable, str(R / "scripts/glow/build_hole_stats.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/layout_grade.py")], check=True, cwd=R)
S = R / "data/glow/stats"
dests = [R / "holes"]
if "--lr-dir" in sys.argv:
    dests.append(Path(sys.argv[sys.argv.index("--lr-dir") + 1]))
for d in dests:
    for f in ("hole_encyclopedia.json", "hole_log_public.json"):
        shutil.copyfile(S / f, d / f)
print("mirrored to", [str(d) for d in dests])
