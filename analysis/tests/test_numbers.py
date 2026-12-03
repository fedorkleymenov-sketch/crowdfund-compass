"""Compare the numbers of the redesigned app with the live version (final redesign, 03.12).
Usage: python test_numbers.py OLD_APP_PY NEW_APP_PY. Checks: coach table (every column both versions share),
check-up example (verdict, range, best move), the goal table and the similar-campaigns count."""
import sys, re
import pandas as pd
from streamlit.testing.v1 import AppTest

def run(app, page, old):
    at = AppTest.from_file(app, default_timeout=180)
    at.query_params["page"] = page
    at.run()
    assert not at.exception, [e.message for e in at.exception]
    return at

def text(at):
    t = " ".join(m.value for m in at.markdown if "<style" not in m.value) + " " + " ".join(c.value for c in at.caption)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t))

old_app, new_app = sys.argv[1], sys.argv[2]
ok = True
# 1. Coach view: the full result table
o = run(old_app, "Coach view", True).dataframe[0].value
n = run(new_app, "Coach view", False).dataframe[0].value
o = o.data if hasattr(o, "data") else o; n = n.data if hasattr(n, "data") else n
common = [c for c in o.columns if c in n.columns and c != "Coaching slot"]
same = o[common].reset_index(drop=True).astype(str).equals(n[common].reset_index(drop=True).astype(str))
print("Coach table identical on", len(common), "columns:", same); ok &= same
print(n[["Risk rank", "Campaign", "Verdict", "Middle estimate (%)", "Chance (low)", "Chance (high)", "Top fix"]].to_string(index=False))
# 2. Check-up example
t_old = text(run(old_app, "Check-up", True)); t_new = text(run(new_app, "Check-up", False))
a = re.findall(r"Lower value (\d+)% .*?Middle estimate (\d+)% .*?Upper value (\d+)%", t_old)[:1]
b = [(lo, mid, hi) for mid, lo, hi in re.findall(r"(\d+)% chance to reach your goal .*?range (\d+)%?–(\d+)%", t_new)][:1]
print("Check-up range     old", a, "new", b); ok &= bool(a) and a == b
a = re.findall(r"\b(Rethink|Adjust|Launch)\b", t_old)[:1]; b = re.findall(r"\b(Rethink|Adjust|Launch)\b", t_new)[:1]
print("Check-up verdict   old", a, "new", b); ok &= bool(a) and a == b
a = re.findall(r"middle estimate (\d+)% → (\d+)% \(about \+(\d+) points", t_old)[:1]
b = re.findall(r"Your plan (\d+)% With this change (\d+)% about \+(\d+) points", t_new)[:1]
print("Check-up best move old", a, "new", b); ok &= bool(a) and a == b
# 3. Goal recommendation and the chance at the minimum budget (old: own page; new: tab of Check-up)
t_goal = text(run(old_app, "Goal optimizer", True))
g_old = re.findall(r"Middle estimate (\d+)% \(between (\d+)% and (\d+)%\)", t_goal)[:1] + re.findall(r"\((\d+)% at your minimum budget\)", t_goal)[:1]
g_new = re.findall(r"Estimate (\d+)% \(range (\d+)–(\d+)%\)", t_new)[:1] + re.findall(r"minimum budget: (\d+)%", t_new)[:1]
print("Goal advice old", g_old, "\n            new", g_new); ok &= bool(g_old) and g_old == g_new
s_old = re.findall(r"(\d+) of 10 were funded", text(run(old_app, "Similar campaigns", True))); s_new = re.findall(r"(\d+) of 10 were funded", t_new)
print("Similar old", s_old, "new", s_new); ok &= bool(s_old) and s_old == s_new
print("ALL IDENTICAL" if ok else "DIFFERENCES FOUND"); sys.exit(0 if ok else 1)
