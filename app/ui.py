"""ui.py — Crowdfund Compass: the visual layer (styles and small HTML components).
Nothing here computes a number. It only decides how numbers from the model are shown."""
from html import escape
import altair as alt

NAVY, TEAL, TEAL_SOFT, INK, MUTED, LINE, BG = "#0B1F33", "#0F6E56", "#E7F4EF", "#0B1F33", "#5B6B7C", "#E4E8EE", "#F7F8FA"
GREEN, AMBER, RED = "#15803D", "#B45309", "#B91C1C"                  # strong / to improve / weak (colour only with meaning)
SOFT = {GREEN: "#E8F5EC", AMBER: "#FDF1DC", RED: "#FCE9E7"}
VERDICT = {"Launch": GREEN, "Adjust": AMBER, "Rethink": RED}

LOGO = ("<svg width='{s}' height='{s}' viewBox='0 0 64 64' aria-hidden='true'><circle cx='32' cy='32' r='30' fill='#0B1F33'/>"
        "<circle cx='32' cy='32' r='23' fill='none' stroke='#fff' stroke-opacity='.3' stroke-width='2'/>"
        "<polygon points='48,16 27,27 37,37' fill='#3FCFA4'/><polygon points='16,48 27,27 37,37' fill='#fff'/></svg>")

