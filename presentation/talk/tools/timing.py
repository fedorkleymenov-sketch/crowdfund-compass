"""Planned timing of the talk from notes.js: words per step at each speaker's pace (+1.5 s per step, +30 s of demo clicks).
Usage: python3 tools/timing.py"""
import json, re, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]
T = json.loads(subprocess.check_output(["node", "-e", f"global.window={{}};require('{HERE / 'slides/js/notes.js'}');console.log(JSON.stringify(window.TALK))"]))
t, per = 0.0, {}
for s in T["slides"]:
    if s.get("backup"): continue
    t0 = t
    for k, st in enumerate(s["steps"]):
        w = len(re.sub(r"\[[^\]]*\]", "", st["say"]).split())
        d = w / T["wpm"][st["sp"]] * 60 + 1.5 + (30 if s["id"] == "demo" and k == 0 else 0)
        t += d; per[st["sp"]] = per.get(st["sp"], 0) + d
    print(f"{s['id']:<13} {T['speakers'][s['steps'][0]['sp']]:<6} {int(t0//60)}:{int(t0%60):02d} → {int(t//60)}:{int(t%60):02d}")
print(f"TOTAL {int(t//60)}:{int(t%60):02d} (limit 8:00) ·", " · ".join(f"{T['speakers'][k]} {int(v//60)}:{int(v%60):02d}" for k, v in per.items()))
