#### Crowdfund Compass — pre-launch readiness check for Kickstarter campaigns
#### HSG, Business Analytics & Data Science Applications, Group 11
#### Structure follows the course template (app_v5_final.py): page config -> cached loaders -> header -> sections.
#### This file and ui.py only decide how results are SHOWN. All numbers come from the model files in models/.
#########################################################

from html import escape
import datetime as dt
import os
import numpy as np
import pandas as pd
import streamlit as st
import altair as alt

import hashlib
import importlib
import features, modeling
import preprocess as P
import advice as A
import ui
# Streamlit Cloud can keep old copies of our modules in memory after an update: always load the current ones,
# and tie the cached model to the code version, so a code change always builds a fresh Advisor.
for _m in (features, modeling, P, A, ui):
    importlib.reload(_m)
CODE_VERSION = hashlib.md5(b"".join(open(m.__file__, "rb").read() for m in (features, modeling, P, A))).hexdigest()

st.set_page_config(page_title="Crowdfund Compass", page_icon=os.path.join(P.HERE, "assets", "favicon.png"), layout="wide",
                   initial_sidebar_state="collapsed")
st.markdown(ui.CSS, unsafe_allow_html=True)
ui.chart_theme()


#### Load functions (cached, as in the course template)
#########################################################

@st.cache_resource(show_spinner="Loading the model…")
def load_model(code_version):
    art, meta, text = P.load_artifacts()
    return A.Advisor(art), meta, text

advisor, META, TEXT = load_model(CODE_VERSION)

@st.cache_data
def category_table():
    t = pd.DataFrame([{"cat_id": int(k), **v} for k, v in META["categories"].items()])
    return t.sort_values(["parent", "name"])

@st.cache_data(show_spinner="Loading past campaigns…")
def similar_table():
    return pd.read_parquet(os.path.join(P.HERE, "models", "similar.parquet"))

CATS = category_table()

LABELS = {
    "text_score": "the type of product (as described in title and blurb)", "cat_id": "the category", "parent_c": "the main category",
    "country_c": "the country", "log_goal_usd": "the size of the goal", "goal_ratio": "the goal compared with similar campaigns",
    "log_goal_per_day": "the goal per campaign day", "duration_days": "the campaign length", "goal_is_round": "a round-number goal",
    "launch_month": "the launch month", "launch_weekday": "the launch weekday", "holiday_window": "running over Christmas",
    "log_prep_days": "the preparation time", "creator_prior_rate": "the creator's share of earlier campaigns funded",
    "creator_prior_funded": "the number of earlier funded campaigns", "creator_prior_n": "the number of earlier campaigns",
    "first_timer": "being a first-time creator", "log_days_since_last": "the time since the last campaign",
    "has_video": "the campaign video", "prelaunch_activated": "the pre-launch page", "name_len": "the title length",
    "name_words": "the number of words in the title", "blurb_len": "the blurb length", "blurb_words": "the number of words in the blurb",
    "name_has_digit": "a number in the title", "name_has_symbol": "punctuation in the title", "blurb_flesch": "how easy the blurb is to read",
    "blurb_sentiment": "the tone of the blurb", "kw_exclaim": "an exclamation mark in the blurb", "kw_you": "addressing the reader ('you')",
    "kw_we": "speaking as 'we'", "kw_new_first": "words like 'new' or 'first'"}
LEVERS = {"Ambition": "goal and campaign length", "Timing": "preparation time and launch day",
          "Presentation": "pre-launch page and video", "Pitch": "length and form of title and blurb"}
AREA_OF = {"Goal": "Ambition", "Duration": "Ambition", "Launch day": "Timing", "Launch date": "Timing", "Preparation": "Timing",
           "Video": "Presentation", "Pre-launch page": "Presentation", "Title": "Pitch", "Blurb": "Pitch"}
COUNTRY_NAMES = {"US": "United States", "GB": "United Kingdom", "CA": "Canada", "AU": "Australia", "DE": "Germany", "FR": "France",
                 "IT": "Italy", "HK": "Hong Kong", "ES": "Spain", "MX": "Mexico", "NL": "Netherlands", "SE": "Sweden", "JP": "Japan",
                 "SG": "Singapore", "NZ": "New Zealand", "DK": "Denmark", "CH": "Switzerland", "PL": "Poland", "IE": "Ireland",
                 "BE": "Belgium", "AT": "Austria", "NO": "Norway", "GR": "Greece", "SI": "Slovenia", "LU": "Luxembourg"}
COUNTRY_CODES = {v.lower(): k for k, v in COUNTRY_NAMES.items()}
DEFAULT = {"parent": "Games", "cat_name": "Tabletop Games", "country": "CH",
           "name": "Alpine Trails: A Cooperative Hiking Board Game for 1–4 Players",
           "blurb": "Plan your route, share your supplies and reach the summit together before the weather turns.",
           "goal_usd": 15000.0, "min_budget_usd": 9000.0, "duration_days": 30, "launch_date": dt.date(2027, 1, 15),     # fixed, so the example gives the same result every day (slide 13)
           "prep_days": 30, "has_video": 1, "prelaunch": 0, "prior_n": 0, "prior_funded": 0, "prior_cancelled": 0, "days_since_last": 180}
RANGE_LABELS = ("The two ends are two estimates: one from our data, one adjusted to Kickstarter's official funding rate for the category "
                "(usually the lower one, because our data misses failed campaigns). Our estimate is halfway between the two; it was checked against one public figure only.")
TIP_CHANCE = "The range is wide because our data shows fewer than half of the unsuccessful campaigns. " + RANGE_LABELS
COACH_TEST = ("In a test on 2025 campaigns, re-weighted to Kickstarter's official mix, a coach who sees the riskiest "
              "30% reached about half of all failures, and about 95% of the flagged campaigns failed. A new cohort may differ.")
FOUNDER_CONTROL = "Less than half of the model's explanation comes from things a founder can change"


#### Helpers (logic unchanged from version 1)
#########################################################

def middle(low, high):
    """Middle of the chance range (on the odds scale). Checked on one public figure: tabletop games 2024, official 80%, middle 78%."""
    lg = lambda p: np.log(np.clip(p, 1e-4, 1 - 1e-4) / (1 - np.clip(p, 1e-4, 1 - 1e-4)))
    return float(1 / (1 + np.exp(-(lg(low) + lg(high)) / 2)))

def tree_path(x):
    """Follow the campaign through the small decision tree and describe each step in plain words."""
    t = META["tree"]; node = 0; steps = []
    while t["left"][node] != -1:
        f = t["features"][t["feature"][node]]; thr = t["threshold"][node]
        val = x[f]; val = -1 if pd.isna(val) else val
        go_left = val <= thr
        if f == "creator_prior_rate" and thr > 0.9:
            steps.append("Most, but not all, earlier campaigns funded" if go_left else "All earlier campaigns funded")
        elif f == "creator_prior_rate":
            steps.append("No strong track record yet" if go_left else "Strong track record: most earlier campaigns were funded")
        elif f == "prelaunch_activated":
            steps.append("No pre-launch page" if go_left else "Has a pre-launch page")
        elif f == "log_goal_usd":
            steps.append(f"Goal up to about ${10 ** thr:,.0f}" if go_left else f"Goal above about ${10 ** thr:,.0f}")
        elif f == "creator_prior_funded":
            steps.append(f"Up to {int(thr)} earlier funded campaigns" if go_left else f"More than {int(thr)} earlier funded campaigns")
        else:
            steps.append(f"{LABELS.get(f, f)} {'low' if go_left else 'high'}")
        node = t["left"][node] if go_left else t["right"][node]
    share = t["funded_share"][node]
    return steps, "lower" if share < 0.4 else "middle" if share < 0.75 else "higher"

def check(c):
    """Run the whole check for one campaign: features -> chance range -> areas -> fixes -> verdict."""
    X = P.campaign_features(c, META, TEXT)
    low, high = advisor.chances(X)
    ours, official = (float(v[0]) for v in advisor.estimates(X))
    areas = advisor.area_scores(X).iloc[0]
    every = advisor.fixes(X.iloc[0], min_budget_usd=c["min_budget_usd"], top=20, min_gain=-999)      # best option per lever, all levers
    fixes = [f for f in every if f["gain"] >= 2][:3]
    best = {}                                                                                        # best gain per area (points)
    for f in every:
        best[AREA_OF[f["lever"]]] = max(best.get(AREA_OF[f["lever"]], 0), f["gain"])
    return {"X": X, "area_best": best, "low": float(low[0]), "high": float(high[0]), "mid": middle(float(low[0]), float(high[0])), "areas": areas,
            "low_is_official": official <= ours,
            "fixes": fixes, "verdict": advisor.verdict(low[0], fixes), "shap": advisor.shap(X).iloc[0].sort_values()}