CSS = f"""
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
html, body, .stApp, .stApp p, .stApp div, .stApp label, .stApp li, .stApp a, .stApp h1, .stApp h2, .stApp h3, .stApp h4, .stApp td, .stApp th,
.stApp span:not([data-testid*="Icon"]):not([data-testid*="icon"]):not([class*="material"]), button, input, textarea, select {{font-family: 'Inter', -apple-system, 'Segoe UI', sans-serif !important;}}
.stApp {{background: {BG};}}
.block-container {{padding-top: 1.4rem; padding-bottom: 4rem; max-width: 1180px;}}
#MainMenu, footer, header[data-testid="stHeader"] {{visibility: hidden; height: 0;}}
h1, h2, h3, h4 {{color: {INK}; letter-spacing: -0.02em;}}
.cc-top {{display: flex; align-items: center; gap: .7rem; margin: 0;}}
.cc-brand {{font-weight: 800; font-size: 1.15rem; color: {INK}; letter-spacing: -0.02em; white-space: nowrap;}}
.st-key-topnav {{flex-wrap: wrap; row-gap: .4rem; margin-bottom: .4rem;}}
.st-key-topnav [data-testid="stMarkdownContainer"], .st-key-topnav .stMarkdown, .st-key-topnav [data-testid="stElementContainer"] {{margin: 0 !important;}}
.st-key-topnav .cc-top {{height: 2.4rem;}}
.st-key-topnav .stButton > button {{padding: .35rem .8rem; font-size: .9rem;}}
.cc-tag {{color: {MUTED}; font-size: .9rem; margin-left: .2rem;}}
.cc-card {{background: #fff; border: 1px solid {LINE}; border-radius: 16px; padding: 1.15rem 1.3rem; margin-bottom: .9rem;
          box-shadow: 0 1px 2px rgba(11,31,51,.04); transition: box-shadow .2s ease, transform .2s ease;}}
.cc-card:hover {{box-shadow: 0 6px 20px rgba(11,31,51,.07);}}
.cc-fade {{animation: ccfade .45s ease both;}}
@keyframes ccfade {{from {{opacity: 0; transform: translateY(6px);}} to {{opacity: 1; transform: none;}}}}
.cc-eyebrow {{font-size: .72rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: {MUTED};}}
.cc-note {{color: {MUTED}; font-size: .86rem; line-height: 1.45;}}
.cc-h {{font-size: 1.05rem; font-weight: 700; color: {INK}; margin: .2rem 0 .5rem 0;}}
.cc-badge {{display: inline-flex; align-items: center; gap: .4rem; padding: .32rem .85rem; border-radius: 999px; font-weight: 700; font-size: .95rem;}}
.cc-dot {{width: .55rem; height: .55rem; border-radius: 50%; display: inline-block;}}
.cc-chip {{display: inline-block; background: #F1F4F8; color: {INK}; border-radius: 10px; padding: .55rem .8rem; font-size: .88rem; margin: 0 .5rem .5rem 0; line-height: 1.4;}}
.cc-step {{display: flex; align-items: center; gap: .6rem; margin: .1rem 0 .5rem 0;}}
.cc-num {{width: 1.6rem; height: 1.6rem; border-radius: 50%; background: {TEAL}; color: #fff; font-weight: 700; font-size: .85rem; display: inline-flex; align-items: center; justify-content: center;}}
.cc-step b {{font-size: 1rem; color: {INK};}}
.cc-bar {{background: #EEF1F5; border-radius: 99px; height: 10px; width: 100%; overflow: hidden; margin: .45rem 0 .3rem 0;}}
.cc-fill {{height: 10px; border-radius: 99px; animation: ccgrow .8s cubic-bezier(.2,.8,.2,1) both; transform-origin: left;}}
@keyframes ccdraw {{to {{stroke-dashoffset: 0;}}}}
@keyframes ccpop {{to {{opacity: 1;}}}}
@keyframes ccgrow {{from {{transform: scaleX(0);}} to {{transform: scaleX(1);}}}}
.cc-next {{background: linear-gradient(135deg, {TEAL} 0%, #0B5745 100%); color: #fff; border-radius: 16px; padding: 1.1rem 1.3rem; margin-bottom: .9rem;}}
.cc-next .cc-eyebrow {{color: rgba(255,255,255,.75);}}
.cc-next .big {{font-size: 1.12rem; font-weight: 700; margin: .25rem 0;}}
.cc-next .sub {{font-size: .88rem; color: rgba(255,255,255,.85);}}
.cc-arrow {{font-weight: 700; color: {INK};}}
.cc-hero {{background: radial-gradient(1200px 400px at 85% -10%, #14806A 0%, rgba(20,128,106,0) 60%), linear-gradient(135deg, #0B1F33 0%, #102C47 100%);
          border-radius: 22px; padding: 2.6rem 2.4rem 2.2rem 2.4rem; color: #fff; margin-bottom: 1.1rem;}}
.cc-hero h1 {{color: #fff; font-size: 2.35rem; line-height: 1.12; font-weight: 800; margin: .5rem 0 .7rem 0; max-width: 760px;}}
.cc-hero p {{color: rgba(255,255,255,.82); font-size: 1.05rem; max-width: 680px; margin: 0;}}
.cc-kpis {{display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1.7rem;}}
.cc-kpi {{background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.14); border-radius: 14px; padding: 1rem 1.1rem;}}
.cc-kpi .n {{font-size: 1.7rem; font-weight: 800; letter-spacing: -0.02em;}}
.cc-kpi .t {{font-size: .86rem; color: rgba(255,255,255,.8); line-height: 1.4;}}
.cc-grid {{display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: .8rem;}}
.cc-mini {{background: #fff; border: 1px solid {LINE}; border-radius: 14px; padding: .9rem 1rem; transition: box-shadow .2s ease;}}
.cc-mini:hover {{box-shadow: 0 6px 20px rgba(11,31,51,.07);}}
.cc-mini a {{color: {TEAL}; text-decoration: none; font-weight: 600; font-size: .84rem;}}
.cc-pipe {{display: grid; grid-template-columns: repeat(4, 1fr); gap: .8rem; margin: .4rem 0 1rem 0;}}
.cc-pipe .box {{background: #fff; border: 1px solid {LINE}; border-radius: 14px; padding: 1rem; position: relative;}}
.cc-pipe .box b {{display: block; color: {INK}; margin-bottom: .25rem;}}
.cc-pipe .box:not(:last-child)::after {{content: '→'; position: absolute; right: -.75rem; top: 42%; color: {TEAL}; font-weight: 800; z-index: 2;}}
.cc-range {{margin: .8rem .15rem;}}
.cc-scale, .cc-estimates, .cc-counts {{display:flex; justify-content:space-between; gap:.6rem; flex-wrap:wrap;}}
.cc-scale, .cc-estimates {{font-size:.83rem; color:{MUTED};}}
.cc-estimates b {{display:block; color:{INK}; font-size:1.1rem;}}
.cc-estimates small {{display:block; font-size:.74rem; color:{MUTED};}}
.cc-track {{position:relative; height:.65rem; margin-top:.35rem; border-radius:1rem; background:#E4E8EE;}}
.cc-track i {{position:absolute; inset-block:0; opacity:.48; border-radius:1rem;}}
.cc-track b {{position:absolute; top:-.25rem; bottom:-.25rem; width:3px; background:{NAVY}; transform:translateX(-50%);}}
.cc-counts {{justify-content:flex-start; gap:1rem;}}
.cc-cutoff {{border-top:2px solid {TEAL}; padding-top:.3rem; color:{TEAL}; font-weight:700;}}
.cc-queue-row {{display:grid; grid-template-columns:auto minmax(0,2fr) auto auto minmax(0,1.4fr); gap:.75rem;
 align-items:center; border:1px solid {LINE}; border-radius:12px; background:white; padding:.8rem 1rem; color:{INK}; overflow-wrap:anywhere;}}
.cc-queue-row .cc-badge {{justify-self:start; white-space:nowrap;}}
.cc-queue-fix {{font-size:.9rem;}}
[data-tip] {{position: relative; cursor: help; border-bottom: 1px dotted {MUTED};}}
[data-tip]:hover::after {{content: attr(data-tip); position: absolute; left: 0; bottom: 130%; background: {NAVY}; color: #fff; padding: .5rem .7rem; border-radius: 8px;
   font-size: .78rem; font-weight: 400; line-height: 1.4; width: 240px; z-index: 50; box-shadow: 0 8px 24px rgba(11,31,51,.25); white-space: normal; text-transform: none; letter-spacing: 0;}}
div[data-testid="stVerticalBlockBorderWrapper"] {{border-radius: 16px !important; background: #fff; border-color: {LINE} !important;}}
.stButton > button, .stDownloadButton > button {{border-radius: 10px; font-weight: 600; border: 1px solid {LINE}; transition: all .15s ease;}}
.stButton > button[kind="primary"] {{background: #3FCFA4; color: {NAVY}; border: none; padding: .6rem 1.3rem; font-size: 1rem;}}
.stButton > button[kind="primary"]:hover {{background: #5ADBB4; transform: translateY(-1px);}}
.cc-jump {{display: none;}}
/* --- final redesign (03.12): doors, verdict hero, before -> after, steps --- */
.cc-door {{background:#fff; border:1px solid {LINE}; border-radius:18px; padding:1.4rem 1.4rem 1rem 1.4rem; height:100%;}}
.cc-door .ic {{font-size:2rem; line-height:1;}}
.cc-door h3 {{font-size:1.25rem; margin:.6rem 0 .35rem 0;}}
.cc-door p {{color:{MUTED}; font-size:.95rem; margin:0 0 .4rem 0; line-height:1.45;}}
.cc-steps {{display:grid; grid-template-columns:repeat(3,1fr); gap:.8rem; margin:.4rem 0 1rem 0;}}
.cc-steps div {{background:#fff; border:1px solid {LINE}; border-radius:14px; padding:.9rem 1rem; font-size:.92rem; color:{INK};}}
.cc-steps b {{display:block; color:{TEAL}; font-size:.78rem; letter-spacing:.08em; text-transform:uppercase; margin-bottom:.2rem;}}
.cc-verdict {{border-radius:18px; padding:1.3rem 1.4rem; margin-bottom:.9rem; border:1px solid {LINE}; background:#fff;}}
.cc-verdict .head {{display:flex; align-items:center; justify-content:space-between; gap:.6rem; flex-wrap:wrap;}}
.cc-verdict .title {{font-size:1.45rem; font-weight:800; color:{INK}; letter-spacing:-.02em; margin:.5rem 0 .2rem 0;}}
.cc-verdict .pct {{font-size:3rem; font-weight:800; letter-spacing:-.03em; line-height:1;}}
.cc-verdict .pctl {{font-size:.85rem; color:{MUTED};}}
.cc-ba {{margin:.7rem 0 .2rem 0;}}
.cc-ba .row {{display:grid; grid-template-columns: 9.5rem 1fr 3.2rem; align-items:center; gap:.7rem; margin:.45rem 0;}}
.cc-ba .lab {{font-size:.88rem; color:rgba(255,255,255,.9);}}
.cc-ba .trk {{background:rgba(255,255,255,.18); border-radius:99px; height:14px; overflow:hidden;}}
.cc-ba .fil {{height:14px; border-radius:99px; animation: ccgrow 1s cubic-bezier(.2,.8,.2,1) both; transform-origin:left;}}
.cc-ba .val {{font-weight:800; font-size:1.05rem; text-align:right;}}
.cc-gain {{display:inline-block; background:#3FCFA4; color:{NAVY}; font-weight:800; border-radius:999px; padding:.25rem .8rem; font-size:1rem; margin-top:.3rem;}}
.cc-whatif .cc-ba .lab, .cc-whatif .cc-ba .val {{color:{INK};}}
.cc-whatif .cc-ba .trk {{background:#EEF1F5;}}
.cc-flow {{display:grid; grid-template-columns:repeat(4,1fr); gap:1.6rem; margin:1rem 0 .4rem 0;}}
.cc-flow > div {{background:#fff; border:1px solid {LINE}; border-radius:16px; padding:1.2rem 1rem; text-align:center; position:relative;}}
.cc-flow > div:not(:last-child)::after {{content:'→'; position:absolute; right:-1.25rem; top:40%; color:{TEAL}; font-weight:800; font-size:1.2rem;}}
.cc-flow .cc-ic {{display:inline-flex;}}
.cc-flow b {{color:{INK}; font-size:1rem;}}
.cc-big3 {{display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; margin:.5rem 0;}}
.cc-big3 > div {{background:#fff; border:1px solid {LINE}; border-radius:16px; padding:1.3rem 1.2rem;}}
.cc-big3 .n {{font-size:2.3rem; font-weight:800; color:{TEAL}; letter-spacing:-.03em; line-height:1.1;}}
.cc-big3 .t {{font-size:.95rem; color:{INK}; margin-top:.3rem; line-height:1.4;}}
.cc-verdicts {{display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; margin:.5rem 0;}}
.cc-verdicts > div {{background:#fff; border:1px solid {LINE}; border-radius:16px; padding:1rem 1.1rem;}}
.cc-verdicts > div > span:last-child {{display:block; margin-top:.55rem; color:{INK}; font-size:.95rem; line-height:1.4;}}
.cc-keep {{display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; margin:.5rem 0;}}
.cc-keep > div {{background:#F1F4F8; border-radius:14px; padding:.9rem 1rem; font-size:.92rem; color:{INK}; line-height:1.45;}}
.cc-try {{display:inline-block; margin-top:.7rem; color:#fff !important; font-weight:700; text-decoration:none; border:1px solid rgba(255,255,255,.5); border-radius:999px; padding:.3rem .9rem; font-size:.9rem;}}
.cc-try:hover {{background:rgba(255,255,255,.12);}}
.st-key-home_ex_founder, .st-key-home_ex_coach {{min-height:330px; overflow:hidden;}}
.st-key-whatif_box {{border:2px solid {TEAL} !important; border-radius:16px; background:{TEAL_SOFT} !important;}}
@keyframes ccswing {{ from {{transform: rotate(-90deg);}} to {{transform: rotate(var(--rot));}} }}
.cc-compass {{display:block; max-width:100%; height:auto;}}
.cc-compass .cc-needle, .cc-compass .cc-needle-static {{transform-box: view-box; transform-origin: 110px 112px;}}
.cc-compass .cc-needle {{animation: ccswing 1.2s cubic-bezier(.2,.9,.25,1.15) both;}}
.cc-dial {{display:flex; align-items:center; gap:1.1rem; flex-wrap:wrap; margin-top:.6rem;}}
.cc-ic {{display:inline-flex; align-items:center; justify-content:center; width:3rem; height:3rem; border-radius:14px; background:{TEAL_SOFT};}}
.cc-flow .cc-ic {{margin-bottom:.55rem;}}
.cc-proof {{display:grid; grid-template-columns:repeat(4,1fr); gap:.8rem; margin:.4rem 0 1rem 0;}}
.cc-proof > div {{background:#fff; border:1px solid {LINE}; border-radius:14px; padding:1rem;}}
.cc-proof .n {{font-size:1.6rem; font-weight:800; color:{TEAL}; letter-spacing:-.02em;}}
.cc-proof .t {{font-size:.86rem; color:{MUTED}; line-height:1.4;}}
@media (max-width: 760px) {{
  .st-key-topnav > div:first-child {{flex-basis: 100%;}}
  .cc-hero {{min-height: 0 !important;}}
  .st-key-topnav {{column-gap: .3rem !important;}}
  .st-key-topnav > div:nth-child(2) {{display: none;}}
  .st-key-topnav > div:nth-child(n+3) {{flex: 1 1 40%; width: auto !important;}}
  .st-key-topnav .stButton, .st-key-topnav .stButton > button {{width: 100% !important;}}
  .st-key-topnav .stButton > button {{padding: .3rem .4rem; min-height: 2.1rem;}}
  .st-key-topnav .stButton > button p {{font-size: .82rem !important;}}
  .cc-queue-row {{grid-template-columns:auto minmax(0,1fr) auto; gap:.45rem;}}
  .cc-queue-row > :nth-child(4) {{grid-column:2;}}
  .cc-queue-fix {{grid-column:2 / -1;}}
  .cc-jump {{display: block; text-align: center; background: {TEAL}; color: #fff !important; font-weight: 700; border-radius: 10px; padding: .7rem; margin: .2rem 0 .8rem 0; text-decoration: none;}}
  .cc-hero {{padding: 1.6rem 1.2rem;}} .cc-hero h1 {{font-size: 1.6rem;}} .cc-kpis, .cc-pipe, .cc-steps, .cc-proof, .cc-flow, .cc-big3, .cc-verdicts, .cc-keep {{grid-template-columns: 1fr;}}
  .cc-flow > div:not(:last-child)::after {{content: '';}}
  .cc-ba .row {{grid-template-columns: 6.5rem 1fr 3rem;}}
  .cc-pipe .box:not(:last-child)::after {{content: '';}} .cc-tag {{display: none;}} [data-tip]:hover::after {{width: 180px;}}
}}
/* Phones: one centred column, so every card, number and heading sits in the middle of the screen */
@media (max-width: 640px) {{
  .block-container, [data-testid="stMainBlockContainer"] {{padding-left: 1rem !important; padding-right: 1rem !important;}}
  .cc-top {{justify-content: center;}}
  .cc-hero, .cc-hero * {{text-align: center;}}
  .cc-door, .cc-card, .cc-mini, .cc-verdict, .cc-next {{text-align: center;}}
  .cc-door .cc-ic, .cc-card .cc-ic {{margin-left: auto; margin-right: auto;}}
  .cc-eyebrow {{display: block; text-align: center;}}
  .cc-h, .cc-note {{text-align: center;}}
  .cc-note {{display: block;}}
  .cc-verdict .head .cc-note {{display: inline;}}
  .cc-verdict .head {{flex-direction: column; justify-content: center; gap: .35rem;}}
  .cc-dial {{flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: .5rem !important;}}
  .cc-dial svg {{margin: 0 auto;}}
  .cc-counts, .cc-estimates {{justify-content: center;}}
  .cc-counts > span {{white-space: nowrap;}}
  .st-key-home_ex_coach .stMarkdown div {{text-align: center;}}
  .cc-steps > div, .cc-big3 > div, .cc-verdicts > div, .cc-keep > div, .cc-proof > div, .cc-flow > div {{text-align: center;}}
  .cc-step {{justify-content: center;}}
  .cc-try {{display: inline-flex;}}
  [data-testid="stMarkdownContainer"] h1, [data-testid="stMarkdownContainer"] h2, [data-testid="stMarkdownContainer"] h3 {{text-align: center;}}
  [data-testid="stCaptionContainer"] {{text-align: center;}}
  [data-testid="stVegaLiteChart"], [data-testid="stArrowVegaLiteChart"] {{margin-left: auto; margin-right: auto;}}
  .cc-ba .row {{text-align: left;}}
}}
</style>
"""

