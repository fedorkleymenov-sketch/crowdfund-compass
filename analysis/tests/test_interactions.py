"""Interaction checks (03.12): what-if equals best move, example buttons, Coach -> Check-up, capacity never changes verdicts."""
from streamlit.testing.v1 import AppTest
import re
APP="/home/claude/crowdfund-compass/app/app.py"
def txt(at): return re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," "," ".join(m.value for m in at.markdown)+" "+" ".join(c.value for c in at.caption)))
# 1 what-if: switch on pre-launch page -> should equal the best-move value 63%
at=AppTest.from_file(APP,default_timeout=180); at.query_params["page"]="Check-up"; at.run()
t=[x for x in at.toggle if x.label=="Pre-launch page" and x.key and x.key.startswith("wi_")][0]
t.set_value(True).run()
m=re.findall(r"Your plan (\d+)% \(grey needle\) With your changes (\d+)%", txt(at)); print("what-if pre-launch:", m, [c.value for c in at.caption if "than your plan" in c.value])
assert m and m[0]==("40","63"), m
# 2 home example buttons
at=AppTest.from_file(APP,default_timeout=180); at.run()
print("home buttons:", [b.label for b in at.button])
[b for b in at.button if b.key == "home_example"][0].click().run()
print("after Alpine click page:", at.query_params.get("page"), "exceptions", len(at.exception))
# 3 coach -> open in check-up for #1 BudgetBuddy
at=AppTest.from_file(APP,default_timeout=180); at.query_params["page"]="Coach view"; at.run()
[b for b in at.button if b.key=="open_1"][0].click().run()
print("after open_1 page:", at.query_params.get("page"), "exceptions", len(at.exception))
t=txt(at); print("verdict shown:", re.findall(r"\b(Rethink|Adjust|Launch)\b",t)[:1], "title has BudgetBuddy:", "BudgetBuddy" in t, "pct:", re.findall(r"(\d+)% our estimate",t)[:1])
# 4 capacity slider changes slots, not verdicts
at=AppTest.from_file(APP,default_timeout=180); at.query_params["page"]="Coach view"; at.run()
v1=list(at.dataframe[0].value.data["Verdict"]) if hasattr(at.dataframe[0].value,"data") else list(at.dataframe[0].value["Verdict"])
at.slider[0].set_value(4).run()
df=at.dataframe[0].value; df=df.data if hasattr(df,"data") else df
print("slots:", list(df["Coaching slot"]), "verdicts same:", list(df["Verdict"])==v1)