def shown_gain(f):
    """Gain as shown on the card: the difference of the two rounded middle estimates (40% -> 63% reads as +23)."""
    return round(f["mid"]) - round(f["mid_before"])

def gain_text(f):
    """The Adjust test uses the unrounded gain. When rounding would show 5 or more for a gain below the mark
    (69% -> 74% for a real +4.3), say so, so that a Launch card never seems to contradict its own verdict."""
    mark = META["verdict"]["adjust_gain"]
    if f["gain"] < mark <= shown_gain(f):
        return f"+{int(f['gain'] * 10) / 10:.1f} points before rounding, below the {mark:.0f}-point mark for Adjust"
    return f"about +{shown_gain(f)} points"

def step(n, title):
    st.markdown(f"<div class='cc-step'><span class='cc-num'>{n}</span><b>{title}</b></div>", unsafe_allow_html=True)

def campaign_inputs():
    """The input form in four numbered steps. Values are remembered when the user moves between pages."""
    d = st.session_state.get("campaign", DEFAULT)
    with st.container(border=True):
        step(1, "What are you making?")
        parents = sorted(CATS.parent.unique())
        parent = st.selectbox("Main category", parents, index=parents.index(d["parent"]))
        names = CATS[CATS.parent == parent].name.tolist()
        cat_name = st.selectbox("Category", names, index=names.index(d["cat_name"]) if d["cat_name"] in names else 0)
        name = st.text_input("Campaign title", d["name"], max_chars=85)
        blurb = st.text_area("Blurb (the one or two sentences under the title)", d["blurb"], max_chars=135, height=80)
    with st.container(border=True):
        step(2, "Money and timing")
        a, b = st.columns(2)
        goal = a.number_input("Funding goal (USD)", min_value=100, max_value=5_000_000, value=int(d["goal_usd"]), step=500)
        min_budget = b.number_input("Minimum budget (USD)", min_value=0, max_value=5_000_000, value=int(d["min_budget_usd"]), step=500,
                                    help="The least you need to deliver. A lower goal is never suggested below this amount.")
        duration = st.slider("Campaign length (days)", 5, 60, int(d["duration_days"]))
        a, b = st.columns(2)
        launch = a.date_input("Planned launch date", d["launch_date"])
        country_names = sorted(COUNTRY_NAMES.values())
        country = COUNTRY_CODES[b.selectbox("Country", country_names, index=country_names.index(COUNTRY_NAMES[d["country"]])).lower()]
    with st.container(border=True):
        step(3, "Preparation and presentation")
        prep = st.number_input("Days of preparation before launch", min_value=0, max_value=1500, value=int(d["prep_days"]),
                               help="From the day you started the project page to the launch.")
        a, b = st.columns(2)
        video = a.toggle("Campaign video", bool(d["has_video"]))
        prelaunch = b.toggle("Pre-launch page", bool(d["prelaunch"]), help="A 'notify me on launch' page opened before the campaign starts.")
    with st.container(border=True):
        step(4, "Your track record")
        first = st.toggle("This is my first campaign", d["prior_n"] == 0)
        prior_n = prior_funded = prior_cancelled = 0; since = d["days_since_last"]
        if not first:
            a, b = st.columns(2)
            prior_n = st.number_input("Earlier campaigns that have ended (all of them, cancelled ones included)", min_value=1, max_value=200, value=max(1, int(d["prior_n"])))
            a, b = st.columns(2)
            prior_funded = a.number_input("Of which funded", min_value=0, max_value=int(prior_n), value=min(int(d["prior_funded"]) if d["prior_n"] else 1, int(prior_n)))
            prior_cancelled = b.number_input("Of which cancelled or suspended", min_value=0, max_value=int(prior_n) - int(prior_funded),
                                             value=min(int(d.get("prior_cancelled", 0)), int(prior_n) - int(prior_funded)),
                                             help="They count as experience, but not in your funding rate, as in the model's training data.")
            since = st.number_input("Days since your last campaign ended", min_value=0, max_value=6000, value=int(d["days_since_last"]))
    if min_budget > goal:
        st.warning(f"Your minimum budget (${min_budget:,.0f}) is above your goal (${goal:,.0f}): a campaign funded at this goal would not cover it. "
                   "Raise the goal or check the budget. The check uses the goal as the minimum for now.")
    c = {"parent": parent, "cat_name": cat_name, "cat_id": int(CATS[(CATS.parent == parent) & (CATS.name == cat_name)].cat_id.iloc[0]),
         "country": country, "name": name, "blurb": blurb, "goal_usd": float(goal), "min_budget_usd": float(min(min_budget, goal)),
         "duration_days": duration, "launch_date": launch, "prep_days": prep, "has_video": int(video), "prelaunch": int(prelaunch),
         "prior_n": int(prior_n), "prior_funded": int(prior_funded), "prior_cancelled": int(prior_cancelled), "days_since_last": since}
    st.session_state["campaign"] = c
    return dict(c, launch_date=pd.Timestamp(launch))

def current_campaign():
    """On pages without the full form: the last campaign entered, with a compact summary and a way to edit it."""
    c = st.session_state.get("campaign", dict(DEFAULT, cat_id=int(CATS[(CATS.parent == "Games") & (CATS.name == "Tabletop Games")].cat_id.iloc[0])))
    st.markdown(f"<div class='cc-card'><span class='cc-eyebrow'>Your campaign</span><div class='cc-h' style='margin:.2rem 0'>{c['name']}</div>"
                f"<span class='cc-note'>{c['parent']} · {c['cat_name']} · {COUNTRY_NAMES[c['country']]} · goal ${c['goal_usd']:,.0f} · {c['duration_days']} days</span></div>",
                unsafe_allow_html=True)
    with st.expander("Edit the campaign"):
        c = campaign_inputs()
        return c
    return dict(c, launch_date=pd.Timestamp(c["launch_date"]))


#### Coach view: scoring a cohort (logic unchanged)
#########################################################

COHORT_COLUMNS = ["title", "blurb", "main_category", "category", "country", "goal_usd", "min_budget_usd", "duration_days", "launch_date",
                  "prep_days", "has_video", "prelaunch_page", "earlier_campaigns", "earlier_funded", "days_since_last"]
EXAMPLE_COHORT = pd.DataFrame([
    ["Alpine Trails: A Cooperative Hiking Board Game for 1–4 Players", "Plan your route, share your supplies and reach the summit together before the weather turns.", "Games", "Tabletop Games", "Switzerland", 15000, 9000, 30, "2027-01-15", 30, 1, 0, 0, 0, 180],   # same as the check-up example
    ["BudgetBuddy: the AI app that manages your money", "A mobile application platform empowering students to track spending.", "Technology", "Apps", "Switzerland", 60000, 40000, 45, "2027-02-10", 3, 0, 0, 0, 0, 0],
    ["Night Harbor #4: A 32-Page Noir Fantasy Comic", "Issue 4 of the indie graphic novel series. Variant covers and enamel pins.", "Comics", "Comic Books", "Germany", 3000, 2000, 21, "2027-02-16", 60, 1, 1, 4, 4, 200],
    ["Zürich Rooftop Honey", "Small batch honey from city bees, delivered to your door.", "Food", "Small Batch", "Switzerland", 8000, 5000, 30, "2027-03-01", 10, 1, 0, 0, 0, 0],
    ["The Lantern Keeper: An Illustrated Children's Book", "A hardcover picture book about a girl who lights the mountain paths.", "Publishing", "Children's Books", "Austria", 6000, 4000, 30, "2027-02-23", 45, 1, 1, 1, 1, 400],
    ["Docu: Voices of the Rhine", "A feature documentary about the people living along the river.", "Film & Video", "Documentary", "Switzerland", 25000, 15000, 40, "2027-03-09", 20, 1, 0, 1, 0, 700],
], columns=COHORT_COLUMNS).assign(earlier_cancelled=0)

def read_date(v):
    """A launch date from an uploaded file: ISO (2027-03-05) first, otherwise day first (05.03.2027 = 5 March, as written in Switzerland).
    Returns NaT when it is not a date."""
    for fmt in ("%Y-%m-%d", "%Y/%m/%d", "%d.%m.%Y", "%d/%m/%Y", "%d-%m-%Y", "%Y-%m-%d %H:%M:%S"):
        d = pd.to_datetime(str(v).strip(), format=fmt, errors="coerce")
        if not pd.isna(d):
            return d
    return pd.NaT