def tip(text, explanation):
    """A word or number with a plain-language explanation on hover."""
    return f"<span data-tip=\"{escape(explanation, quote=True)}\">{text}</span>"

def header():
    return (f"<div class='cc-top'>{LOGO.format(s=34)}<span class='cc-brand'>Crowdfund Compass</span>"
            "</div>")

def badge(verdict):
    c = VERDICT[verdict]
    return f"<span class='cc-badge' style='background:{SOFT[c]};color:{c}'><span class='cc-dot' style='background:{c}'></span>{verdict}</span>"

def band(score):
    return (RED, "weak") if score <= 25 else (AMBER, "to improve") if score <= 60 else (GREEN, "strong")

def range_bar(low, mid, high, colour, low_is_official=True):
    """Place each estimate on the same 0–100 percent scale. Each end is named by its source, whatever their order."""
    src_low, src_high = ("adjusted to official rates", "from our data") if low_is_official else ("from our data", "adjusted to official rates")
    return (f"<div class='cc-range' role='img' aria-label='Chance of reaching the goal: lower value {low:.0f}% ({src_low}), "
            f"middle estimate {mid:.0f}%, upper value {high:.0f}% ({src_high})'>"
            f"<div class='cc-scale'><span>0%</span><span>100%</span></div>"
            f"<div class='cc-track'><i style='left:{low}%;right:{100-high}%;background:{colour}'></i>"
            f"<b style='left:{mid}%'></b></div></div>"
            f"<div class='cc-estimates'><span>Lower value <b>{low:.0f}%</b><small>{src_low}</small></span>"
            f"<span style='text-align:center'>Middle estimate <b>{mid:.0f}%</b><small>halfway between</small></span>"
            f"<span style='text-align:right'>Upper value <b>{high:.0f}%</b><small>{src_high}</small></span></div>")

