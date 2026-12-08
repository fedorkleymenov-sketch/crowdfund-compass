"""Group 11 · Crowdfund Compass · project report in the style of our DSF report (plain prose, navy headings, few figures)."""
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, KeepTogether, CondPageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.fonts import addMapping
from PIL import Image as PI

F = '/usr/share/fonts/truetype/crosextra/'
for n, f in [('C', 'Carlito-Regular'), ('CB', 'Carlito-Bold'), ('CI', 'Carlito-Italic'), ('CBI', 'Carlito-BoldItalic')]:
    pdfmetrics.registerFont(TTFont(n, F + f + '.ttf'))
addMapping('C', 0, 0, 'C'); addMapping('C', 1, 0, 'CB'); addMapping('C', 0, 1, 'CI'); addMapping('C', 1, 1, 'CBI')

NAVY = colors.HexColor('#1f3864'); BLUE = colors.HexColor('#2e5597'); GREY = colors.HexColor('#6b6b6b')
body = ParagraphStyle('b', fontName='C', fontSize=11, leading=15.2, alignment=TA_JUSTIFY, spaceAfter=7)
title = ParagraphStyle('t', fontName='CB', fontSize=20, leading=24, textColor=NAVY, spaceAfter=4)
byline = ParagraphStyle('by', fontName='C', fontSize=10.5, leading=14, textColor=GREY, spaceAfter=10)
h1 = ParagraphStyle('h1', fontName='CB', fontSize=15, leading=19, textColor=NAVY, spaceBefore=10, spaceAfter=6, keepWithNext=1)
h2 = ParagraphStyle('h2', fontName='CB', fontSize=12, leading=15, textColor=BLUE, spaceBefore=6, spaceAfter=3, keepWithNext=1)
src = ParagraphStyle('src', fontName='C', fontSize=11, leading=15.2, spaceAfter=7)
cap = ParagraphStyle('cap', fontName='CI', fontSize=9.5, leading=12, textColor=GREY, spaceBefore=2, spaceAfter=9)
cell = ParagraphStyle('c', fontName='C', fontSize=9.5, leading=11.5)
cellb = ParagraphStyle('cb', fontName='CB', fontSize=9.5, leading=11.5)
celr = ParagraphStyle('cr', parent=cell, alignment=2)
celrb = ParagraphStyle('crb', parent=cellb, alignment=2)

S = []
P = lambda t, st=body: S.append(Paragraph(t, st))
W = 170 * mm

def fig(path, caption, w=W):
    im = PI.open(path); h = w * im.height / im.width
    S.append(KeepTogether([Image(path, width=w, height=h), Paragraph(caption, cap)]))

def table(rows, widths, caption, right_cols=None, bold_row=None):
    data = []
    for i, r in enumerate(rows):
        st = []
        for j, c in enumerate(r):
            b = i == 0 or i == bold_row
            st.append(Paragraph(str(c), (celrb if b else celr) if (j in right_cols if right_cols is not None else j >= 1) else (cellb if b else cell)))
        data.append(st)
    t = Table(data, colWidths=widths, repeatRows=1)
    sty = [('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#b8b8b8')), ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#d9e2f3')),
           ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3)]
    if bold_row: sty.append(('BACKGROUND', (0, bold_row), (-1, bold_row), colors.HexColor('#eef2f9')))
    t.setStyle(TableStyle(sty))
    S.append(KeepTogether([Paragraph(caption, cap), t, Spacer(1, 8)]))

# ---------------------------------------------------------------- title
P('Crowdfund Compass: Checking a Kickstarter Campaign Before Launch', title)
P('Group 11: Alexandre Arcauz, Nico Braun, Fedor Kleymenov · Business Analytics &amp; Data Science Applications (Prof. Ivo Blohm), '
  'University of St. Gallen · 8 December 2026 · Live app: crowdfund-compass.streamlit.app', byline)