@st.cache_data(show_spinner="Scoring the cohort…")
def score_cohort(df, code_version=CODE_VERSION):
    """Match the uploaded columns to the expected ones and score every campaign (cached per file)."""
    df = df.rename(columns={col: col.strip().lower().replace(" ", "_") for col in df.columns})
    if "earlier_cancelled" not in df.columns:
        df["earlier_cancelled"] = 0                                          # optional column
    missing = [col for col in COHORT_COLUMNS if col not in df.columns]
    if missing:
        return None, {"n": len(df), "scored": 0, "problems": [f"These columns are missing: {', '.join(missing)}. Download the template to see the expected format."], "notes": []}
    rows, problems, notes = [], [], []
    lookup = {(r.parent.lower(), r["name"].lower()): r.cat_id for _, r in CATS.iterrows()}
    rules = {"goal_usd": (100, 5_000_000), "min_budget_usd": (0, 5_000_000), "duration_days": (5, 60), "prep_days": (0, 1500), "has_video": (0, 1),
             "prelaunch_page": (0, 1), "earlier_campaigns": (0, 200), "earlier_funded": (0, 200), "earlier_cancelled": (0, 200), "days_since_last": (0, 6000)}
    whole = ("has_video", "prelaunch_page", "earlier_campaigns", "earlier_funded", "earlier_cancelled")    # must be whole numbers
    for i, x in df.iterrows():
        bad = []                                         # check every field first, so the coach sees exactly what to fix
        for col, (lo_, hi_) in rules.items():
            v = pd.to_numeric(x[col], errors="coerce")
            if pd.isna(v): bad.append(f"{col} is empty or not a number")
            elif not lo_ <= v <= hi_: bad.append(f"{col} = {x[col]} is outside {lo_}–{hi_:,}")
            elif col in whole and v != int(v): bad.append(f"{col} = {x[col]} must be a whole number" + (" (0 or 1)" if hi_ == 1 else ""))
        if pd.isna(x.title) or not str(x.title).strip(): bad.append("title is empty")
        if pd.isna(read_date(x.launch_date)): bad.append("launch_date is not a date (use YYYY-MM-DD or DD.MM.YYYY)")
        if COUNTRY_CODES.get(str(x.country).strip().lower(), str(x.country).strip().upper()) not in COUNTRY_NAMES: bad.append(f"country '{x.country}' is not one of the 25 countries in our data")
        if (str(x.main_category).strip().lower(), str(x.category).strip().lower()) not in lookup: bad.append(f"category '{x.main_category} / {x.category}' not found")
        if bad:
            problems.append(f"Row {i + 1} ({str(x.title)[:40]}): " + "; ".join(bad)); continue
        if float(x.min_budget_usd) > float(x.goal_usd): notes.append(f"Row {i + 1}: min_budget_usd is above goal_usd, so the goal was used as the minimum budget")
        if float(x.earlier_funded) + float(x.earlier_cancelled) > float(x.earlier_campaigns):
            problems.append(f"Row {i + 1} ({str(x.title)[:40]}): earlier_funded + earlier_cancelled is above earlier_campaigns"); continue
        try:
            cat_id = lookup[(str(x.main_category).strip().lower(), str(x.category).strip().lower())]
            c = {"cat_id": cat_id, "country": COUNTRY_CODES.get(str(x.country).strip().lower(), str(x.country).strip().upper()), "name": str(x.title),
                 "blurb": "" if pd.isna(x.blurb) else str(x.blurb), "goal_usd": float(x.goal_usd), "min_budget_usd": float(min(x.min_budget_usd, x.goal_usd)),
                 "duration_days": float(x.duration_days), "launch_date": read_date(x.launch_date), "prep_days": float(x.prep_days), "has_video": int(x.has_video),
                 "prelaunch": int(x.prelaunch_page), "prior_n": int(x.earlier_campaigns), "prior_funded": int(x.earlier_funded), "prior_cancelled": int(x.earlier_cancelled),
                 "days_since_last": float(x.days_since_last)}
            r = check(c)
            rows.append({"Campaign": c["name"], "Middle estimate (%)": round(r["mid"] * 100), "Chance (low)": round(r["low"] * 100),
                         "Chance (high)": round(r["high"] * 100), "Weakest area": min(LEVERS, key=lambda a: r["areas"][a]),
                         "Top fix": r["fixes"][0]["change"] if r["fixes"] else "No single change stands out",
                         "Gain (points)": shown_gain(r["fixes"][0]) if r["fixes"] else 0,                                    # gain rounded as on the check-up card
                         "Gain before rounding": int(r["fixes"][0]["gain"] * 10) / 10 if r["fixes"] else 0.0,              # the number the Adjust test uses (5 or more = Adjust)
                         "Assessment": r["verdict"],
                         "Product type rarely funded": "yes" if r["areas"]["Market"] <= 15 else "", "_low": r["low"],
                         "_c": dict(c, parent=CATS.set_index("cat_id").parent[cat_id], cat_name=CATS.set_index("cat_id")["name"][cat_id],   # for "Open in Check-up"
                                    launch_date=read_date(x.launch_date).date(), duration_days=int(c["duration_days"]), prep_days=int(c["prep_days"]),
                                    days_since_last=int(c["days_since_last"]))})
        except Exception as e:
            problems.append(f"Row {i + 1} ({str(x.title)[:40]}): could not be scored ({type(e).__name__})")
    summary = {"n": len(df), "scored": len(rows), "problems": problems, "notes": notes}
    if not rows:
        return None, summary
    return pd.DataFrame(rows).sort_values("_low").reset_index(drop=True), summary


#### Go-deeper tabs of the check-up (computations unchanged, moved from their own pages)
#########################################################

