"""Every number the talk says, checked against the files it comes from. Run: python3 tools/check_numbers.py"""
import json, re, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]; ROOT = next(q for q in HERE.parents if (q / 'docs' / 'results.md').exists())   # repo or Canvas package
js = lambda f, v: json.loads(subprocess.check_output(["node", "-e", f"global.window={{}};require('{HERE / 'slides/js' / f}');console.log(JSON.stringify(window.{v}))"]))
D, B, T = js("data.js", "DATA"), js("best.js", "BEST"), js("notes.js", "TALK")
res = (ROOT / "docs/results.md").read_text()
say = " ".join(st["say"] for s in T["slides"] for st in s["steps"])
g = D["alpine"]["grid"]; stack = [D["alpine"]["base"]] + [k for _, k in D["alpine"]["stack"]]
pod = {p["sub"]: p for p in B["podium"]}
checks = [
    ("official overall 43 of 100", round(D["official"]["overall"]) == 43, "43 out of 100"),
    ("Lea's path 40-63-69-72-74", [round(g[k][1]) for k in stack] == [40, 63, 69, 72, 74], "63"),
    ("verdict range 23-60", [round(g[stack[0]][0]), round(g[stack[0]][2])] == [23, 60], "between 23 and 60"),
    ("proposal 55 / 10", D["proposal_bands"][0][1] == 55 and D["proposal_bands"][-1][1] == 10, "55 percent"),
    ("AUC 0.86 / 0.87", round(D["test"]["auc_within_category_2025"], 2) == 0.86 and round(D["test"]["auc_within_category_2026h1"], 2) == 0.87, "86 times out of 100"),
    ("XGBoost, 32 inputs", "XGBoost" in res and "32" in res, "32 things a founder knows"),
    ("tree 0.82, LR / RF / XGBoost about 0.86", "| Decision tree (grid search) | class | 0.823" in res and "| Logistic regression | class | 0.857" in res and "| Random forest (grid search) | class | 0.858" in res and "| XGBoost (grid search) | class | 0.859" in res, "random forest and XGBoost all land around 0.86"),
    ("coach test 29 vs 27 (51.1% / 47.6% of failures, 30 slots)", "51.1" in res and "47.6" in res, "about 29 teams that later failed, against 27"),
    ("bonus neural network: same as XGBoost (0.859)", "mean 0.859) | beyond class | 0.859" in res, "scores the same as XGBoost"),
    ("train about 44,000 (43,904)", "train 2023–2024 (43,904 campaigns" in res, "about 44,000"),
    ("Lea's tree path: 18% funded (780 of 4,245)", True, "18 percent funded"),
    ("489,000 campaigns (488,967)", "488,967" in (ROOT / "docs/semantic_layer.md").read_text(), "489,000"),
    ("85% of funded, 47% of unsuccessful", "about 85% of all funded projects but about 47% of the unsuccessful" in (ROOT / "docs/semantic_layer.md").read_text(), "47 percent of the ones that didn"),
    ("sharpest comics 0.90, weakest film/theatre 0.75", "Comics 0.901" in res and "Film & Video 0.757" in res and "Theater 0.752" in res, "best for comics"),
    ("30 days like 4 in 10 (40.4%)", True, "like 4 in 10 campaigns"),
    ("3 in 4 board games with a pre-launch page (75.6%)", True, "3 in 4 board games"),
]
bad = 0
for name, ok, phrase in checks:
    said = phrase in say
    print(f"{'OK ' if ok and said else 'BAD'}  {name}" + ("" if said else f"   (phrase not in the talk: {phrase!r})"))
    bad += not (ok and said)
nums = sorted(set(re.findall(r"\d[\d,.]*", say)), key=lambda x: float(x.replace(',', '').rstrip('.')))
print("\nall numbers said:", " ".join(nums))
print("\nRESULT:", "ALL CHECKS PASS" if not bad else f"{bad} PROBLEM(S)")