def bar(title, sub, score, note=""):
    c, word = band(score)
    note = f"<div class='cc-note' style='margin-top:.15rem'>{note}</div>" if note else ""
    return (f"<div style='margin-bottom:.55rem'><div style='display:flex;justify-content:space-between;align-items:baseline'>"
            f"<span><b>{title}</b> <span class='cc-note'>· {sub}</span></span>"
            f"<span style='color:{c};font-weight:700;font-size:.9rem'>{word} · {score:.0f}</span></div>"
            f"<div class='cc-bar'><div class='cc-fill' style='width:{max(score, 3):.0f}%;background:{c}'></div></div>{note}</div>")

HEADLINE = {"Launch": "Ready to launch", "Adjust": "Change one thing first", "Rethink": "Rethink before launching"}

def simple_range(low, mid, high, colour):
    """A plain range bar: band from low to high, a marker at the estimate. No sources named (those are in the details)."""
    return (f"<div class='cc-range' role='img' aria-label='Estimate {mid:.0f}%, range {low:.0f} to {high:.0f}%'>"
            f"<div class='cc-track'><i style='left:{low}%;right:{100-high}%;background:{colour}'></i><b style='left:{mid}%'></b></div>"
            f"<div class='cc-scale' style='margin-top:.3rem'><span>0%</span><span>range {low:.0f}–{high:.0f}%</span><span>100%</span></div></div>")