def goal_tab(c):
    """Find your goal (was the Goal optimizer page). Computation unchanged."""
    X = P.campaign_features(c, META, TEXT)
    goals = np.unique(np.concatenate([np.round(np.geomspace(max(c["goal_usd"] * 0.2, 100), c["goal_usd"] * 3, 48), -1),
                                      [c["goal_usd"], max(c["min_budget_usd"], 100), c["goal_usd"] * 1.5]]))      # the three goals in the table are computed exactly
    goals = goals[goals >= 100]                                                                                     # $100 is the smallest goal the app scores
    V = pd.concat([X] * len(goals), ignore_index=True); d = np.log10(goals / c["goal_usd"])
    V["goal_usd"] = goals; V["log_goal_usd"] = np.log10(goals); V["goal_ratio"] = X.goal_ratio.iloc[0] + d; V["log_goal_per_day"] = X.log_goal_per_day.iloc[0] + d
    # goal_is_round stays at the plan's own value for every goal on the curve (26.11), so a lower goal never scores lower
    low, high = advisor.chances(V)
    curve = pd.DataFrame({"goal": goals, "low": low * 100, "high": high * 100, "mid": [middle(a, b) * 100 for a, b in zip(low, high)]})
    # The recommended goal and the table are what Check-up gives for that exact figure (round-number flag computed for it),
    # so a goal recommended here is never flagged as riskiest when the founder enters it in Check-up (26.11).
    E = V.copy(); E["goal_is_round"] = P.is_round(goals); elow, ehigh = advisor.chances(E)
    exact = pd.DataFrame({"goal": goals, "low": elow * 100, "high": ehigh * 100, "mid": [middle(a, b) * 100 for a, b in zip(elow, ehigh)]})
    cut = META["verdict"]["reference_cut"] * 100
    ok = exact[(exact.goal >= c["min_budget_usd"]) & (curve.low >= cut) & (exact.low >= cut)]
    here = exact.iloc[(exact.goal - c["goal_usd"]).abs().argmin()]
    rec = None if len(ok) == 0 else (here if ok.goal.max() >= c["goal_usd"] else ok.iloc[-1])
    x = alt.X("goal:Q", scale=alt.Scale(type="log", nice=False, domain=[float(goals.min()), float(goals.max())]), axis=alt.Axis(format="$~s", title="Funding goal (USD, log scale)"))
    tips = [alt.Tooltip("goal:Q", title="Goal", format="$,.0f"), alt.Tooltip("mid:Q", title="Estimate (%)", format=".0f"),
            alt.Tooltip("low:Q", title="Range from (%)", format=".0f"), alt.Tooltip("high:Q", title="Range to (%)", format=".0f")]
    base = alt.Chart(curve).encode(x=x)
    layers = [base.mark_area(color=ui.TEAL, opacity=0.16).encode(y=alt.Y("low:Q", title="Chance of reaching the goal (%)", scale=alt.Scale(domain=[0, 100])), y2="high:Q"),
              base.mark_line(color=ui.TEAL, strokeWidth=3).encode(y="mid:Q"),
              base.mark_circle(size=140, opacity=0).encode(y="mid:Q", tooltip=tips),
              alt.Chart(pd.DataFrame({"goal": [c["goal_usd"]], "t": ["your goal"]})).mark_rule(color=ui.NAVY, strokeWidth=1.5).encode(x="goal:Q"),
              alt.Chart(pd.DataFrame({"goal": [c["goal_usd"]], "y": [97], "t": ["your goal"]})).mark_text(align="left", dx=6, color=ui.NAVY, fontWeight=600).encode(x="goal:Q", y="y:Q", text="t:N")]
    if c["min_budget_usd"] > goals.min():
        layers += [alt.Chart(pd.DataFrame({"goal": [c["min_budget_usd"]]})).mark_rule(color=ui.AMBER, strokeDash=[4, 3]).encode(x="goal:Q"),
                   alt.Chart(pd.DataFrame({"goal": [c["min_budget_usd"]], "y": [90], "t": ["minimum budget"]})).mark_text(align="right", dx=-6, color=ui.AMBER, fontWeight=600).encode(x="goal:Q", y="y:Q", text="t:N")]
    if rec is not None:
        layers.append(alt.Chart(pd.DataFrame({"goal": [rec.goal], "mid": [curve.mid[curve.goal == rec.goal].iloc[0]]})).mark_point(size=260, filled=True, color=ui.GREEN, stroke="#fff", strokeWidth=3, opacity=1).encode(x="goal:Q", y="mid:Q"))
    left, right = st.columns([7, 4], gap="large")
    with left:
        st.markdown("<div class='cc-h'>How the chance changes with the goal</div>", unsafe_allow_html=True)
        st.altair_chart(alt.layer(*layers).properties(height=380), width='stretch')
        st.markdown("<span class='cc-note'>Line = our estimate. Shaded band = range. Green dot = recommended goal. "
                    "A pattern in past campaigns, not a cause: only the size of the goal changes along the line.</span>", unsafe_allow_html=True)
    with right:
        if rec is None:
            st.markdown(f"<div class='cc-card'><span class='cc-eyebrow'>Recommended goal</span><div class='cc-h' style='color:{ui.RED}'>None covers your budget</div>"
                        "<span class='cc-note'>Even the lowest goal that covers your budget stays among the riskiest. The goal is not the main problem.</span></div>", unsafe_allow_html=True)
        else:
            keep = rec.goal == here.goal
            atmin = exact.iloc[(exact.goal - c["min_budget_usd"]).abs().argmin()]
            why = (f" A goal at your minimum budget: {atmin.mid:.0f}%, but less money."
                   if keep and c["min_budget_usd"] < c["goal_usd"] * 0.98 else "")
            st.markdown(f"<div class='cc-next'><span class='cc-eyebrow'>Recommended goal</span><div class='big' style='font-size:1.7rem'>${(c['goal_usd'] if keep else rec.goal):,.0f}</div>"
                        f"<div class='sub'>{'Keep your goal.' if keep else 'The highest goal that stays out of the riskiest group.'} "
                        f"Estimate {rec.mid:.0f}% (range {rec.low:.0f}–{rec.high:.0f}%).{why}</div></div>", unsafe_allow_html=True)


def similar_tab(c):
    """Similar past campaigns (was its own page). Computation unchanged."""
    same_country = st.toggle("Only campaigns from the same country", False, key="sim_country")
    X = P.campaign_features(c, META, TEXT).iloc[0]
    S = similar_table(); sm = META["similar"]
    pool = S[S.parent_category == X.parent_category]
    if same_country:
        if (pool.country == c["country"]).sum() >= 20:
            pool = pool[pool.country == c["country"]]
        else:
            st.info(f"Fewer than 20 past {X.parent_category} campaigns from {COUNTRY_NAMES[c['country']]} in our data, so all countries are shown.")
    mine = {"log_goal_usd": X.log_goal_usd, "duration_days": X.duration_days, "log_prep_days": X.log_prep_days, "log_prior": np.log10(X.creator_prior_n + 1),
            "prelaunch_activated": X.prelaunch_activated, "has_video": X.has_video, "text_score": X.text_score, "first_timer": X.first_timer}
    dist = sum(((pool[f].values - mine[f]) / sm["std"][f]) ** 2 for f in sm["features"])      # distance on standardised values
    near = pool.iloc[np.argsort(dist)[:10]]
    funded = int(near.success.sum()); names = CATS.set_index("cat_id").name
    tip_sim = "Similar = same main category and closest on goal, length, preparation time, creator experience, video, pre-launch page and type of product."
    st.markdown(f"<div class='cc-card cc-fade'><span class='cc-eyebrow'>{ui.tip('Most similar past campaigns', tip_sim)}</span>"
                f"<div style='font-size:2rem;font-weight:800;color:{ui.INK};margin:.2rem 0'>{funded} of 10 were funded</div>"
                f"<span class='cc-note'>Our data misses many failed campaigns, so this count is on the optimistic side.</span></div>", unsafe_allow_html=True)
    cards = ""
    for _, r in near.iterrows():
        colr = ui.GREEN if r.success == 1 else ui.RED
        cards += (f"<div class='cc-mini cc-fade'><span class='cc-badge' style='background:{ui.SOFT[colr]};color:{colr};font-size:.75rem;padding:.15rem .6rem'>"
                  f"{'Funded' if r.success == 1 else 'Not funded'}</span><div style='font-weight:600;margin:.45rem 0 .25rem 0;line-height:1.3'>{r['name']}</div>"
                  f"<span class='cc-note'>{names.get(r.cat_id, '')} · {COUNTRY_NAMES.get(str(r.country), '')} · {int(r.launch_year)}<br>Goal ${r.goal_usd:,.0f}</span><br>"
                  f"<a href='https://www.kickstarter.com/discover/advanced?term={P.quote(r['name'])}' target='_blank'>Search on Kickstarter ↗</a></div>")
    st.markdown(f"<div class='cc-grid'>{cards}</div>", unsafe_allow_html=True)
    st.markdown(f"<p class='cc-note' style='margin-top:.9rem'>Drawn from {sm['n']:,} campaigns launched from 2023 to June 2026. Source: public Kickstarter listings "
                f"collected by Web Robots (webrobots.io/kickstarter-datasets). No creator names are stored.</p>", unsafe_allow_html=True)


#### Small display helpers (final redesign, 03.12): they only format numbers that check() already computed
#########################################################

def pct(p):
    """A chance between 0 and 1, shown as a whole percent."""
    return f"{p * 100:.0f}%"

def campaign_key(c):
    """A short fingerprint of the plan, so the what-if controls reset when the plan changes."""
    return hashlib.md5(repr(sorted((k, str(v)) for k, v in c.items())).encode()).hexdigest()[:8]

def what_if(c, r):
    """Live 'what if' controls: change a few settings and score that version with the same model as the check-up.
    Same idea as the course's Sharky app: input widgets -> model.predict on the new input."""
    k = campaign_key(c)
    lo_goal = int(max(100, c["min_budget_usd"]))
    hi_goal = int(max(c["goal_usd"] * 3, lo_goal + 1000))
    step_goal = 10 ** max(2, len(str(int(c["goal_usd"]))) - 3)
    with st.container(border=True, key="whatif_box"):
        st.markdown(f"<div id='try' style='scroll-margin-top:1rem'></div><span class='cc-eyebrow' style='color:#0F6E56'>{ui.icon('sliders', 15)} Try it yourself</span>"
                    "<div class='cc-h' style='margin-top:.2rem;font-size:1.2rem'>What if you changed your plan?</div>", unsafe_allow_html=True)
        a, b = st.columns(2)
        goal = a.slider("Funding goal (USD)", lo_goal, hi_goal, int(min(max(c["goal_usd"], lo_goal), hi_goal)), step=step_goal, key=f"wi_goal_{k}",
                        help="Never below your minimum budget.")
        duration = b.slider("Campaign length (days)", 5, 60, int(c["duration_days"]), key=f"wi_dur_{k}")
        prep = a.slider("Days of preparation", 0, int(max(365, c["prep_days"])), int(c["prep_days"]), key=f"wi_prep_{k}")
        with b:
            video = st.toggle("Campaign video", bool(c["has_video"]), key=f"wi_vid_{k}")
            prelaunch = st.toggle("Pre-launch page", bool(c["prelaunch"]), key=f"wi_pre_{k}")
        c2 = dict(c, goal_usd=float(goal), duration_days=duration, prep_days=prep, has_video=int(video), prelaunch=int(prelaunch))
        lo2, hi2 = advisor.chances(P.campaign_features(c2, META, TEXT))
        mid2 = middle(float(lo2[0]), float(hi2[0]))
        changed = (goal, duration, prep, int(video), int(prelaunch)) != (int(c["goal_usd"]), int(c["duration_days"]), int(c["prep_days"]), c["has_video"], c["prelaunch"])
        risky = float(lo2[0]) < META["verdict"]["reference_cut"]
        needle = ui.VERDICT["Rethink"] if risky else ui.TEAL
        st.markdown(f"<div class='cc-dial'>{ui.compass(mid2 * 100, float(lo2[0]) * 100, float(hi2[0]) * 100, needle, ghost=r['mid'] * 100, size=200)}"
                    f"<div class='cc-whatif'><span class='pctl'>Your plan</span> <b>{pct(r['mid'])}</b> <span class='pctl'>(grey needle)</span><br>"
                    f"<span class='pctl'>What-if version</span> <b style='font-size:1.6rem;color:{needle}'>{pct(mid2)}</b></div></div>", unsafe_allow_html=True)
        diff = round(mid2 * 100) - round(r["mid"] * 100)
        if not changed:
            st.caption("Move a control to compare.")
        else:
            st.caption(f"{'+' if diff >= 0 else ''}{diff} points · range {pct(float(lo2[0]))}–{pct(float(hi2[0]))}"
                       + (" · among the riskiest plans (Rethink)" if risky else ""))