# ---------------------------------------------------------------- 1
P('1. The problem: a missed goal means no money at all', h1)
P('Kickstarter works on an all-or-nothing basis. A campaign that does not reach its goal by the deadline receives nothing, and according to '
  'Kickstarter\'s own statistics (1 January 2026) only 42.7% of all campaigns ever launched were funded. Most of the choices that decide the '
  'outcome are made before the launch: the goal, the length of the campaign, the launch date, whether there is a video, whether fans could sign up '
  'on a pre-launch page, and how long the team prepared. Once the campaign is live they are hard or impossible to change.')
P('Two people have to decide at that point. The <b>founder</b> has one plan and must decide whether to launch it as it is, change it, or rethink it. '
  'The <b>coach</b> (for example at a university start-up centre) looks after many teams with little time and must decide which teams to see first '
  'and what to work on with each of them. Our question is therefore the following: <i>before launch, which campaigns are most at risk, and for '
  'each one, which change is linked to the biggest rise in its chance of being funded?</i> This is a prediction task, not a causal one. '
  'The model learns what funded campaigns had in common, so we always say that a change is "linked to" a higher chance, never that it causes it.')
P('In our proposal of 7 November we expected the goal to be the key: the lower the goal, the higher the chance. The Kaggle data we planned to use '
  'supported this, with 55% of campaigns funded under $1,000 and 10% above $100,000. We come back to this hypothesis in Section 4.2.')

# ---------------------------------------------------------------- 2
P('2. The data', h1)
P('Our proposal used the well-known Kaggle file (378,661 campaigns from 2009 to 2017, five inputs). After the feedback of 10 November ("more data, '
  'many more inputs") we switched to the public crawls published by Web Robots (webrobots.io), which regularly save the projects listed on '
  'Kickstarter\'s public pages. We used 24 crawls from March 2016 to November 2026. Because the same project appears in many crawls, our script '
  '<i>merge_v2.py</i> keeps one row per project in the latest state any crawl saw. This gives 488,967 campaigns, of which 430,082 have a final '
  'outcome (funded or failed); live, cancelled and suspended projects are dropped. The first version of the merge contained two errors (a missing '
  'video field was read as "no video", and the subcategory was copied into the main category); both were fixed. Campaigns launched from July 2026 '
  'on ended after the last full crawl, so they are excluded, and the 2026 test set only covers January to June.')
P('Before modelling we compared our counts with Kickstarter\'s official totals (Figure 1). This was the most important finding of the project. '
  'We hold about 85% of all funded campaigns but only 47% of the unsuccessful ones. Failed campaigns largely disappear from the public lists after '
  'they end, and in 29 large categories the lists show only a limited number of projects (about 2,200–2,300 per crawl), which tilts what stays '
  'visible towards successful projects.')
fig('/home/claude/report2/fig1_coverage.png', 'Figure 1. Campaigns that ended before 1 January 2026: Kickstarter\'s official totals and what our data holds. '
    'Unsuccessful = failed, cancelled or suspended, counted the same way on both sides.')
P('This has two consequences. First, funding rates in our data are too high: tabletop games launched in 2024 were 94% funded in our data but 80% '
  'according to Kickstarter (5,314 of 6,646). Second, a model can look good simply by knowing which categories the crawler covers well; the overall '
  'AUC of our model (0.917) is flattering for that reason. We therefore (1) judge models only inside categories (Section 3.3), (2) show every chance '
  'as a range between an estimate from our data and one adjusted to Kickstarter\'s official rates (Section 4.3), and (3) give coaching slots by rank '
  'rather than by a fixed percentage. These steps reduce the problem but cannot remove it: the failed campaigns we do hold may differ from the hidden ones.')

