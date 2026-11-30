#!/usr/bin/env python3
"""Rebuild hole stats from stored scores and mirror outputs. No network, no Supabase.
Usage: refresh.py [--lr-dir PATH_TO_local-roots/app/public/hbnf-holes]"""
import shutil, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
subprocess.run([sys.executable, str(R / "scripts/glow/apply_names.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/build_hole_stats.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/layout_grade.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/build_studio_geo.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/apply_positions.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/build_position_stats.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/build_round_summaries.py")], check=True, cwd=R)
subprocess.run([sys.executable, str(R / "scripts/glow/build_player_stats.py")], check=True, cwd=R)
S = R / "data/glow/stats"
dests = [R / "holes"]
if "--lr-dir" in sys.argv:
    dests.append(Path(sys.argv[sys.argv.index("--lr-dir") + 1]))
for d in dests:
    for f in ("hole_encyclopedia.json", "hole_log_public.json"):
        shutil.copyfile(S / f, d / f)
if "--lr-dir" in sys.argv:
    (dests[-1] / "studio").mkdir(exist_ok=True)
    shutil.copyfile(S / "studio_geo.json", dests[-1] / "studio" / "geo.json")
    shutil.copyfile(S / "round_summaries.json", dests[-1] / "studio" / "rounds.json")
    shutil.copyfile(S / "position_stats.json", dests[-1] / "studio" / "position_stats.json")
    shutil.copyfile(S / "round_positions.json", dests[-1] / "studio" / "round_positions.json")
    shutil.copyfile(R / "data/glow/geometry/udisc_positions.json", dests[-1] / "studio" / "positions.json")
print("mirrored to", [str(d) for d in dests])
