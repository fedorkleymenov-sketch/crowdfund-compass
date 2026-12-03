import re, io, traceback
import pandas as pd
from streamlit.testing.v1 import AppTest
APP="/home/claude/crowdfund-compass/app/app.py"
def new(page="Check-up"):
    at=AppTest.from_file(APP,default_timeout=180); at.query_params["page"]=page; at.run(); return at
def txt(at): return re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," "," ".join(m.value for m in at.markdown)+" "+" ".join(c.value for c in at.caption)))
def ni(at,label): return [w for w in at.number_input if w.label.startswith(label)][0]
def report(name, at):
    t=txt(at)
    whatif=re.findall(r"Your plan (\d+)% \(grey needle\) What-if version (\d+)%",t)
    ver=re.findall(r"\b(Rethink|Adjust|Launch)\b",t)[:1]
    pctv=re.findall(r"(\d+)% chance to reach",t)[:1]
    cap=[c.value for c in at.caption if "Move a control" in c.value or "points ·" in c.value]
    print(f"{name:38} exc={len(at.exception)} verdict={ver} pct={pctv} whatif={whatif[:1]} cap={cap[:1]} warn={[w.value[:60] for w in at.warning]}")
    for e in at.exception: print("   EXC:", e.message[:300])
# 1 odd goals
for g in [1234, 100, 9000, 15250, 4_999_999]:
    at=new(); ni(at,"Funding goal").set_value(g); at.run(); report(f"goal={g}",at)
# 2 min budget above goal
at=new(); ni(at,"Minimum budget").set_value(20000); at.run(); report("min budget 20000 > goal",at)
# 3 min budget = goal
at=new(); ni(at,"Minimum budget").set_value(15000); at.run(); report("min budget = goal",at)
# 4 experienced founder
at=new(); [t for t in at.toggle if t.label=="This is my first campaign"][0].set_value(False); at.run()
ni(at,"Earlier campaigns").set_value(5); at.run(); ni(at,"Of which funded").set_value(4); at.run(); report("founder 5 earlier, 4 funded",at)
# 5 prep days very high
at=new(); ni(at,"Days of preparation").set_value(1200); at.run(); report("prep 1200",at)
# 6 another category, no fix path
at=new(); at.selectbox[0].set_value("Technology"); at.run(); report("Technology/first cat",at)
# 7 each coach team -> open in check-up
for k in range(1,7):
    at=new("Coach view"); [b for b in at.button if b.key==f"open_{k}"][0].click().run(); report(f"coach open_{k}",at)
# 8 uploads: good, missing column, bad values
cv=new("Coach view")
import sys; sys.path.insert(0,"/home/claude/crowdfund-compass/app")
# 9 deep links and nav buttons
for p in ["Goal optimizer","Similar campaigns","Benchmarks","nonsense"]:
    at=new(p); print(f"deeplink {p:20} exc={len(at.exception)} disabled={[b.label for b in at.button if b.disabled]}")
at=new("Home")
for lab in ["🚀 Check-up","🧭 Coach view","🔍 How it works","🏠 Home"]:
    b=[x for x in at.button if x.label==lab]
    if b and not b[0].disabled: b[0].click().run()
    print(f"nav -> {lab:22} page={at.query_params.get('page')} exc={len(at.exception)}")