# ---------------------------------------------------------------- 3
P('3. The inputs and how we tested the models', h1)
P('3.1 Only what a founder knows before launch', h2)
P('Every input must be known on the day of the decision. Results of the campaign (money pledged, backers, "staff pick", "spotlight") and every '
  'field that describes when a project was crawled are excluded. A founder\'s track record only counts campaigns that ended before this launch; '
  'we recomputed it on 695 sampled rows with separate, slower code and found 0 mismatches. We started from a longer list of candidates and kept '
  'the 32 inputs that improved the within-category test on data that does not touch the test years. Crowding (launches in the same category in '
  'the previous week), city size and three category averages were dropped (the averages mostly measured crawler coverage: 0.840 without them '
  'against 0.823 with them on one split, 0.828 against 0.820 on another), as was the share of capital letters in the title.')
table([['Area', 'Inputs', 'Examples'],
       ['Ambition', '5', 'goal in USD, goal compared with the category median, goal per day, length, round-number goal'],
       ['Timing', '4', 'launch month and weekday, Christmas window, days of preparation'],
       ['Pitch', '12', 'length and readability of title and blurb, tone, digits and symbols, words such as "you", "we", "new"'],
       ['Founder', '5', 'earlier campaigns, how many were funded, success rate, first-timer, time since the last one'],
       ['Presentation', '2', 'video, pre-launch page'],
       ['Product and market', '4', 'category, main category, country, text score (TF-IDF on title and blurb)']],
      [32 * mm, 16 * mm, 122 * mm], 'Table 1. The 32 inputs in six areas (details in notebook 02 and docs/feature_role_table.md).', right_cols=[1])
P('Two inputs needed extra care. The video and pre-launch fields only exist in crawls from December 2023 on, and whether an older project was still '
  'listed then depends on its outcome: in 2022, 97.3% of campaigns with an unknown value were funded, against 67.8% with a known one. A model '
  'trained on all years would learn this pattern, which no longer exists for new campaigns. We therefore train the final model only on launches from '
  '2023 on, where both fields are known for every campaign, and never use a "missing" flag. The text score is a logistic regression on TF-IDF word '
  'weights of the title and blurb; on training rows it is scored out-of-fold, so no row is scored by a model that saw it.')
P('3.2 Split by time', h2)
P('We split by launch date, as the app will be used: train on 2023–2024 (43,904 campaigns), select and calibrate on 2024 with a model trained on '
  '2023, and test on 2025 (26,533 campaigns) and January–June 2026 (12,990). Settings were tuned with <i>GridSearchCV</i> and <i>TimeSeriesSplit</i>, '
  'so tuning never uses later campaigns to predict earlier ones. For XGBoost the grid had 3 tree depths × 2 learning rates × 2 numbers of trees, '
  'i.e. 12 versions; the best was 400 trees of depth 3 with a learning rate of 0.03. Two honest caveats: the 2025 year was also used after the '
  'model comparison (for the 11.5% cut and the rule comparisons in Section 4.4), so it is not an untouched test set, and 1,492 of the 43,904 '
  'training campaigns (3.4%) ended after 1 January 2025. We read 2025 as a retrospective evaluation on later launches.')
P('3.3 The metric', h2)
P('Our headline metric is the AUC within category. Take one funded and one failed campaign from the same category: the AUC is how often the model '
  'gives the funded one the higher chance (0.5 = coin flip, 1 = always right). We compute it inside each of the 163 categories that have both outcomes '
  'in 2025 (26,508 of the 26,533 campaigns) and average by size. Comparing inside categories removes most of the advantage a model gets from the '
  'crawler\'s uneven coverage. We also report accuracy and F1, and for the coach a business metric: the share of all failures a coach reaches with a '
  'fixed number of slots.')

