"""The 'best idea for a first-timer' (slides 11-13 and backup): one good first-timer plan, scored in every
Kickstarter subcategory with the app's own model. Run from the repository root:
    python3 tools/best_idea.py   (from the talk's folder)
Writes presentation/story/slides/js/best.js (window.BEST) and prints the ranking.

The plan (reference): first campaign, Switzerland, goal $10,000, 21 days, 60 days of preparation, video and
pre-launch page, launch 16 March 2027. Title/blurb features are Alpine Trails' (same pitch everywhere); the
product-type text score is set to the median of real first-timer campaigns in that subcategory, so each
subcategory gets a typical product. Only subcategories with >= 150 first-timer campaigns in 2023-25.
Robustness: 12 variants (goal 5k/10k/20k x 21/30 days x two pitch texts), ranked by the cautious low end."""
import sys, json, datetime as dt
from pathlib import Path
import numpy as np, pandas as pd
ROOT = next(q for q in Path(__file__).resolve().parents if (q / 'app' / 'preprocess.py').exists())   # repo or Canvas package
sys.path.insert(0, str(ROOT / "app"))
import os; os.chdir(ROOT / "app")
import preprocess as P, advice as A

art, META, TEXT = P.load_artifacts(); adv = A.Advisor(art)
S = pd.read_parquet("models/similar.parquet"); ft = S[S.first_timer == 1]
cnt = ft.groupby("cat_id").size(); tsm = ft.groupby("cat_id").text_score.median()
band = ft[(ft.goal_usd >= 5000) & (ft.goal_usd <= 25000)].groupby("cat_id").success.agg(["mean", "size"])
ids = [int(c) for c, n in cnt.items() if n >= 150 and str(c) in META["categories"]]
NAME = lambda c: META["categories"][str(c)]["name"]
ALP = ("Alpine Trails: A Cooperative Hiking Board Game for 1–4 Players",
       "Plan your route, share your supplies and reach the summit together before the weather turns.")
GEN = ("Northbound", "Our first project, made in Switzerland with friends. Help us bring it to life.")

def score(goal, dur, text):
    rows = []
    for c in ids:
        X = P.campaign_features(dict(cat_id=c, country="CH", name=text[0], blurb=text[1], goal_usd=float(goal), duration_days=dur,
                                     launch_date=dt.date(2027, 3, 16), prep_days=60, has_video=1, prelaunch=1,
                                     prior_n=0, prior_funded=0, prior_cancelled=0, days_since_last=180), META, TEXT)
        X["text_score"] = tsm[c]; rows.append(X)
    X = pd.concat(rows, ignore_index=True); lo, hi = adv.chances(X)
    return lo, np.ravel(A.middle(lo, hi)), hi

lo, mid, hi = score(10000, 21, ALP)
ref = pd.DataFrame({"cat_id": ids, "name": [NAME(c) for c in ids], "parent": [META["categories"][str(c)]["parent"] for c in ids],
                    "low": lo * 100, "mid": mid * 100, "high": hi * 100,
                    "first_timers": [int(cnt[c]) for c in ids],
                    "emp_rate": [float(band["mean"].get(c, np.nan)) * 100 for c in ids], "emp_n": [int(band["size"].get(c, 0)) for c in ids]})
ref = ref.sort_values("mid", ascending=False).reset_index(drop=True); ref["rank"] = ref.index + 1
# robustness: rank by the low end in 12 variants
R = {}
for g in (5000, 10000, 20000):
    for d in (21, 30):
        for k, t in (("alpine", ALP), ("generic", GEN)):
            R[f"{g}/{d}/{k}"] = pd.Series(score(g, d, t)[0] * 100, index=[NAME(c) for c in ids])
R = pd.DataFrame(R); rk = R.rank(ascending=False)
rob = pd.DataFrame({"low_min": R.min(axis=1), "low_max": R.max(axis=1), "rank_best": rk.min(axis=1), "rank_worst": rk.max(axis=1)})
pd.set_option("display.width", 200)
print(ref.head(12).round(1).to_string(index=False)); print(ref.tail(3).round(1).to_string(index=False))
show = ["Country & Folk", "Shorts", "Hardware", "Tabletop Games", "Apps", "Web"]
print(rob.loc[show].round(1).to_string())
r = lambda n: ref[ref.name == n].iloc[0]
pick = lambda n, label: dict(label=label, sub=n, rank=int(r(n)["rank"]), mid=round(float(r(n)["mid"]), 1), low=round(float(r(n)["low"]), 1),
                             high=round(float(r(n)["high"]), 1), emp=round(float(r(n)["emp_rate"]), 1), emp_n=int(r(n)["emp_n"]),
                             rob=[round(float(rob.loc[n, "low_min"]), 1), round(float(rob.loc[n, "low_max"]), 1), int(rob.loc[n, "rank_best"]), int(rob.loc[n, "rank_worst"])])
BEST = dict(n=len(ids), plan="first campaign · Switzerland · goal $10,000 · 21 days · 60 days of preparation · video · pre-launch page",
            podium=[pick("Country & Folk", "a folk album"), pick("Shorts", "a short film"), pick("Hardware", "a hardware product"),
                    pick("Tabletop Games", "a board game"), pick("Apps", "an app"), pick("Web", "a website")],
            top=[[n, round(float(m), 1)] for n, m in zip(ref.name[:8], ref.mid[:8])])
out = Path(__file__).resolve().parents[1] / "slides/js/best.js"
out.write_text("window.BEST = " + json.dumps(BEST, ensure_ascii=False) + ";\n", encoding="utf-8")
print("wrote", out); print(json.dumps(BEST["podium"], indent=0)[:1500])