def before_after(before, after, label_before, label_after, dark=True):
    """Two bars on the same 0-100 scale: the plan as it is, and the plan with one change."""
    grey = "rgba(255,255,255,.55)" if dark else "#B6C0CC"
    after_c = "#3FCFA4" if dark else TEAL
    return (f"<div class='cc-ba'>"
            f"<div class='row'><span class='lab'>{escape(label_before)}</span><div class='trk'><div class='fil' style='width:{max(before, 2):.0f}%;background:{grey}'></div></div><span class='val'>{before:.0f}%</span></div>"
            f"<div class='row'><span class='lab'>{escape(label_after)}</span><div class='trk'><div class='fil' style='width:{max(after, 2):.0f}%;background:{after_c};animation-delay:.35s'></div></div><span class='val'>{after:.0f}%</span></div>"
            f"</div>")

def compass(mid, low, high, colour, ghost=None, size=230):
    """The Compass: a half dial from 0% (left) to 100% (right).
    Needle = the chance (same number as written next to it); shaded arc = the range low-high; colour = the verdict.
    ghost = an optional second, grey needle (the plan as it is), used in 'Try it yourself'.
    Pure drawing: the numbers come from check(), nothing is computed here."""
    import math
    cx, cy, r = 110, 112, 88
    def pt(p, rad):  # point on the dial for a chance p (0-100)
        a = math.radians(180 - p * 1.8)
        return cx + rad * math.cos(a), cy - rad * math.sin(a)
    def arc(p0, p1, rad):
        (x0, y0), (x1, y1) = pt(p0, rad), pt(p1, rad)
        return f"M {x0:.1f} {y0:.1f} A {rad} {rad} 0 0 1 {x1:.1f} {y1:.1f}"
    low, high, mid = (max(0.0, min(100.0, v)) for v in (low, high, mid))
    ticks = "".join(
        f"<line x1='{pt(p, r - 14)[0]:.1f}' y1='{pt(p, r - 14)[1]:.1f}' x2='{pt(p, r - 7)[0]:.1f}' y2='{pt(p, r - 7)[1]:.1f}' stroke='#9AA6B2' stroke-width='{1.6 if p % 50 == 0 else 1}'/>"
        for p in range(0, 101, 10))
    labels = "".join(f"<text x='{pt(p, r + 13)[0]:.1f}' y='{pt(p, r + 13)[1] + 4:.1f}' font-size='10' fill='#5B6B7C' text-anchor='middle'>{p}%</text>"
                     for p in (0, 50, 100))
    def needle(p, fill, cls, opacity=1):
        rot = (p - 50) * 1.8   # 50% points straight up
        return (f"<g class='{cls}' style='--rot:{rot:.1f}deg;transform:rotate({rot:.1f}deg)' opacity='{opacity}'>"
                f"<polygon points='{cx},{cy - r + 18} {cx + 7},{cy} {cx},{cy + 12} {cx - 7},{cy}' fill='{fill}'/>"
                f"<polygon points='{cx},{cy - r + 18} {cx},{cy + 12} {cx - 7},{cy}' fill='rgba(0,0,0,.18)'/></g>")
    ghost_svg = needle(ghost, "#B6C0CC", "cc-needle-static", 0.9) if ghost is not None else ""
    return (f"<svg class='cc-compass' viewBox='-14 0 248 136' width='{size}' role='img' aria-label='Chance {mid:.0f}%, range {low:.0f} to {high:.0f}%'>"
            f"<path d='{arc(0, 100, r)}' fill='none' stroke='#EEF1F5' stroke-width='16' stroke-linecap='round'/>"
            f"<path d='{arc(low, max(high, low + 0.5), r)}' fill='none' stroke='{colour}' stroke-opacity='.28' stroke-width='16' stroke-linecap='round'/>"
            f"{ticks}{labels}"
            f"{ghost_svg}{needle(mid, colour, 'cc-needle')}"
            f"<circle cx='{cx}' cy='{cy}' r='7' fill='#fff' stroke='{NAVY}' stroke-width='2.5'/></svg>")