# ---------------------------------------------------------------- 4
P('4. Results', h1)
P('4.1 The data mattered more than the algorithm', h2)
table([['Model', 'AUC within category 2025', 'Overall AUC', 'Accuracy', 'F1', 'AUC within category Jan–Jun 2026'],
       ['Baseline: always "funded"', '0.500', '0.500', '0.708', '0.829', '0.500'],
       ['Baseline: category funding rate', '0.500', '0.825', '0.790', '0.862', '0.500'],
       ['XGBoost, compact Kaggle-style inputs (7 columns)', '0.753', '0.861', '0.804', '0.872', '0.743'],
       ['Decision tree (grid search)', '0.823', '0.895', '0.835', '0.888', '0.829'],
       ['Logistic regression', '0.857', '0.919', '0.854', '0.901', '0.864'],
       ['Random forest (grid search)', '0.858', '0.917', '0.850', '0.899', '0.863'],
       ['XGBoost + goal rule (chosen)', '0.859', '0.917', '0.849', '0.898', '0.866'],
       ['LightGBM + Optuna (beyond class, check only)', '0.866', '0.924', '0.857', '0.903', '0.874']],
      [62 * mm, 24 * mm, 20 * mm, 18 * mm, 16 * mm, 30 * mm],
      'Table 2. All models trained on 2023–2024 and evaluated on the 2025 test year (last column: January–June 2026).', bold_row=7)
P('Two things stand out in Table 2. The inputs made the difference: with a compact Kaggle-style input set the same algorithm reaches 0.753, with our '
  '32 inputs 0.859. The algorithm hardly did: logistic regression, random forest and XGBoost lie within 0.002 of each other. Our chosen model ranks '
  'a funded campaign above a failed one of the same category 86 times out of 100 in 2025, and 87 times in the first half of 2026. At a threshold of '
  '0.5 it finds 63% of the failures (4,853 of 7,738), and when it predicts a failure it is right 81% of the time.')
P('We kept XGBoost because it accepts one rule that the others do not: a monotone constraint so that raising the goal alone can never raise the '
  'chance. Without it, the model said for 6% of campaigns that a lower goal lowers the chance, which would be absurd advice. The rule cost nothing '
  '(0.859 with and without it). LightGBM tuned with Optuna was 0.007 better, which we did not judge worth leaving the class methods for.')
fig('/home/claude/report2/fig2_models.png', 'Figure 2. Ranking quality inside categories on the 2025 test year. The dotted line marks a coin flip.', w=150 * mm)
P('4.2 The hypothesis was only half right', h2)
P('In the raw numbers our hypothesis holds: in our data 89% of campaigns under $1,000 were funded, against 20% above $100,000. Inside the model, '
  'however, the picture changes (Figure 3). SHAP values split each prediction into the contribution of every input; summed by area, the product type '
  'and market explain 34% and the founder\'s track record 23%, while the goal and length explain 19%. Large goals tend to come with other things, '
  'such as the kind of product and the founder\'s experience, and once those are accounted for the goal matters much less. The four areas a founder '
  'can still change before launch (ambition, presentation, timing, pitch) carry 43% together.')
fig('/home/claude/report2/fig3_shap.png', 'Figure 3. Share of the model\'s explanation by area on the 2025 test year (mean absolute SHAP). '
    'Blue: what a founder can still change before launch.', w=150 * mm)
P('The same shows in the advice. The app tries one change at a time and recomputes the chance. On 4,000 campaigns of 2025, the change with the '
  'largest median gain when it was offered was opening a pre-launch page (+10.8 points), followed by longer preparation (+6.7); lowering the goal '
  'came third (+4.6). These are differences in the model\'s estimate, not measured effects: a pre-launch page stands for real groundwork, and opening '
  'one the day before launch will not add ten points.')