def result_card(c, r):
    """A one-page summary to download (HTML, opens in any browser and prints to PDF)."""
    f = r["fixes"][0] if r["fixes"] else None
    move = (f"<p><b>Best next step:</b> {escape(f['change'])}<br>Estimate {f['mid_before']:.0f}% &rarr; {f['mid']:.0f}% ({gain_text(f)}). "
            "Campaigns that did this were funded more often.</p>") if f else "<p><b>Best next step:</b> no single change stands out.</p>"
    others = "".join(f"<li>{escape(x['change'])}: {x['mid_before']:.0f}% &rarr; {x['mid']:.0f}%</li>" for x in r["fixes"][1:])
    colour = ui.VERDICT[r["verdict"]]
    return f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Crowdfund Compass · {escape(c['name'])}</title>
<style>body{{font-family:-apple-system,'Segoe UI',Inter,sans-serif;max-width:680px;margin:40px auto;color:#0B1F33;line-height:1.5;padding:0 20px}}
.v{{display:inline-block;padding:4px 14px;border-radius:99px;font-weight:700;background:{ui.SOFT[colour]};color:{colour}}}
.n{{font-size:44px;font-weight:800;margin:6px 0}} small{{color:#5B6B7C}} .box{{border:1px solid #E4E8EE;border-radius:14px;padding:16px 20px;margin:14px 0}}</style></head><body>
<small>CROWDFUND COMPASS · PRE-LAUNCH CHECK · {dt.date.today():%d.%m.%Y}</small>
<h2>{escape(c['name'])}</h2><small>{escape(c['parent'])} · {escape(c['cat_name'])} · goal ${c['goal_usd']:,.0f} · {int(c['duration_days'])} days · launch {pd.Timestamp(c['launch_date']):%d.%m.%Y}</small>
<div class='box'><span class='v'>{r['verdict']}</span> <b>{ui.HEADLINE[r['verdict']]}</b>
<div class='n'>{pct(r['mid'])}</div><small>our estimate of the chance to reach the goal · range {pct(r['low'])}–{pct(r['high'])}</small></div>
<div class='box'>{move}{'<p><b>Also worth trying:</b></p><ul>' + others + '</ul>' if others else ''}</div>
<small>Patterns in past Kickstarter campaigns (489,000 collected, 2016–2026), not causes and not a promise. Kickstarter hides many failed campaigns,
so the chance is shown as a range. HSG · Business Analytics &amp; Data Science Applications · Group 11 · Kleymenov, Arcauz, Braun.</small></body></html>"""


def coach_map_chart(out, n_coach, height=320, compact=False):
    """The coach map: one dot per team. Left to right = chance to reach the goal (the app's estimate);
    bottom to top = how much the team's best single change is linked to (points). Colour = verdict, ring = coaching slot.
    A scatter plot as in the visualization lecture; all numbers come from the cohort table, nothing new is computed."""
    d = pd.DataFrame({"Team": out["Campaign"].astype(str).str.slice(0, 28), "Verdict": out["Verdict"],
                      "Chance (%)": pd.to_numeric(out["Middle estimate (%)"], errors="coerce"),
                      "Best move (points)": pd.to_numeric(out["Gain (points)"], errors="coerce").fillna(0),
                      "Best move": out["Top fix"], "Rank": out["Risk rank"], "Slot": np.where(out.index < n_coach, "coaching slot", "")})
    d["Label"] = "#" + d["Rank"].astype(str)   # the same number as in the ranked list below
    ymax = max(12.0, float(d["Best move (points)"].max()) + 4)
    base = alt.Chart(d).encode(
        x=alt.X("Chance (%):Q", scale=alt.Scale(domain=[0, 100]), title="Chance (%) →" if compact else "Chance to reach the goal (%) →"),
        y=alt.Y("Best move (points):Q", scale=alt.Scale(domain=[0, ymax]), title="Best move (points) →" if compact else "Gain linked to the best move (points) →"))
    line = alt.Chart(pd.DataFrame({"y": [META["verdict"]["adjust_gain"]]})).mark_rule(color="#B6C0CC", strokeDash=[4, 3]).encode(y="y:Q")
    line_lab = alt.Chart(pd.DataFrame({"y": [META["verdict"]["adjust_gain"]], "x": [99], "t": ["Adjust from +5 points"]})).mark_text(
        align="right", dy=-6, fontSize=10, color="#5B6B7C").encode(x="x:Q", y="y:Q", text="t:N")
    colour = alt.Color("Verdict:N", scale=alt.Scale(domain=list(ui.VERDICT), range=list(ui.VERDICT.values())),
                       legend=None if compact else alt.Legend(orient="top", title=None))
    tips = [alt.Tooltip("Rank:Q", title="Risk rank"), "Team:N", "Verdict:N", alt.Tooltip("Chance (%):Q", format=".0f"), "Best move:N",
            alt.Tooltip("Best move (points):Q", format=".0f")]
    ring = base.transform_filter(alt.datum.Slot == "coaching slot").mark_circle(size=620, fill=None, stroke=ui.NAVY, strokeWidth=2)
    dots = base.mark_circle(size=230, opacity=.95, stroke="white", strokeWidth=1.5).encode(color=colour, tooltip=tips)
    # labels to the right of each dot, so dots close in height (#2, #3) do not cover each other's label;
    # near the right edge (chance >= 85%) the label goes above the dot instead, so it is not cut off
    names = (base.transform_filter(alt.datum["Chance (%)"] < 85).mark_text(dx=13, align="left", fontSize=11, fontWeight="bold", color=ui.INK).encode(text="Label:N")
             + base.transform_filter(alt.datum["Chance (%)"] >= 85).mark_text(dy=-17, fontSize=11, fontWeight="bold", color=ui.INK).encode(text="Label:N"))
    layers = (ring + dots + names) if compact else (line + line_lab + ring + dots + names)
    chart = layers.properties(height=height)
    if compact:   # the small version on Home: no legend (the badges above say it), short axis titles
        chart = chart.configure_axis(titleFontSize=10, labelFontSize=9)
    return chart

def coach_map(out, n_coach):
    """The coach map in its box, as on the Coach view."""
    with st.container(border=True):
        st.markdown("<span class='cc-eyebrow'>Coach map</span><div class='cc-h' style='margin-top:.2rem'>Where each team stands</div>"
                    "<span class='cc-note'>Each dot is a team. Further right = better chance. Higher up = one change helps more. "
                    "Ringed dots get your coaching slots. #1 = riskiest, as in the list below; hover a dot for its name.</span>", unsafe_allow_html=True)
        st.altair_chart(coach_map_chart(out, n_coach), width="stretch")

def cohort_table(scored, n_coach):
    """The scored cohort as shown on the Coach view (rank, verdict, slot). Same steps as the Coach view, used on Home."""
    out = scored.copy()
    out.insert(0, "Risk rank", out.index + 1)
    out = out.drop(columns=["_c", "_low"])
    out["Coaching slot"] = np.where(out.index < n_coach, "yes", "")
    out["Verdict"] = out.pop("Assessment")
    return out


#### Header and navigation: four doors
#########################################################

PAGES = ["Home", "Check-up", "Coach view", "How it works"]
OLD = {"Goal optimizer": "Check-up", "Similar campaigns": "Check-up", "Benchmarks": "Check-up"}     # old deep links still work
NAV = {"Home": "Home", "Check-up": "Check-up", "Coach view": "Coach view", "How it works": "How it works"}
NAV_ICON = {"Home": ":material/home:", "Check-up": ":material/explore:", "Coach view": ":material/groups:", "How it works": ":material/info:"}
page = st.query_params.get("page", "Home")
page = OLD.get(page, page)
if page not in PAGES:
    page = "Home"

def go(target, campaign=None):
    if campaign is not None:
        st.session_state["campaign"] = campaign
    st.query_params["page"] = target

with st.container(horizontal=True, vertical_alignment="center", gap="small", key="topnav"):
    st.markdown(ui.header(), unsafe_allow_html=True, width="content")
    st.space("stretch")
    for target in PAGES:
        st.button(NAV[target], icon=NAV_ICON[target], on_click=go, args=(target,), disabled=page == target, key=f"nav_{target}", width="content")


#### Home
#########################################################

if page == "Home":
    st.markdown("""<div class='cc-hero cc-fade' style='padding:2.2rem 2.4rem'><span class='cc-eyebrow' style='color:#7FE3C4'>Pre-launch check for Kickstarter</span>
<h1>Know before you launch.</h1>
<p>On Kickstarter, a campaign that misses its goal gets nothing, and more than half of all campaigns miss it.
Crowdfund Compass checks a plan before it goes live and tells you what to change.</p></div>""", unsafe_allow_html=True)
    founder, coach = st.columns(2, gap="medium")
    # Left door: the founder, with the example campaign scored live by the same check() as the Check-up page
    with founder:
        st.markdown(ui.door("founder", "I'm a founder", "Check my campaign in two minutes: a clear verdict, my chance, and the one change that helps most."), unsafe_allow_html=True)
        ex = dict(DEFAULT, cat_id=int(CATS[(CATS.parent == DEFAULT["parent"]) & (CATS.name == DEFAULT["cat_name"])].cat_id.iloc[0]),
                  launch_date=pd.Timestamp(DEFAULT["launch_date"]))
        rx = check(ex)
        cx_ = ui.VERDICT[rx["verdict"]]
        move = (f"Best move: {escape(rx['fixes'][0]['change'])}, {rx['fixes'][0]['mid_before']:.0f}% → {rx['fixes'][0]['mid']:.0f}%"
                if rx["fixes"] else "Best move: no single change stands out")
        with st.container(border=True, key="home_ex_founder"):
            st.markdown(f"<span class='cc-eyebrow'>Live example · one campaign</span><div style='font-weight:700;margin:.15rem 0'>Alpine Trails, a board game from Zürich</div>"
                        f"<div class='cc-dial' style='margin-top:.9rem;justify-content:center;gap:1.6rem'>{ui.compass(rx['mid'] * 100, rx['low'] * 100, rx['high'] * 100, cx_, size=215)}"
                        f"<div>{ui.badge(rx['verdict'])}<div style='font-size:2rem;font-weight:800;color:{cx_};line-height:1.1;margin-top:.3rem'>{pct(rx['mid'])}</div>"
                        f"<span class='pctl'>chance to reach the goal</span></div></div>"
                        f"<div class='cc-note' style='text-align:center;margin-top:.9rem'>{move}</div>", unsafe_allow_html=True)
        st.button("Check my campaign →", type="primary", on_click=go, args=("Check-up", dict(DEFAULT)), width="stretch", key="home_example")
    # Right door: the coach, with the example cohort scored by the same score_cohort() as the Coach view
    with coach:
        st.markdown(ui.door("coach", "I'm a coach", "Rank a whole cohort and see who needs my time first, and what each team should fix."), unsafe_allow_html=True)
        sc, _ = score_cohort(EXAMPLE_COHORT, CODE_VERSION)
        n_home = int(round(len(sc) * META["verdict"]["default_capacity"]))
        cohort = cohort_table(sc, n_home)
        counts = cohort["Verdict"].value_counts()
        with st.container(border=True, key="home_ex_coach"):
            st.markdown(f"<span class='cc-eyebrow'>Live example · six teams, time for {n_home}</span>"
                        f"<div style='font-weight:600;margin:.15rem 0;font-size:.9rem'>"
                        + " ".join(f"{ui.badge(v)} {counts.get(v, 0)}" for v in ("Rethink", "Adjust", "Launch")) + "</div>", unsafe_allow_html=True)
            st.altair_chart(coach_map_chart(cohort, n_home, height=205, compact=True), width="stretch")
        st.button("Open Coach view →", type="primary", on_click=go, args=("Coach view",), width="stretch", key="door_coach")
    st.markdown("<div class='cc-h' style='margin-top:1.4rem'>How it works for you</div>"
                "<div class='cc-steps'><div><b>1 · Describe</b>Goal, timing, video, pre-launch page, your track record.</div>"
                "<div><b>2 · Get a verdict</b>"
                f"{ui.badge('Launch')} {ui.badge('Adjust')} {ui.badge('Rethink')}</div>"
                "<div><b>3 · Improve</b>See the one change linked to the biggest gain, and try your own.</div></div>", unsafe_allow_html=True)
    st.markdown("<span class='cc-note'>Built on 489,000 past Kickstarter campaigns. Patterns in past campaigns, not promises. "
                "HSG · Business Analytics & Data Science Applications · Group 11 · Kleymenov, Arcauz, Braun</span>", unsafe_allow_html=True)


#### Check-up: the founder's door
#########################################################

if page == "Check-up":
    left, right = st.columns([5, 6], gap="large")
    with left:
        st.markdown("<a class='cc-jump' href='#result'>See my result ↓</a>", unsafe_allow_html=True)
        c = campaign_inputs()
        st.markdown("<a class='cc-jump' href='#result'>See my result ↓</a>", unsafe_allow_html=True)
    r = check(c)
    colour = ui.VERDICT[r["verdict"]]
    explain = {"Launch": "No change stands out. Not a guarantee.",
               "Adjust": "One change is linked to a clearly higher chance.",
               "Rethink": "Among the riskiest plans. Talk to a coach first."}[r["verdict"]]
    with right:
        # Layer 1: verdict, one number, one action
        st.markdown(f"<div id='result' style='scroll-margin-top:1rem'></div><div class='cc-verdict cc-fade' style='border-top:5px solid {colour}'>"
                    f"<div class='head'>{ui.badge(r['verdict'])}<span class='cc-note'>{escape(c['name'] if len(c['name']) <= 48 else c['name'][:46].rstrip() + '…')}</span></div>"
                    f"<div class='title'>{ui.HEADLINE[r['verdict']]}</div><span class='cc-note'>{explain}</span>"
                    f"<div class='cc-dial'>{ui.compass(r['mid'] * 100, r['low'] * 100, r['high'] * 100, colour)}"
                    f"<div><span class='pct' style='color:{colour}'>{pct(r['mid'])}</span><br>"
                    f"<span class='pctl'>{ui.tip('chance to reach your goal', TIP_CHANCE)}</span><br>"
                    f"<span class='pctl'>range {pct(r['low'])}–{pct(r['high'])}</span></div></div></div>", unsafe_allow_html=True)
        if r["fixes"]:
            f = r["fixes"][0]
            groundwork = (" It stands for building an audience early." if f["lever"] in ("Pre-launch page", "Preparation") else "")
            st.markdown(f"<div class='cc-next cc-fade'><span class='cc-eyebrow'>Your best move</span><div class='big' style='font-size:1.35rem'>{escape(f['change'])}</div>"
                        f"{ui.before_after(f['mid_before'], f['mid'], 'Your plan', 'With this change')}"
                        f"<span class='cc-gain'>{gain_text(f)}</span>"
                        f"<div class='sub' style='margin-top:.5rem'>Funded campaigns did this more often.{groundwork}</div>"
                        f"<a class='cc-try' href='#try'>{ui.icon('sliders', 16, '#FFFFFF')} Try your own changes ↓</a></div>", unsafe_allow_html=True)
        else:
            st.markdown("<div class='cc-card cc-fade'><span class='cc-eyebrow'>Your best move</span><div class='cc-h'>No single change stands out</div>"
                        "<span class='cc-note'>None of the changes we test adds 2 points. Try your own below.</span></div>", unsafe_allow_html=True)
        what_if(c, r)
        if len(r["fixes"]) > 1:
            chips = "".join(f"<span class='cc-chip'><b>{escape(x['change'])}</b> · {x['mid_before']:.0f}% → {x['mid']:.0f}%</span>" for x in r["fixes"][1:])
            st.markdown(f"<span class='cc-eyebrow'>Also worth trying</span><div style='margin:.4rem 0 .6rem 0'>{chips}</div>", unsafe_allow_html=True)
        market = float(r["areas"]["Market"])
        if market <= 15:
            st.warning("**Is Kickstarter the right route?** Products like this (apps, software, restaurants, drinks) rarely get funded there, whatever the set-up.")
        # Layer 2: download (the what-if box sits right under the best move)
        st.download_button("⬇ Download my result card", result_card(c, r).encode("utf-8"), file_name="crowdfund_compass_result.html",
                           mime="text/html", width="stretch")
        # Layer 3: details, folded
        with st.expander("Why this result?"):
            def weak_note(area):
                """One line under a weak bar when no single change in that area helps much."""
                if float(r["areas"][area]) > 25: return ""
                g = r["area_best"].get(area, 0)
                if g < 2: return "Weak, but no single change here helps: it is the overall set-up."
                if g < 8: return f"Weak, and the best single change here adds only about {int(g)} points."
                return ""
            bars = "".join(ui.bar(a_, sub, float(r["areas"][a_]), weak_note(a_)) for a_, sub in LEVERS.items())
            st.markdown(f"<span class='cc-eyebrow'>What you can change</span><span class='cc-note'> · compared with recent campaigns, 50 = typical</span>"
                        f"<div style='margin-top:.6rem'>{bars}</div>", unsafe_allow_html=True)
            founder = ("<b>First campaign.</b> No track record yet, so preparation matters more." if c["prior_n"] == 0 else
                       f"<b>Track record:</b> {c['prior_funded']} of {c['prior_n'] - c.get('prior_cancelled', 0)} earlier campaigns that ended funded or not funded "
                       f"({ui.band(float(r['areas']['Founder']))[1]} compared with other creators).")
            product = f"<b>Product type:</b> campaigns for this kind of product have done {'well' if market > 60 else 'about average' if market > 25 else 'poorly'} on Kickstarter."
            st.markdown(f"<span class='cc-eyebrow'>What you cannot change before launch</span><div style='margin-top:.5rem'><span class='cc-chip'>{founder}</span>"
                        f"<span class='cc-chip'>{product}</span></div><span class='cc-note'>{FOUNDER_CONTROL}.</span>", unsafe_allow_html=True)
            up = r["shap"][r["shap"] > 0.03].sort_values(ascending=False).head(4); down = r["shap"][r["shap"] < -0.03].head(4)
            st.markdown("<div style='height:.4rem'></div><span class='cc-eyebrow'>What helps and what holds you back</span>", unsafe_allow_html=True)
            a, b = st.columns(2)
            a.markdown("**Helps your chances**\n\n" + ("\n".join(f"- {LABELS.get(k, k).capitalize()}" for k in up.index) or "- Nothing stands out"))
            b.markdown("**Holds your chances back**\n\n" + ("\n".join(f"- {LABELS.get(k, k).capitalize()}" for k in down.index) or "- Nothing stands out"))
            steps, level = tree_path(r["X"].iloc[0])
            st.markdown("**In three steps:** " + " → ".join(steps) + f" → campaigns on this path had a **{level}** funding rate.")
            st.caption("Patterns in past campaigns, not causes. One change is tried at a time, never a goal below your minimum budget.")
    # Go deeper: the former Goal optimizer and Similar campaigns pages (Benchmarks removed 03.12: it did not help a decision)
    st.markdown("<div class='cc-h' style='margin-top:1.4rem;font-size:1.2rem'>Go deeper</div>", unsafe_allow_html=True)
    t1, t2 = st.tabs([":material/flag: Find your goal", ":material/travel_explore: Similar past campaigns"])
    with t1:
        goal_tab(c)
    with t2:
        similar_tab(c)


#### Coach view: the coach's door
#########################################################

def read_upload(f):
    """Read an uploaded CSV; comma or semicolon (Excel in Switzerland often saves with ';'). None if it is empty or unreadable."""
    try:
        f.seek(0)
        d = pd.read_csv(f, sep=None, engine="python")
        return d if len(d) > 0 and len(d.columns) > 1 else None
    except Exception:
        return None


if page == "Coach view":
    st.markdown("<div class='cc-h' style='font-size:1.5rem'>Who needs your time first?</div><span class='cc-note'>Upload one row per team. "
                "Teams are ranked from riskiest to safest, and the riskiest get your coaching slots.</span>", unsafe_allow_html=True)
    a, b = st.columns([3, 2], gap="large")
    uploaded = a.file_uploader("Your cohort (CSV file)", type="csv")
    b.download_button("Download the CSV template", EXAMPLE_COHORT.to_csv(index=False).encode("utf-8"), file_name="cohort_template.csv", width="stretch")
    data = read_upload(uploaded) if uploaded is not None else EXAMPLE_COHORT
    if data is None:
        st.error("This file could not be read as a table (empty, or not a CSV). Download the template, fill in one row per team and upload it again.")
        st.stop()
    if uploaded is None:
        b.caption("No file yet: showing an example cohort of 6 teams.")
    scored, message = score_cohort(data, CODE_VERSION)
    if message["problems"]:
        st.warning(f"**{message['scored']} of {message['n']} rows scored.** Fix these rows in your file and upload it again:\n\n" + "\n".join(f"- {p}" for p in message["problems"]))
    elif uploaded is not None:
        st.success(f"All {message['n']} rows scored.")
    if message["notes"]:
        st.info("Adjusted values:\n\n" + "\n".join(f"- {p}" for p in message["notes"]))
    if scored is None:
        st.error("No row could be scored. Download the template to see the expected format.")
    else:
        out = scored.copy()
        n_default = int(round(len(out) * META["verdict"]["default_capacity"]))
        n_coach = st.slider("How many teams can you coach?", 0, len(out), n_default, key=f"cap_{len(out)}",
                            help=f"The riskiest teams get a slot, up to this number (default: {META['verdict']['default_capacity'] * 100:.0f}% of the cohort). "
                                 "It never changes a team's verdict.")
        out.insert(0, "Risk rank", out.index + 1)
        campaigns = out.pop("_c"); out = out.drop(columns="_low")
        out["Coaching slot"] = np.where(out.index < n_coach, "yes", "")      # the assessment of each campaign does not depend on the slider
        out["Verdict"] = out.pop("Assessment")
        counts = out["Verdict"].value_counts()
        summary = " ".join(f"<span>{ui.badge(v)} {counts.get(v, 0)}</span>" for v in ("Rethink", "Adjust", "Launch"))
        st.markdown(f"<div class='cc-counts' style='margin:.4rem 0 .8rem 0'>{summary}</div>", unsafe_allow_html=True)
        coach_map(out, n_coach)
        cutoff = f"<div class='cc-cutoff'>Your capacity: {n_coach} {'team' if n_coach == 1 else 'teams'} · above this line = coaching slot</div>"
        if n_coach == 0:
            st.markdown(cutoff, unsafe_allow_html=True)
        for i, row in out.iterrows():
            rank = row["Risk rank"]
            slot = ui.icon("slot", 15) + " " if rank <= n_coach else ""
            st.markdown(
                f"<div class='cc-queue-row'><b>{slot}#{rank}</b><strong>{escape(row['Campaign'])}</strong>"
                f"{ui.badge(row['Verdict'])}<span>{row['Middle estimate (%)']}%</span>"
                f"<span class='cc-queue-fix'>{escape(row['Top fix'])}</span></div>",
                unsafe_allow_html=True,
            )
            with st.expander(f"#{rank} · details"):
                d1, d2 = st.columns([3, 2])
                d1.markdown(f"**Weakest area:** {row['Weakest area']}  \n**Best move:** {row['Top fix']}"
                            + (f" (about +{row['Gain (points)']} points)" if row['Gain (points)'] else "")
                            + f"  \n**Chance:** about {row['Middle estimate (%)']}% · range {row['Chance (low)']}–{row['Chance (high)']}%"
                            + ("  \n**Note:** this type of product is rarely funded on Kickstarter." if row["Product type rarely funded"] else ""))
                d2.button("Open in Check-up →", key=f"open_{rank}", on_click=go, args=("Check-up", campaigns.iloc[i]), width="stretch")
            if rank == n_coach:
                st.markdown(cutoff, unsafe_allow_html=True)
        st.caption("Ranked by risk: the cautious end of each team's range. The % is our estimate of the chance to reach the goal.")
        with st.expander("Full table and download", expanded=False):
            tint = {v: ui.SOFT[c] for v, c in ui.VERDICT.items()}
            st.dataframe(out.style.apply(lambda row: [f"background-color: {tint[row.Verdict]}" if col == "Verdict" else "" for col in out.columns], axis=1),
                         hide_index=True, width='stretch')
            st.download_button("Download the result as CSV", out.to_csv(index=False).encode("utf-8"), file_name="cohort_result.csv")


#### How it works: everything a prof or a curious user wants to check
#########################################################

if page == "How it works":
    T = META["test"]
    pairs = round(T["auc_within_category_2025"] * 100)
    st.markdown("<div class='cc-h' style='font-size:1.6rem;margin-bottom:.1rem'>How it works</div>"
                "<span class='cc-note' style='font-size:1rem'>We studied 489,000 past Kickstarter campaigns to learn what funded ones did differently.</span>",
                unsafe_allow_html=True)
    # 1. The idea in four icons
    st.markdown(f"""<div class='cc-flow cc-fade'>
<div>{ui.icon_badge('data')}<br><b>489,000 past campaigns</b></div>
<div>{ui.icon_badge('inputs')}<br><b>32 things known before launch</b></div>
<div>{ui.icon_badge('model')}<br><b>A model learns the patterns</b></div>
<div>{ui.icon_badge('compass')}<br><b>Your verdict and best move</b></div></div>""", unsafe_allow_html=True)
    # 2. Can you trust it? Three numbers, one line each
    st.markdown("<div class='cc-h' style='margin-top:1.3rem'>Can you trust it?</div>", unsafe_allow_html=True)
    st.markdown(f"""<div class='cc-big3 cc-fade'>
<div><div class='n'>{pairs} / 100</div><div class='t'>times it ranks a funded campaign above a failed one of the same kind</div></div>
<div><div class='n'>29 vs 27</div><div class='t'>per 100 teams with 30 coaching slots: teams that missed their goal, found by the model vs. a paper scorecard</div></div>
<div><div class='n'>39,500</div><div class='t'>campaigns from 2025–26 it had never seen, used as the test</div></div></div>""", unsafe_allow_html=True)
    # 3. The three verdicts, one line each
    st.markdown("<div class='cc-h' style='margin-top:1.3rem'>What the verdict means</div>"
                f"<div class='cc-verdicts'><div>{ui.badge('Launch')}<span>No change stands out. Go, but it is not a guarantee.</span></div>"
                f"<div>{ui.badge('Adjust')}<span>One change is linked to at least {META['verdict']['adjust_gain']:.0f} more points.</span></div>"
                f"<div>{ui.badge('Rethink')}<span>Among the riskiest plans. Talk to a coach first.</span></div></div>", unsafe_allow_html=True)
    # 4. Keep in mind: three one-liners
    st.markdown("<div class='cc-h' style='margin-top:1.3rem'>Keep in mind</div>"
                f"<div class='cc-keep'><div>{ui.icon('pattern', 18)} <b>Patterns, not causes.</b> It shows what funded campaigns did, not what makes them succeed.</div>"
                f"<div>{ui.icon('range', 18)} <b>The ranking is solid, the % is rough.</b> That is why you see a range.</div>"
                f"<div>{ui.icon('hidden', 18)} <b>Many failed campaigns are hidden.</b> Our data misses about half of them.</div></div>", unsafe_allow_html=True)
    # 5. Everything else, folded: for profs and the curious
    st.markdown("<div style='height:1rem'></div>", unsafe_allow_html=True)
    with st.expander(":material/science: For the curious: test results, calibration, limits and methods"):
        st.markdown(f"""<div class='cc-proof'>
<div><div class='n'>{T['auc_within_category_2025']:.2f}</div><div class='t'><b>AUC within category</b>, 2025 test ({T['auc_within_category_2026h1']:.2f} on Jan–Jun 2026). Above 0.85 = high on the course's scale.</div></div>
<div><div class='n'>{T['accuracy_2025'] * 100:.0f}%</div><div class='t'><b>Accuracy</b> on 2025, against 71% for always saying "funded".</div></div>
<div><div class='n'>51.1% / 44.5%</div><div class='t'><b>Failures reached</b> with 30% capacity: model vs best category rule (one-page scorecard 47.6%). Re-weighted 2025 test.</div></div>
<div><div class='n'>85% / 47%</div><div class='t'><b>Coverage</b> of funded / unsuccessful Kickstarter campaigns in our data.</div></div></div>""",
                    unsafe_allow_html=True)
        a, b = st.columns(2, gap="large")
        with a:
            cal = pd.concat([pd.DataFrame(META["calibration"]["before"], columns=["x", "y"]).assign(s="before correction"),
                             pd.DataFrame(META["calibration"]["after"], columns=["x", "y"]).assign(s="after correction")])
            diag = alt.Chart(pd.DataFrame({"x": [0, 100], "y": [0, 100]})).mark_line(color="#B6C0CC", strokeDash=[4, 3]).encode(x="x:Q", y="y:Q")
            lines = alt.Chart(cal).mark_line(point=True, strokeWidth=2.5).encode(
                x=alt.X("x:Q", title="Predicted chance (%)", scale=alt.Scale(domain=[0, 100])), y=alt.Y("y:Q", title="Actually funded (%)", scale=alt.Scale(domain=[0, 100])),
                color=alt.Color("s:N", scale=alt.Scale(domain=["after correction", "before correction"], range=[ui.TEAL, "#B6C0CC"]), legend=alt.Legend(title=None, orient="top-left")),
                tooltip=[alt.Tooltip("s:N", title=" "), alt.Tooltip("x:Q", title="Predicted (%)", format=".0f"), alt.Tooltip("y:Q", title="Funded (%)", format=".0f")])
            st.markdown("<span class='cc-eyebrow'>When we say 70%, is it 70%?</span>", unsafe_allow_html=True)
            st.altair_chart((diag + lines).properties(height=260), width='stretch')
            st.caption("After correction, within 5 points of what happened in 2025, in our data (dashed line = perfect).")
        with b:
            st.markdown(f"**The range.** {RANGE_LABELS}\n\n"
                        f"**The verdict rule.** Rethink: lower end of the range below {META['verdict']['reference_cut'] * 100:.1f}%. "
                        f"Adjust: one change adds at least {META['verdict']['adjust_gain']:.0f} points to the estimate. Launch: otherwise.\n\n"
                        f"**Coaching slots** go to the riskiest teams by rank, up to the coach's capacity (default {META['verdict']['default_capacity'] * 100:.0f}%). "
                        f"They never change a verdict. {COACH_TEST}")
        st.markdown("**Limits**\n"
                    "- We hold about 85% of all funded campaigns but about 47% of the unsuccessful ones (failed, cancelled or suspended). The model compares funded with failed campaigns; cancelled ones are left out.\n"
                    "- The estimate (middle of the range) was checked on one public figure: 80% official for tabletop games in 2024, 78% here.\n"
                    f"- {FOUNDER_CONTROL}: product type and track record explain 57% of the model's explanation; goal, timing, presentation and pitch 43%.\n"
                    "- We measured who gets flagged, not how much coaching helps.\n"
                    "- Funding is a market test, not proof that the company will survive.\n"
                    "- Data up to November 2026; the model should be retrained as Kickstarter changes.")
        st.markdown("""**Methods: from class and beyond**

| Step | Method | Where it comes from |
|---|---|---|
| Prediction | XGBoost (gradient boosting), compared with a decision tree and a random forest | BADS: Trees, Forests and Ensembles |
| Comparison model | Logistic regression | DSF (Data Science Fundamentals) |
| Tuning and testing | Grid search with cross-validation, confusion matrix, precision, recall, ROC-AUC | BADS (and DSF) |
| Testing on the future | Time-ordered split, walk-forward test, only inputs known before launch | BADS: VibeCoding ML; DSF: time-series cross-validation |
| Explanation path | Decision tree, depth 3, shown as a path | BADS |
| Product-type score | TF-IDF of title and blurb + logistic regression, fed into the main model | Beyond class |
| Goal rule | The model may only learn that a higher goal lowers the chance | Beyond class |
| Chance range | Calibration (Platt scaling) and adjustment to official rates | Beyond class |
| Area bars and "why" | SHAP values | Beyond class |
| What to change / what if | Score the same plan with one setting changed | Beyond class (uses the model like any prediction) |
| Similar campaigns | Nearest neighbours | Beyond class |
| The app | Streamlit, saved model, caching, upload and download, deployed from GitHub | BADS: Building Data Products |
""")
        st.caption("AI use: code and analysis were developed with Claude (Anthropic) in November–December 2026 and reviewed by the team. "
                   "Official rates: Kickstarter stats page, last updated 1 January 2026. Data: Web Robots (webrobots.io/kickstarter-datasets).")