# Line icons (our own simple SVG drawings, 24x24, drawn in the current text colour) instead of emojis
_ICON_PATHS = {
    "founder": "<path d='M3 20 L9.5 9 L13 14.5 L15.5 11.5 L21 20 Z'/><path d='M15.5 11.5 V3.5 L20 5.3 L15.5 7.1'/>",          # summit with a flag
    "coach": "<circle cx='8' cy='8' r='3'/><circle cx='16.5' cy='9' r='2.4'/><path d='M2.5 20c0-3.4 2.5-5.6 5.5-5.6s5.5 2.2 5.5 5.6'/><path d='M14.2 20c0-2.7 1.5-4.5 3.9-4.5 2.2 0 3.6 1.7 3.6 4.5'/>",
    "data": "<ellipse cx='12' cy='5.5' rx='7.5' ry='2.8'/><path d='M4.5 5.5v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-6'/><path d='M4.5 11.5v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-6'/>",
    "inputs": "<path d='M10 6.5h10M10 12h10M10 17.5h10'/><path d='M3.5 6.5l1.6 1.6 2.6-2.8M3.5 12l1.6 1.6 2.6-2.8M3.5 17.5l1.6 1.6 2.6-2.8'/>",
    "model": "<circle cx='5' cy='12' r='2'/><circle cx='12' cy='5' r='2'/><circle cx='12' cy='19' r='2'/><circle cx='19' cy='12' r='2'/><path d='M6.5 10.6l4-4M6.5 13.4l4 4M13.5 6.4l4 4M13.5 17.6l4-4M7 12h10'/>",
    "compass": "<circle cx='12' cy='12' r='9'/><path d='M12 6.2 L14.3 12 L12 17.8 L9.7 12 Z'/>",
    "pattern": "<circle cx='5.5' cy='17' r='1.3'/><circle cx='9' cy='13.5' r='1.3'/><circle cx='12.5' cy='14.5' r='1.3'/><circle cx='15.5' cy='9.5' r='1.3'/><circle cx='19' cy='7' r='1.3'/><path d='M3.5 19.5 L20.5 4.5' stroke-dasharray='2 2.2'/>",
    "range": "<path d='M4 12h16M4 8.5v7M20 8.5v7'/><circle cx='12' cy='12' r='2.2'/>",
    "hidden": "<path d='M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z'/><circle cx='12' cy='12' r='2.8'/><path d='M4 4l16 16'/>",
    "sliders": "<path d='M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1'/><circle cx='15' cy='6.5' r='2'/><circle cx='9' cy='12' r='2'/><circle cx='17' cy='17.5' r='2'/>",
    "slot": "<circle cx='12' cy='12' r='8'/><circle cx='12' cy='12' r='3.2' fill='currentColor'/>",
}