P('4.3 From a score to a chance and a verdict', h2)
P('Three steps turn the model\'s output into what a founder sees. First, Platt scaling, learned on 2024, makes the percentages honest: the largest '
  'gap between predicted and observed funding rates over ten groups falls from 9.5 to 4.7 points. Second, because our data is too optimistic, a second '
  'estimate moves each chance to Kickstarter\'s official rate for its main category; on 2025 the mean chance falls from 69% to 52%. The app shows the '
  'range between the two estimates and its middle (median width 14.5 points). We could check the middle against only one public figure: tabletop '
  'games launched in 2024 get a middle of 78%, against an official 80%. Third, a simple rule gives the verdict: <b>Rethink</b> if the lower end of the '
  'range is below 11.5%, <b>Adjust</b> if one tested change adds at least 5 points, otherwise <b>Launch</b>. On 4,000 campaigns of 2025 this gives '
  '17% Rethink, 32% Adjust and 51% Launch.')
P('4.4 The coach test: is the model better than a rule of thumb?', h2)
P('A coach does not need a perfect chance but a good order. We re-weighted the 2025 campaigns to Kickstarter\'s official mix, in which 56% of '
  'campaigns fail, and gave the coach time for 30% of the teams. Since a coach who sees 30% of the teams can reach at most 30 ÷ 56 = 53.6% of the '
  'failures, that is the ceiling. Ranking teams by the lower end of their range, the model reaches 51.1% of all failures, and 95% of the teams it '
  'selects did fail (Figure 4). To be fair we did not only compare it with category rules but also with what a coach could keep on paper: three yes/no '
  'questions (first campaign, no pre-launch page, goal above $10,000), and a one-page scorecard combining those questions with the subcategory\'s rate.')
fig('/home/claude/report2/fig4_coach.png', 'Figure 4. Share of all failed campaigns among the 30% of teams a coach sees, by selection rule '
    '(2025, re-weighted to Kickstarter\'s official mix).', w=150 * mm)
P('Per 100 campaigns, the model finds about 29 failing teams, the scorecard 27 and the best category rule 25. Against a rule a coach could keep on '
  'paper, the model therefore adds about two failing teams per 100, not four. We froze every setting on 16 November and re-ran the test once on '
  'January–June 2026: the model again reached 51.1% of the failures, 6.1 points more than the best category rule (95% bootstrap interval 5.5 to 7.0) '
  'and 3.2 points more than the scorecard. This re-test is retrospective, since some 2026 results had been seen before the freeze. Both tests measure '
  'who gets flagged, not how much coaching helps.')
P('4.5 Where it works and where it does not', h2)
P('Ranking quality differs by main category, from 0.901 for comics and 0.887 for fashion down to 0.757 for film, 0.756 for dance and 0.752 for '
  'theatre. A walk-forward test (train on the past, test on the next year, without text and presentation inputs) rises from 0.787 in 2019 to 0.855 '
  'in 2026, and the model scores higher in the 29 capped categories (0.866) than in the others (0.850). Both patterns suggest that part of the '
  'score is still inflated by the missing failures: 0.86 is the value in our data, and the value on all of Kickstarter is unknown.')

# ---------------------------------------------------------------- 5
P('5. The app', h1)
P('Crowdfund Compass is a Streamlit app with four pages. <b>Check-up</b> takes a plan in four steps (product, money and timing, preparation, track '
  'record) and returns the verdict, the chance as a range, the best tested change, a "try it yourself" panel, a plain explanation path from a '
  'depth-3 decision tree, a goal finder and ten similar past campaigns. Our running example is Lea, a student with a board game, a $15,000 goal, '
  '30 days, a video and no pre-launch page: Adjust, about 40% (between 23% and 60%). With a pre-launch page the estimate moves to 63%, and with '
  '21 days and three months of preparation to 74%, without changing the game. The <b>Coach view</b> takes a CSV file of all teams and the coach\'s '
  'capacity, and returns one ranked list with the coaching slots marked, a coach map (chance against the gain of the best change) and a download. '
  '<b>Home</b> and <b>How it works</b> explain the tool and how far to trust it.')
