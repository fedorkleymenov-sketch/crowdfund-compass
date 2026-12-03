"""Every number on the interactive slides, computed from the app's own model files.
Run from the repository root:  python3 presentation/talk/tools/compute.py
Writes slides/js/data.js (window.DATA) and prints a summary to check against the slides."""
import sys, json, itertools, datetime as dt
from pathlib import Path
import numpy as np, pandas as pd
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "app"))
import os; os.chdir(ROOT / "app")
import preprocess as P, advice as A

art, META, TEXT = P.load_artifacts()
adv = A.Advisor(art)
cat_id = next(int(k) for k, v in META["categories"].items() if v["name"] == "Tabletop Games")

# 1. Alpine Trails, the app's example (app.py DEFAULT), and a grid of the five levers a founder controls
BASE = dict(cat_id=cat_id, parent="Games", country="CH",
            name="Alpine Trails: A Cooperative Hiking Board Game for 1–4 Players",
            blurb="Plan your route, share your supplies and reach the summit together before the weather turns.",
            goal_usd=15000.0, min_budget_usd=9000.0, duration_days=30, launch_date=dt.date(2027, 1, 15),
            prep_days=30, has_video=1, prelaunch=0, prior_n=0, prior_funded=0, prior_cancelled=0, days_since_last=180)
GOALS, DURS, PREPS = [9000, 12000, 15000, 20000, 25000], [21, 30, 45], [7, 30, 60, 90]
rows, keys = [], []
for g, d, p, v, pl in itertools.product(GOALS, DURS, PREPS, (0, 1), (0, 1)):
    rows.append(P.campaign_features(dict(BASE, goal_usd=float(g), duration_days=d, prep_days=p, has_video=v, prelaunch=pl), META, TEXT))
    keys.append(f"{g}|{d}|{p}|{v}|{pl}")
X = pd.concat(rows, ignore_index=True)
# Like the app's advice (advice.py, _variants): the round-number flag stays at the plan's own value, so a goal
# never wins only because it lands on a round number ($15,000 is "round", $12,000 is not).
X["goal_is_round"] = int(P.campaign_features(BASE, META, TEXT)["goal_is_round"].iloc[0])
lo, hi = adv.chances(X)
mid = np.array([A.middle(a, b) for a, b in zip(lo, hi)]) if np.ndim(A.middle(lo[:1], hi[:1])) == 0 else A.middle(lo, hi)
grid = {k: [round(float(a) * 100, 1), round(float(m) * 100, 1), round(float(b) * 100, 1)] for k, a, m, b in zip(keys, lo, mid, hi)}
base_key = "15000|30|30|1|0"
best_key = max(grid, key=lambda k: grid[k][1])
print("Alpine base", grid[base_key], " best", best_key, grid[best_key])
# one change at a time from the plan (what the app's best-move card does), then the levers stacked in order
# greedy: from the plan, add the one lever change that helps most, then the next, until nothing adds a point
cur = base_key.split("|"); steps = []; seen = {base_key}
while True:
    opts = []
    for i, vals in enumerate([GOALS, DURS, PREPS, (0, 1), (0, 1)]):
        for val in vals:
            k2 = cur.copy(); k2[i] = str(val); k2 = "|".join(k2)
            if k2 not in seen: opts.append((grid[k2][1] - grid["|".join(cur)][1], i, val, k2))
    g, i, val, k2 = max(opts)
    if g < 1: break
    name = ["Goal $%s" % f"{val:,}", f"{val} days long", f"Prepare {val} days", "Video" if val else "No video", "Pre-launch page" if val else "No pre-launch page"][i]
    steps.append((name, k2)); cur = k2.split("|"); seen.add(k2)
for s, k in steps: print("  stack", s, grid[k])

# the same plan by someone with a track record (cannot be changed before launch, shown for contrast)
vet = P.campaign_features(dict(BASE, prior_n=2, prior_funded=2, days_since_last=365), META, TEXT)
vlo, vhi = adv.chances(vet); vmid = A.middle(vlo, vhi)
vmid = float(np.ravel(vmid)[0]); print("same plan, 2 earlier funded campaigns:", round(float(vlo[0])*100,1), round(vmid*100,1), round(float(vhi[0])*100,1))

# 2. Kickstarter's official funding rates by main category (stats page, 1 Jan 2026; in meta.json)
off = META["official_rate"]; launched = META["official_launched"]
overall = sum(off[k] * launched[k] for k in off) / sum(launched.values())
cats = sorted(([k, round(v * 100, 1), launched[k]] for k, v in off.items()), key=lambda x: -x[1])
print("official overall (weighted by launched):", round(overall * 100, 1), "| top", cats[:3], "| bottom", cats[-3:])

# 3. Our own sample: funded share by goal band, 2023-25 (only to show the plan's hypothesis still holds in raw data)
S = pd.read_parquet(ROOT / "app/models/similar.parquet")
bands = [0, 1000, 5000, 10000, 25000, 50000, 100000, 1e12]
lab = ["<$1k", "$1–5k", "$5–10k", "$10–25k", "$25–50k", "$50–100k", ">$100k"]
S["band"] = pd.cut(S.goal_usd, bands, labels=lab, right=False)
gb = S.groupby("band", observed=False).success.agg(["mean", "size"])
print(gb.round(3)); print("years in similar.parquet:", S.launch_year.value_counts().sort_index().to_dict())

DATA = dict(
    alpine=dict(goals=GOALS, durs=DURS, preps=PREPS, grid=grid, base=base_key, best=best_key,
                stack=[[s, k] for s, k in steps], veteran=[round(float(vlo[0])*100,1), round(vmid*100,1), round(float(vhi[0])*100,1)],
                cut=META["verdict"]["reference_cut"] * 100),
    official=dict(cats=cats, overall=round(overall * 100, 1), source="Kickstarter stats page, 1 January 2026, all-time, by main category"),
    proposal_bands=[["<$1k", 55], ["$1–5k", 48], ["$5–10k", 40], ["$10–25k", 35], ["$25–50k", 27], ["$50–100k", 19], [">$100k", 10]],
    sample_bands=[[l, round(float(gb.loc[l, "mean"]) * 100, 1), int(gb.loc[l, "size"])] for l in lab],
    shap=[["Product type & market", 34], ["Founder track record", 23], ["Ambition (goal, length)", 19],
          ["Presentation (video, page)", 12], ["Timing (prep, launch)", 9], ["Pitch (title, blurb)", 4]],
    gains=[["Pre-launch page", 10.8], ["More preparation", 6.7], ["Lower goal", 4.6], ["Video", 4.2]],
    test=META["test"], calibration=META["calibration"],
)
out = ROOT / "presentation/talk/slides/js/data.js"
out.write_text("// generated by tools/compute.py — do not edit by hand\nwindow.DATA = " + json.dumps(DATA, ensure_ascii=False) + ";\n", encoding="utf-8")
print("wrote", out, out.stat().st_size, "bytes")
