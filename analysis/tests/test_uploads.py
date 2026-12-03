import warnings, logging; warnings.filterwarnings("ignore"); logging.disable(logging.CRITICAL)
import sys; sys.path.insert(0, "/home/claude/crowdfund-compass/app")
import pandas as pd, numpy as np
ns = {"__file__": "/home/claude/crowdfund-compass/app/app.py", "__name__": "bare"}
exec(open(ns["__file__"]).read(), ns)
sc, EX, CV = ns["score_cohort"], ns["EXAMPLE_COHORT"], ns["CODE_VERSION"]
def show(name, df):
    out, msg = sc(df, CV)
    print(f"{name:34} scored={msg['scored']}/{msg['n']} problems={msg['problems'][:2]} notes={msg['notes'][:1]}")
    return out
show("example", EX)
d = EX.copy(); d.columns = [c.upper().replace("_", " ") for c in d.columns]; show("uppercase + spaces headers", d)
show("missing column", EX.drop(columns=["prep_days"]))
d = EX.copy().astype(object); d.loc[0, "goal_usd"] = "abc"; d.loc[1, "has_video"] = 0.5; d.loc[2, "country"] = "Atlantis"; show("bad values", d)
d = EX.copy().astype(object); d.loc[0, "min_budget_usd"] = 99999; show("min budget above goal", d)
d = EX.copy(); d.loc[0, "launch_date"] = "15.01.2027"; show("date dd.mm.yyyy", d)
d = EX.copy(); d.loc[0, "category"] = "tabletop games"; d.loc[0, "main_category"] = " games "; show("lowercase category, spaces", d)
d = EX.copy().astype(object); d.loc[0, "blurb"] = np.nan; show("empty blurb", d)
d = EX.copy().drop(columns=["earlier_cancelled"]); show("no earlier_cancelled column", d)
d = pd.read_csv(__import__("io").StringIO(EX.to_csv(index=False))); out = show("round-trip through CSV (as upload)", d)
print("open-in-check-up dicts:", [ (c["parent"], c["cat_name"], type(c["launch_date"]).__name__) for c in out["_c"]][:3])
one = show("single row", EX.head(1))
for v in ["2027-03-05", "05.03.2027", "5.3.2027", "15.01.2027", "2027/03/05", "05/03/2027", "2027-03-05 00:00:00", "hello", "31.02.2027"]:
    print(f"read_date({v!r:14}) ->", ns["read_date"](v))
d = EX.copy(); d.loc[0, "launch_date"] = "15.01.2027"; out2 = sc(d, CV)[0]
print("15.01.2027 row scores like ISO:", out2.drop(columns=["_c"]).astype(str).equals(sc(EX, CV)[0].drop(columns=["_c"]).astype(str)))