P('The code is on GitHub and deployed on Streamlit Community Cloud; every push to the deployed branch redeploys the app. The app loads the trained '
  'XGBoost model and the text model once (cached), turns the form or each uploaded row into the 32 inputs with the same feature code as in training, '
  'and scores every plan live. The model files are about 5 MB and contain no raw data, and package versions are pinned in requirements.txt. Before '
  'each update, Streamlit\'s AppTest runs every page and a script checks that the app gives the same numbers as the notebooks.')

# ---------------------------------------------------------------- 6
P('6. What we learned, and the limits', h1)
P('The most useful work was on the data, not on the model. Building 32 pre-launch inputs lifted the ranking from 0.75 to 0.86, while switching '
  'between the best class models changed it by 0.002. The biggest risk was also in the data: without the comparison with Kickstarter\'s official '
  'totals we would have reported a flattering overall AUC of 0.92 and chances that were far too high. Our hypothesis was only half right: big goals '
  'are funded less often, but mostly because of what is being made and who makes it.')
P('There are clear limits. Everything is association in past campaigns, and the app does not prove that a change causes a better result. The '
  'remaining selection bias cannot be measured with our data, so all quality figures hold "in our data". Neither test year is fully untouched. The '
  'coaching test shows who is flagged, not whether coaching helps; that would need a study with real coaches. Cancelled campaigns are left out of '
  'the model, the official rates are all-time averages per main category, and earlier failures of a founder are under-recorded, so track records '
  'look better than they are. Finally, the model predicts reaching the goal on Kickstarter, not whether the product or the company will succeed.')

# ---------------------------------------------------------------- 7
P('7. Conclusion', h1)
P('Crowdfund Compass gives a founder and a coach a pre-launch check that is honest about its uncertainty. On campaigns it had never seen, the model '
  'ranks a funded campaign above a failed one of the same category 86 times out of 100, and a coach using it reaches about 29 failing teams per 100 '
  'campaigns, against 27 with a good paper scorecard. The tool should be used as a way to decide who to talk to first and what to discuss, '
  'together with the coach\'s own judgement, not as a promise of funding.')

P('AI use and sources', h1)
P('We used Claude (Anthropic) to write and debug most of the code, merge the data, run the analyses, build the app and the slides, and draft the texts '
  'of the notebooks and of this report. ChatGPT (OpenAI) gave critical outside reviews of the code, the documents and the app. The AI tools '
  'suggested options, but the group decided on the question and the two users, the switch to the Web Robots data, the leak rule for video and '
  'pre-launch page, the headline metric, the inputs that were dropped, XGBoost with the goal rule, the verdict thresholds and the 30% capacity, and '
  'every part of the analysis can be explained by a group member. Every step is recorded in docs/ai_use_log.md.')
P('Data: Kickstarter projects, Web Robots, "Kickstarter Datasets", <link href="https://webrobots.io/kickstarter-datasets/" color="#1155cc"><u>https://webrobots.io/kickstarter-datasets/</u></link> (24 crawls, March 2016 to November 2026, downloaded 16 November 2026). Official totals: Kickstarter stats page, <link href="https://www.kickstarter.com/help/stats" color="#1155cc"><u>https://www.kickstarter.com/help/stats</u></link> (last updated 1 January 2026). Code, notebooks 01–05 and all result files: Group11_Crowdfund_Compass.zip and <link href="https://github.com/fedorkleymenov-sketch/crowdfund-compass" color="#1155cc"><u>github.com/fedorkleymenov-sketch/crowdfund-compass</u></link>.', src)

def footer(c, d):
    c.saveState(); c.setFont('C', 9); c.setFillColor(GREY); c.drawCentredString(A4[0] / 2, 12 * mm, f'Group 11 · page {d.page}'); c.restoreState()

doc = SimpleDocTemplate('/home/claude/report2/Group11_report.pdf', pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=20 * mm, bottomMargin=22 * mm,
                        title='Crowdfund Compass: Checking a Kickstarter Campaign Before Launch', author='Group 11')
doc.build(S, onFirstPage=footer, onLaterPages=footer)
print('ok')