def icon(name, size=20, colour=TEAL, stroke=1.8):
    """One of our line icons as inline SVG."""
    return (f"<svg viewBox='0 0 24 24' width='{size}' height='{size}' fill='none' stroke='{colour}' stroke-width='{stroke}' "
            f"stroke-linecap='round' stroke-linejoin='round' style='color:{colour};vertical-align:-0.18em' aria-hidden='true'>{_ICON_PATHS[name]}</svg>")

def icon_badge(name, size=26):
    """An icon in a soft teal circle (doors, How it works)."""
    return f"<span class='cc-ic'>{icon(name, size)}</span>"

def door(icon_name, title, text):
    return f"<div class='cc-door'>{icon_badge(icon_name)}<h3>{title}</h3><p>{text}</p></div>"

def chart_theme():
    """One Altair style for every chart in the app."""
    def theme():
        return {"config": {"font": "Inter", "background": "transparent", "view": {"stroke": None},
                           "axis": {"labelColor": MUTED, "titleColor": MUTED, "gridColor": "#EEF1F5", "domainColor": LINE, "tickColor": LINE,
                                    "labelFontSize": 12, "titleFontSize": 12, "titleFontWeight": 500, "labelFont": "Inter", "titleFont": "Inter"},
                           "legend": {"labelColor": MUTED, "titleColor": MUTED, "labelFont": "Inter", "titleFont": "Inter"}}}
    try:
        alt.themes.register("compass", theme); alt.themes.enable("compass")
    except Exception:
        pass
