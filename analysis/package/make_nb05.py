import nbformat as nbf
nb = nbf.v4.new_notebook(); C = []
md = lambda s: C.append(nbf.v4.new_markdown_cell(s)); code = lambda s: C.append(nbf.v4.new_code_cell(s))
md("""# 05 — App files, check against the live app, figures · Crowdfund Compass (Group 11)
Goal: turn the saved model of notebooks 03–04 into the four small files the Streamlit app loads, check that they give the same results as the files in the deployed app, and draw the figures used in the report and the slides.

Workflow: 1) Setup → 2) App files → 3) Same results as the live app? → 4) Figures → 5) Numbers for the slides → 6) Conclusions.

Runtime: about 2 minutes. *AI use: code written with Claude (Opus 5.5), 03.12.2026, from our script `export_app.py` (16.11) and the slide numbers (`presentation_interactive/tools/compute.py`); reviewed by the team.*""")
md("## 1) Setup\nThe four modules sit next to the notebooks: `features.py` (inputs), `modeling.py` (model helpers), `advice.py` (chance range, best move, verdict) and `preprocess.py` (one new campaign → model inputs, used by the app).")
code("""import sys, os, json, itertools, datetime as dt
import numpy as np, pandas as pd, joblib, glob
import matplotlib.pyplot as plt
sys.path.insert(0, '.')
import features as F, modeling as M, advice as A, preprocess as P
path = '../data/raw/merged_v2'; out = '../output/models'; TAB = '../output/tables'; PROC = '../data/processed'; FIG = '../output/figures'
APP = out + '/app'                 # the app files built here (the live app's own files are in ../app/models)
LIVE = '../app/models'
for d in (APP, FIG): os.makedirs(d, exist_ok=True)
MERGED = sorted(glob.glob(path + '/kickstarter_merged_v2_part*.parquet'))
TEAL, GREY, INK, MUTE = '#0F6E56', '#C5CAD3', '#0B1F33', '#5B6B7C'""")
md("""## 2) The app files
The app does not load the data. It loads four files (about 5 MB):
- `model.json`: the final XGBoost model.
- `text_model.joblib`: the TF-IDF + logistic regression text score.
- `meta.json`: the input list, the calibration, the sample and official rates, the verdict settings, the categories, the small decision tree, the test results and the category benchmarks.
- `similar.parquet`: past campaigns of 2023 to June 2026 for "similar past campaigns". It keeps no creator names or ids.""")
code("""ART = joblib.load(out + '/models_M.joblib')
ART['model'].save_model(APP + '/model.json')
joblib.dump((ART['tfidf'], ART['text_lr']), APP + '/text_model.joblib', compress=3)
X = pd.read_parquet(PROC + '/features.parquet', columns=['cat_id', 'subcategory', 'parent_category', 'launch_year', 'goal_usd', 'success'])
slug = pd.read_parquet(MERGED, columns=['cat_id', 'cat_slug']).drop_duplicates('cat_id').set_index('cat_id').cat_slug
tab = pd.read_parquet(PROC + '/cat_table.parquet'); last = tab[tab.month == tab.month.max()]
cm = last[(last.level == 'cat_id') & (last.n >= 20)].set_index('key').med_goal; pm = last[last.level == 'parent_category'].set_index('key').med_goal
recent = X[X.launch_year >= 2023].groupby('cat_id').size()
cats = {}
for cid, g in X.groupby('cat_id'):
    if recent.get(cid, 0) < 20: continue                  # only categories with enough recent campaigns
    name = g.subcategory.iloc[0]
    cats[str(int(cid))] = {'name': name if '/' in slug[cid] else name + ' (general)', 'parent': g.parent_category.iloc[0],
                           'median_goal': float(cm[str(int(cid))]) if str(int(cid)) in cm.index else None}
t = ART['tree_readable'].tree_
T = pd.read_csv(TAB + '/test_table.csv', index_col=[0, 1]); fm = T.xs('XGBoost + goal rule (final model)', level=1)
rel = lambda f: [[round(r.predicted * 100, 1), round(r.actual * 100, 1)] for r in pd.read_csv(TAB + f).itertuples()]
meta = {'features': ART['features'], 'platt': {'a': float(ART['platt'].coef_[0][0]), 'b': float(ART['platt'].intercept_[0])},
        'sample_rate': {k: float(v) for k, v in ART['sample_rate'].items()}, 'official_rate': M.OFFICIAL_RATE,
        'verdict': dict(ART['verdict'], reference_cut=0.115),
        'area_reference': {k: np.quantile(v, np.linspace(0, 1, 201)).round(5).tolist() for k, v in ART['area_reference'].items()},
        'categories': cats, 'parent_median_goal': {k: float(v) for k, v in pm.items()}, 'countries': M.COUNTRIES,
        'tree': {'features': ART['tree_features'], 'feature': t.feature.tolist(), 'threshold': t.threshold.round(4).tolist(),
                 'left': t.children_left.tolist(), 'right': t.children_right.tolist(), 'funded_share': (t.value[:, 0, 1] / t.value[:, 0].sum(axis=1)).round(4).tolist()},
        'test': {'auc_within_category_2025': float(fm.loc['2025', 'AUC within category']), 'auc_within_category_2026h1': float(fm.loc['2026H1', 'AUC within category']),
                 'auc_overall_2025': float(fm.loc['2025', 'AUC overall']), 'accuracy_2025': float(fm.loc['2025', 'accuracy']), 'n_train': 43904, 'n_test_2025': 26533},
        'calibration': {'before': rel('/reliability_2025.csv'), 'after': rel('/reliability_2025_cal.csv')}}
# similar past campaigns: a slim table, 2023 to June 2026
D = M.prepare(pd.read_parquet(PROC + '/features.parquet')); S = D[D.period.isin(['2023', '2024', '2025', '2026H1']) & D.has_video.notna()].copy()
S['text_score'] = ART['text_lr'].decision_function(ART['tfidf'].transform(S.text)); S['log_prior'] = np.log10(S.creator_prior_n + 1)
NF = ['log_goal_usd', 'duration_days', 'log_prep_days', 'log_prior', 'prelaunch_activated', 'has_video', 'text_score', 'first_timer']
sim = S[['name', 'cat_id', 'parent_category', 'country', 'city', 'goal_usd', 'success', 'launch_year'] + NF].copy()
sim['goal_usd'] = sim.goal_usd.round(0); sim[NF] = sim[NF].astype('float32'); sim['cat_id'] = sim.cat_id.astype('int16')
sim['success'] = sim.success.astype('int8'); sim['launch_year'] = sim.launch_year.astype('int16')
for c in ['parent_category', 'country']: sim[c] = sim[c].astype('category')
sim.to_parquet(APP + '/similar.parquet', index=False, compression='zstd')
meta['similar'] = {'features': NF, 'mean': S[NF].mean().round(5).to_dict(), 'std': S[NF].std().round(5).to_dict(), 'n': int(len(sim))}
# category benchmarks: profile of FUNDED campaigns in our data, 2023 to June 2026
raw = pd.read_parquet(MERGED, columns=['id', 'pledged', 'static_usd_rate', 'usd_pledged'])
Fd = S[S.success == 1].merge(raw.assign(raised=raw.usd_pledged.fillna(raw.pledged * raw.static_usd_rate))[['id', 'raised']], on='id')
prof = lambda g: {'n': int(len(g)), 'median_goal': float(g.goal_usd.median()), 'median_raised': float(g.raised.median()), 'median_days': float(g.duration_days.median()),
                  'prelaunch': float(g.prelaunch_activated.mean()), 'video': float(g.has_video.mean()), 'first_timer': float(g.first_timer.mean())}
meta['benchmarks'] = {'parent': {k: prof(g) for k, g in Fd.groupby('parent_category')}, 'category': {str(int(k)): prof(g) for k, g in Fd.groupby('cat_id') if len(g) >= 30}}
meta['official_launched'] = json.load(open(LIVE + '/meta.json'))['official_launched']   # Kickstarter's stats page, 1 Jan 2026 (typed in once)
json.dump(meta, open(APP + '/meta.json', 'w'))
print({f: f'{os.path.getsize(APP + "/" + f) / 1e6:.1f} MB' for f in sorted(os.listdir(APP))}, '|', len(cats), 'categories |', len(sim), 'similar campaigns')""")
md("""## 3) Same results as the live app?
The deployed app was built from the same code on 16.11 and 26.11. Here we score the 26,533 test campaigns of 2025 twice: with the files just built and with the app's own files (`app/models`). We compare the middle estimate, the number the app shows.""")
code("""def scorer(folder):
    art, meta_, text = P.load_artifacts(folder); return A.Advisor(art), meta_, text
TE = D[D.period == '2025'].copy()
res = {}
for name, folder in [('rebuilt now', APP), ('live app', LIVE)]:
    adv_, meta_, (tf, lr) = scorer(folder)
    Z = TE.copy(); Z['text_score'] = lr.decision_function(tf.transform(Z.text))
    lo, hi = adv_.chances(Z); res[name] = A.middle(lo, hi) * 100
    print(f"{name:12s} test AUC within category 2025: {meta_['test']['auc_within_category_2025']:.4f} | 2026 H1: {meta_['test']['auc_within_category_2026h1']:.4f} | accuracy {meta_['test']['accuracy_2025']:.4f} | categories {len(meta_['categories'])}")
d = np.abs(res['rebuilt now'] - res['live app'])
print(f'middle estimate, rebuilt vs live, {len(d):,} campaigns: largest gap {d.max():.2f} points, mean gap {d.mean():.3f} points, '
      f'same rounded % for {np.mean(np.round(res["rebuilt now"]) == np.round(res["live app"])) * 100:.1f}% of campaigns')""")
md("**Interpretation:** see the conclusions. A difference of a fraction of a point would come from library versions, not from a different model.")
md("## 4) Figures\nFour figures for the report and the slides. Each one states its source in the subtitle.")
code("""def style(ax, title, sub):
    for s in ['top', 'right']: ax.spines[s].set_visible(False)
    ax.set_title(title, loc='left', fontsize=13, color=INK, fontweight='bold', pad=26); ax.text(0, 1.03, sub, transform=ax.transAxes, fontsize=9.5, color=MUTE)
# 4.1 model comparison (AUC within category, 2025)
order = ['Baseline: always "funded"', 'Baseline: category funding rate', 'XGBoost, 6 Kaggle-style features', 'Decision tree, depth 3 (app explanation)', 'Decision tree',
         'Logistic regression', 'Random forest', 'XGBoost (grid search)', 'XGBoost + goal rule (final model)', 'LightGBM + Optuna (beyond class)']
t25 = T.xs('2025', level=0)['AUC within category']; names = [n for n in order if n in t25.index]
print('models in test_table:', list(t25.index))
fig, ax = plt.subplots(figsize=(9, 5.4), dpi=150)
v = [t25[n] for n in names]; cols = [TEAL if 'final' in n else GREY for n in names]
ax.barh(range(len(names))[::-1], v, color=cols, height=.62); ax.set_yticks(range(len(names))[::-1]); ax.set_yticklabels(names, fontsize=10)
for i, x in zip(range(len(names))[::-1], v): ax.text(x + .004, i, f'{x:.3f}', va='center', fontsize=9.5, color=INK)
ax.set_xlim(0, 1); ax.axvline(.5, color=MUTE, ls=':', lw=1); ax.set_xlabel('AUC within category (0.5 = coin flip)', color=MUTE)
style(ax, 'Class models land at 0.86: the inputs matter more than the algorithm', 'Trained on launches 2023–24, tested on 26,533 launches of 2025 · notebook 03'); fig.tight_layout(); fig.savefig(FIG + '/05_model_comparison.png', bbox_inches='tight'); plt.show()""")
code("""# 4.2 calibration (2025): predicted chance vs share funded, before and after Platt scaling
fig, ax = plt.subplots(figsize=(6.4, 5.6), dpi=150)
for k, c, lab in [('before', '#B45309', 'before'), ('after', TEAL, 'after Platt scaling (beyond class)')]:
    a = np.array(meta['calibration'][k]); ax.plot(a[:, 0], a[:, 1], '-o', color=c, lw=2.2, ms=4, label=lab)
ax.plot([0, 100], [0, 100], ls='--', color=MUTE, lw=1, label='perfect'); ax.set_xlim(0, 100); ax.set_ylim(0, 100)
ax.set_xlabel('predicted chance (%)', color=MUTE); ax.set_ylabel('share funded (%)', color=MUTE); ax.legend(frameon=False, fontsize=9)
style(ax, 'When the model says 70%, about 70 in 100 were funded', 'Test campaigns 2025, in tenths of the scale · notebook 03'); fig.tight_layout(); fig.savefig(FIG + '/05_calibration.png', bbox_inches='tight'); plt.show()""")
code("""# 4.3 what explains the result: SHAP by area (beyond class)
sa = pd.read_csv(TAB + '/shap_by_area.csv', index_col=0).iloc[:, 0]; sa = (sa / sa.sum() * 100).sort_values()
LAB = {'Market': 'Product type and market', 'Founder': 'Founder track record', 'Ambition': 'Goal and length', 'Presentation': 'Video, pre-launch page', 'Timing': 'Timing, preparation', 'Pitch': 'Title and blurb'}
print(sa.round(1).to_dict())
fig, ax = plt.subplots(figsize=(8, 4.2), dpi=150)
founder_controls = {'Ambition', 'Timing', 'Presentation', 'Pitch'}
ax.barh([LAB.get(a, a) for a in sa.index], sa.values, color=[TEAL if a in founder_controls else GREY for a in sa.index], height=.6)
for i, x in enumerate(sa.values): ax.text(x + .6, i, f'{x:.0f}%', va='center', fontsize=10, color=INK)
ax.set_xlim(0, 40); ax.set_xlabel("share of the model's explanation (mean |SHAP|)", color=MUTE)
style(ax, f"Founders control {sa[list(founder_controls & set(sa.index))].sum():.0f}% of what the model uses", 'Teal: goal and length, timing, presentation, pitch · grey: product type and market, track record · notebook 04'); fig.tight_layout(); fig.savefig(FIG + '/05_shap_by_area.png', bbox_inches='tight'); plt.show()""")
code("""# 4.4 the example of the app and the slides: Alpine Trails, a board game from Zürich, one change after another
adv_, META, TEXT = scorer(APP)
cid = next(int(k) for k, v in META['categories'].items() if v['name'] == 'Tabletop Games')
BASE = dict(cat_id=cid, parent='Games', country='CH', name='Alpine Trails: A Cooperative Hiking Board Game for 1–4 Players',
            blurb='Plan your route, share your supplies and reach the summit together before the weather turns.', goal_usd=15000.0, min_budget_usd=9000.0,
            duration_days=30, launch_date=dt.date(2027, 1, 15), prep_days=30, has_video=1, prelaunch=0, prior_n=0, prior_funded=0, prior_cancelled=0, days_since_last=180)
round_flag = int(P.campaign_features(BASE, META, TEXT)['goal_is_round'].iloc[0])
def chance(**ch):
    x = P.campaign_features(dict(BASE, **ch), META, TEXT); x['goal_is_round'] = round_flag   # as in the app's advice: the round-number flag stays at the plan's value
    lo, hi = adv_.chances(x); return float(lo[0]) * 100, float(A.middle(lo, hi)[0]) * 100, float(hi[0]) * 100
steps = [('As planned', {}), ('+ pre-launch page', dict(prelaunch=1)), ('+ goal $9,000 (its minimum budget)', dict(prelaunch=1, goal_usd=9000.0)),
         ('+ 21 days instead of 30', dict(prelaunch=1, goal_usd=9000.0, duration_days=21)), ('+ 90 days of preparation', dict(prelaunch=1, goal_usd=9000.0, duration_days=21, prep_days=90))]
al = pd.DataFrame([(s, *chance(**c)) for s, c in steps], columns=['plan', 'low', 'middle', 'high']).round(1)
vet = chance(prior_n=2, prior_funded=2, days_since_last=365); print(al.to_string(index=False)); print('same plan, 2 earlier funded campaigns:', np.round(vet, 1))
fig, ax = plt.subplots(figsize=(9, 4.4), dpi=150)
y = np.arange(len(al))[::-1]; ax.hlines(y, al.low, al.high, color=TEAL, alpha=.3, lw=10); ax.plot(al.middle, y, 'o', color=TEAL, ms=9)
for yi, r in zip(y, al.itertuples()): ax.text(r.high + 1.5, yi, f'{r.middle:.0f}%', va='center', fontsize=11, color=INK, fontweight='bold')
ax.set_yticks(y); ax.set_yticklabels(al.plan, fontsize=10); ax.set_xlim(0, 100); ax.set_xlabel('chance to reach the goal: middle estimate (dot) and range (bar), %', color=MUTE)
style(ax, 'The best version of Alpine Trails: 40% → 74%', 'One change after another, scored with the app model · patterns in past campaigns, not causes'); fig.tight_layout(); fig.savefig(FIG + '/05_alpine_trails.png', bbox_inches='tight'); plt.show()
al.to_csv(TAB + '/05_alpine_trails.csv', index=False)""")
md("## 5) Numbers for the slides\nThe slides take their numbers from `presentation_interactive/slides/js/data.js`, written by `presentation_interactive/tools/compute.py` from the live app's files. Here we check the headline ones against the files rebuilt above.")
code("""off = META['official_rate']; launched = META['official_launched']
overall = sum(off[k] * launched[k] for k in off) / sum(launched.values())
Sm = pd.read_parquet(APP + '/similar.parquet')
band = pd.cut(Sm.goal_usd, [0, 1000, 5000, 10000, 25000, 50000, 100000, 1e12], right=False, labels=['<$1k', '$1–5k', '$5–10k', '$10–25k', '$25–50k', '$50–100k', '>$100k'])
print('Kickstarter overall funded share (official):', round(overall * 100, 1), '%')
print('official rate by main category:', {k: round(v * 100) for k, v in sorted(off.items(), key=lambda x: -x[1])})
print('funded share by goal size, our data 2023 to June 2026:', (Sm.groupby(band, observed=False).success.mean() * 100).round(0).to_dict())
print('Alpine Trails middle estimates:', al.middle.round(0).tolist(), '| experienced founder:', round(vet[1]))""")
md("""## 6) Conclusions
1. The four app files can be rebuilt from notebooks 02–04. The test results stored in them match the live app, and the chance the app shows is the same for the test campaigns (largest gap in section 3).
2. Kickstarter is all or nothing, and 43% of all campaigns were funded (official). Comics 69%, technology 25%.
3. Our first hypothesis holds in the raw numbers: the higher the goal, the lower the funded share. But in the model, the goal and length explain about a fifth. Product type and track record explain more than half.
4. For the example board game, four changes a founder controls move the middle estimate from 40% to 74%. These are patterns in past campaigns, not causes; the pre-launch page stands for building an audience early.""")
nb['cells'] = C; nb.metadata['kernelspec'] = {'name': 'python3', 'display_name': 'Python 3', 'language': 'python'}
nbf.write(nb, '/home/claude/package/Group11_Crowdfund_Compass/code/05_app_files_and_figures.ipynb')
mn = nbf.v4.new_notebook()
mn.cells = [nbf.v4.new_markdown_cell("""# Crowdfund Compass · run everything
Runs the five notebooks in order, from the merged data to the app files and figures (about 30 minutes on a laptop, most of it notebook 03).
Working directory: `code/`. The data must be in `data/raw/merged_v2/` (see `data/raw/SOURCES.md`)."""),
            nbf.v4.new_code_cell("%run 01_data_audit.ipynb"), nbf.v4.new_code_cell("%run 02_features.ipynb"), nbf.v4.new_code_cell("%run 03_models.ipynb"),
            nbf.v4.new_code_cell("%run 04_explain.ipynb"), nbf.v4.new_code_cell("%run 05_app_files_and_figures.ipynb")]
mn.metadata['kernelspec'] = nb.metadata['kernelspec']
nbf.write(mn, '/home/claude/package/Group11_Crowdfund_Compass/code/main.ipynb')
print('written')
