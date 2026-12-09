// The talk «Crowdfund Compass · Lea's story». One entry per page, one step per press of →.
// sp: A = Alexandre (the story), N = Nico (the coach), F = Fedor (how we built it, feasibility; leads the Q&A).
// say = what to say (learn it, then say it in your own words); keys = the keywords shown big in the presenter view.
// beat = seconds of silence/clicks planned after the words. Every number: tools/best_idea.py (best.js),
// ../talk/tools/compute.py (data.js) or docs/results.md; see SOURCES.md.
window.TALK = {
 "title": "Crowdfund Compass",
 "header": "CROWDFUND COMPASS  ·  BUSINESS ANALYTICS & DATA SCIENCE  ·  HSG",
 "footer": "Group 11 · Alexandre Arcauz · Fedor Kleymenov · Nico Braun · 9 December 2026",
 "date": "9 December 2026",
 "target": 450,
 "limit": 480,
 "wpm": 140,
 "wpmBy": {
  "N": 130,
  "F": 128
 },
 "speakers": {
  "A": "Alexandre",
  "N": "Nico",
  "F": "Fedor"
 },
 "slides": [
  {
   "id": "title",
   "title": "Title",
   "section": "",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Title, compass, mountains",
     "beat": 2.5,
     "keys": "Group 11 · Nico, Fedor, Alexandre · «scan the code, follow on your phone» · wait 3 s",
     "say": "Hi everyone, we're Group 11: Nico, Fedor and me, Alexandre. This is Crowdfund Compass. Scan the code and follow along on your phone: the app is live."
    }
   ],
   "source": "—",
   "caveat": "The clock starts on the first → (or T)."
  },
  {
   "id": "twousers",
   "title": "One app, two users",
   "section": "Overview",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Two doors: founder and coach",
     "beat": 0.7,
     "keys": "one app, two users · founder: is my plan good enough, what to change? · coach: who needs help first? · both before launch",
     "say": "One app, two users. A founder asks: is my plan good enough, and what should I change? A coach asks: who needs my help first? Both before launch."
    },
    {
     "sp": "A",
     "cue": "The three parts of the talk",
     "beat": 0.5,
     "keys": "I: the founder · Nico: the coach · Fedor: the close + Q&A on how we built it",
     "say": "I show the founder, Nico the coach, and Fedor closes and takes your questions on how we built it."
    }
   ],
   "source": "App Home page: two doors, founder (Check-up) and coach (Coach view).",
   "caveat": "—"
  },
  {
   "id": "lea",
   "title": "Meet Lea",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The game box: Alpine Trails",
     "beat": 0.7,
     "keys": "Lea: invented, her plan = the app's real example · 23, HSG · Alpine Trails",
     "say": "Meet Lea: invented, but her plan is our app's real example. She studies at HSG and designed Alpine Trails, a board game about hiking the Alps."
    },
    {
     "sp": "A",
     "cue": "$9,000 · no bank · Kickstarter",
     "beat": 0.7,
     "keys": "needs $9,000 to print · no bank → Kickstarter",
     "say": "To print it she needs 9,000 dollars. No bank lends that to a student, so: Kickstarter."
    }
   ],
   "source": "Alpine Trails = the app's built-in example (app.py, DEFAULT).",
   "caveat": "Say that Lea is invented."
  },
  {
   "id": "leaplan",
   "title": "Lea's first plan",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Her plan, choice by choice, with her reasons",
     "beat": 0.7,
     "keys": "goal $15,000 = $9,000 + buffer · 30 days like 4 in 10 · video (uncle) · 1 month prep · no pre-launch page (never heard of it)",
     "say": "Her first plan: 15,000, her 9,000 plus a buffer. 30 days, like 4 in 10 campaigns. A video. A month to prepare. No pre-launch page: she has never heard of one."
    }
   ],
   "source": "Plan = app example. 40.4% of campaigns 2023–26 run 30 days (similar.parquet).",
   "caveat": "Her reasons are the story; the plan and the 4 in 10 are data."
  },
  {
   "id": "allornothing",
   "title": "All or nothing",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The bar fills toward $15,000",
     "beat": 0.7,
     "keys": "her risk: all or nothing",
     "say": "But Kickstarter is all or nothing."
    },
    {
     "sp": "A",
     "cue": "$14,000 … $0",
     "beat": 1.5,
     "keys": "collects 14,000 → gets zero",
     "say": "Collect 14,000 of 15,000, and she gets zero."
    }
   ],
   "source": "Kickstarter rules.",
   "caveat": "Pause after «zero»."
  },
  {
   "id": "odds",
   "title": "43 out of 100",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "100 game pieces, 57 fall",
     "beat": 0.7,
     "keys": "only 43 / 100 funded",
     "say": "And only 43 out of 100 campaigns reach their goal, by Kickstarter's own numbers."
    }
   ],
   "source": "Kickstarter stats page, 1 January 2026: 42.7%.",
   "caveat": "—"
  },
  {
   "id": "advice",
   "title": "Everybody has advice",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Three speech bubbles",
     "beat": 0.7,
     "keys": "friend: ask for less · uncle: video · internet: Reddit",
     "say": "Lea asks around. Her friend: ask for less money. Her uncle: make a video. The internet: post it on Reddit."
    },
    {
     "sp": "A",
     "cue": "Our hypothesis, 7 November",
     "beat": 0.7,
     "keys": "7 Nov, our hypothesis = her friend: lower goal → higher chance · 55% vs 10%",
     "say": "Her friend's advice was also our hypothesis on 7 November: the lower the goal, the higher the chance. The old data agreed: 55 percent funded under 1,000 dollars, 10 above 100,000."
    }
   ],
   "source": "Our proposal, 7 November 2026 (Kaggle file).",
   "caveat": "The course's «initial hypothesis»: say the date."
  },
  {
   "id": "checkup",
   "title": "Lea opens the app",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The form, four blocks",
     "beat": 0.7,
     "keys": "instead of guessing: the Check-up · 4 blocks · 2 minutes · «on your phone: Check my campaign → Lea's plan»",
     "say": "Instead of guessing, Lea opens Crowdfund Compass and enters her plan. On your phone, Check my campaign shows it."
    }
   ],
   "source": "App screenshot, Check-up form with the example.",
   "caveat": "—"
  },
  {
   "id": "verdict",
   "title": "The verdict",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Adjust · 40% (23–60)",
     "beat": 0.7,
     "keys": "verdict: Adjust · about 40%, range 23–60 · two estimates: our data · adjusted to Kickstarter's official rates",
     "say": "Her verdict: Adjust. About 40 percent, between 23 and 60. The range comes from two estimates: one from our data, one adjusted to Kickstarter's official rates."
    },
    {
     "sp": "A",
     "cue": "The three verdicts",
     "beat": 0.7,
     "keys": "Launch = no change stands out · Adjust = one tested change moves the estimate 5+ points · Rethink = even the cautious end very low",
     "say": "Launch: no single change stands out. Adjust: one tested change moves the estimate by at least five points. Rethink: it needs more than a fix."
    }
   ],
   "source": "advice.py verdict(): Rethink if the low end < 11.5%; Adjust if one change adds ≥ 5 points; otherwise Launch.",
   "caveat": "The range in one sentence here: no later slide explains it (details in the Q&A)."
  },
  {
   "id": "why",
   "title": "Why this result?",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The four scores",
     "beat": 0.7,
     "keys": "why: pitch + timing strong · ambition + presentation weak",
     "say": "And why: strong pitch and timing, weak ambition and presentation."
    }
   ],
   "source": "App screenshot, «Why this result?» (83 / 69 / 18 / 20).",
   "caveat": "First slide to drop if a rehearsal runs over 7:45."
  },
  {
   "id": "bestmove",
   "title": "Her best move",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Best move: a pre-launch page",
     "beat": 0.7,
     "keys": "best move: pre-launch page · fans sign up before day one · 3 in 4 board games have one, Lea not",
     "say": "Her best move: a pre-launch page, where fans sign up before day one. In our data, 3 in 4 board games have one; Lea doesn't."
    },
    {
     "sp": "A",
     "cue": "She tries it: 40 → 63",
     "beat": 1.5,
     "keys": "she tries it: estimate 40 → 63 · «try it on your phone»",
     "say": "She switches it on: the estimate moves from 40 to 63."
    }
   ],
   "source": "App screenshots; 75.6% of Tabletop Games campaigns 2023–26 with a pre-launch page (similar.parquet).",
   "caveat": "«Linked to», never «causes»."
  },
  {
   "id": "trail",
   "title": "Lea climbs",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The trail: page 63",
     "beat": 0.7,
     "keys": "1. pre-launch page: 63 · build fans first",
     "say": "Now she decides, step by step, each change added to the last. The pre-launch page: 63."
    },
    {
     "sp": "A",
     "cue": "Goal $9,000: 69",
     "beat": 0.7,
     "keys": "2. goal 9,000 = her real cost: 69 · friend half right · never below her minimum budget",
     "say": "She asks for the 9,000 she really needs: 69. Her friend was half right."
    },
    {
     "sp": "A",
     "cue": "21 days 72 · 90 days 74 · handover Nico",
     "beat": 1.5,
     "keys": "3. 21 days: 72 · 4. prepare 90 days: 74 · same game: 40 → 74 (model estimate) · «And Lea's coach? Nico.»",
     "say": "21 days instead of 30: 72. Three months to prepare: 74. Same game: 40 to 74 in the model's estimate. And Lea's coach? Nico."
    }
   ],
   "source": "data.js alpine.stack (middle estimates 40.4 → 62.6 → 69.0 → 72.5 → 73.7).",
   "caveat": "Patterns, not promises."
  },
  {
   "id": "coach",
   "title": "Lea's coach",
   "section": "Part 2 · The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "100 teams, 30 slots",
     "beat": 0.7,
     "keys": "the coach: 100 teams · time for 30 · who first?",
     "say": "Lea's coach has 100 teams and time for 30. Who gets help first?"
    }
   ],
   "source": "docs/results.md: coach capacity 30%.",
   "caveat": "—"
  },
  {
   "id": "coachupload",
   "title": "Coach view: the input",
   "section": "Part 2 · The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "Upload + slider",
     "beat": 0.7,
     "keys": "Coach view: one row per team (CSV template) · slider: how many can I coach? · «on your phone: Coach view»",
     "say": "In the Coach view, she uploads one row per team, the same inputs as Lea, and sets how many she can coach. On your phone: Coach view."
    }
   ],
   "source": "App screenshot, Coach view (example cohort of six teams built in).",
   "caveat": "—"
  },
  {
   "id": "coachmap",
   "title": "Coach view: the map",
   "section": "Part 2 · The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "The coach map",
     "beat": 0.7,
     "keys": "map: each dot a team · → middle estimate · ↑ what its best tested change adds · ringed = gets a slot",
     "say": "Each dot is a team: right means a higher estimate, up means its best tested change adds more. Ringed dots get a slot."
    },
    {
     "sp": "N",
     "cue": "Bottom left",
     "beat": 0.7,
     "keys": "bottom left: low chance, no quick fix → needs her most",
     "say": "Bottom left needs her most: low chance, no quick fix."
    }
   ],
   "source": "App screenshot, coach map.",
   "caveat": "—"
  },
  {
   "id": "coachlist",
   "title": "Coach view: the list",
   "section": "Part 2 · The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "The ranked list",
     "beat": 0.7,
     "keys": "list: riskiest first · verdict · chance · best move · green line = her capacity · shaded: #1 and #2 get the slots (= ringed on the map)",
     "say": "Riskiest first, with verdict, chance and best move. Above the green line, numbers one and two get her slots: the two ringed on the map."
    },
    {
     "sp": "N",
     "cue": "#1 BudgetBuddy · #4 Lea",
     "beat": 0.5,
     "keys": "#1 BudgetBuddy, an AI app: 1% → slot, a «rethink» talk · #4 Lea's game: no slot, same best move · 2025 test: 29 vs 27 failing teams found per 100 (paper scorecard) · «Fedor?»",
     "say": "Number one, BudgetBuddy, 1 percent: a slot, for an honest rethink talk. Number four, Lea's game: no slot, same best move. In our 2025 test, this list found about 29 teams that later failed, against 27 for a paper scorecard. Fedor?"
    }
   ],
   "source": "App screenshot, ranked list (example cohort).",
   "caveat": "—"
  },
  {
   "id": "close",
   "title": "Where it fails, and close",
   "section": "",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Not perfect: comics best, theatre + film weakest",
     "beat": 0.7,
     "keys": "how we built it → backup slides (489,000 campaigns · XGBoost · 86/100) · not perfect: best comics, weakest theatre & film · patterns, not causes",
     "say": "How we built it, our own data on 489,000 campaigns and an XGBoost model right 86 times out of 100, is in our backup slides for your questions. It's not perfect. It works best for comics and is weakest for theatre and film. And it shows what funded campaigns had in common, not what made them work."
    },
    {
     "sp": "F",
     "cue": "Live · scan · Lea needs a compass",
     "beat": 2,
     "keys": "live on Streamlit Cloud · recalculates at every change · «scan the code and try it» · «Lea doesn't need luck. She needs a compass.» · thank you",
     "say": "It runs live on Streamlit Cloud and recalculates every time you change your plan. Scan the code and try it. Lea doesn't need luck. She needs a compass. Thank you."
    }
   ],
   "source": "docs/results.md, AUC within category by main category, 2025.",
   "caveat": "Details (inputs, calibration, the range, the other models) are for the Q&A."
  },
  {
   "id": "backup3",
   "title": "Backup · Part 3 · How we built it",
   "section": "Backup · How we built it",
   "theme": "paper",
   "backup": true,
   "steps": [
    {
     "sp": "F",
     "beat": 0,
     "cue": "Backup: jump here in the Q&A",
     "keys": "Q&A only · 19 data · 20 how the model decides · 21 test · 22 models",
     "say": "Backup for the Q&A: the data, how the model decides, the test and the model comparison."
    }
   ],
   "source": "Fedor's slides, moved to the backup on 9 December.",
   "caveat": ""
  },
  {
   "id": "data",
   "title": "The data",
   "section": "Backup · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Kaggle stops in 2017 → our own: 489,000",
     "beat": 0.7,
     "keys": "proposal: the Kaggle dataset · stops in 2017 → we collected our own · 489,000 Kickstarter campaigns, up to 2026",
     "say": "First, the data. Our proposal planned to use the Kaggle dataset, but it stops in 2017. So we collected our own: 489,000 Kickstarter campaigns, up to 2026."
    },
    {
     "sp": "F",
     "cue": "The problem: 85% vs 47%",
     "beat": 0.7,
     "keys": "problem: a failed campaign drops out of Kickstarter's public lists → the snapshots miss it · 85% of funded · only 47% of those that didn't make it → a range, not one number",
     "say": "We quickly hit a problem: when a campaign fails, Kickstarter stops showing it in its public lists, so the snapshots often miss it. We still have 85 percent of the funded campaigns, but only 47 percent of the ones that didn't make it. That's why the app shows a range, not one number."
    }
   ],
   "source": "README (488,967 campaigns); docs/semantic_layer.md (85% / 47%).",
   "caveat": "—",
   "backup": true
  },
  {
   "id": "xgb",
   "title": "How the model decides",
   "section": "Backup · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "beat": 0.7,
     "cue": "32 inputs, 6 groups",
     "keys": "XGBoost reads 32 things known before launch · ambition · timing · pitch · founder · presentation · product",
     "say": "The model is XGBoost. It reads 32 things a founder knows before launch, in six groups: the ambition, the timing, the pitch, the founder, the presentation and the product."
    },
    {
     "sp": "F",
     "beat": 0.7,
     "cue": "One tree, Lea's path · × 400",
     "keys": "400 small decision trees · Lea's path: no strong track record → no pre-launch page → goal above $10,000 → 18% funded · each tree fixes the last ones' mistakes → together: Lea 40%",
     "say": "XGBoost is a team of 400 small decision trees. Here is one, with Lea's path: no strong track record, no pre-launch page, a goal above 10,000 dollars. Past campaigns like that: 18 percent funded. Each new tree corrects the mistakes of the ones before, and together they give Lea's 40 percent."
    }
   ],
   "source": "Tree: META['tree'] in app/models/meta.json (depth-3 tree, notebook 04 §8: 780 of 4,245 training campaigns funded on Lea's path). XGBoost: 400 trees, depth 3, learning rate 0.03 (notebook 03).",
   "caveat": "The tree shown is the small explanation tree the app uses, built like the trees inside XGBoost; XGBoost adds up 400 of them.",
   "backup": true
  },
  {
   "id": "test",
   "title": "Tested on the future",
   "section": "Backup · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "learns 2023–24 → predicts 2025",
     "beat": 0.7,
     "keys": "trained on 2023–24 (about 44,000 campaigns) · tested on 2025, never seen · re-tested on 2026",
     "say": "Then we tested it the way the app is used: it learned from 2023 and 2024, about 44,000 campaigns, and had to predict 2025, a year it had never seen."
    },
    {
     "sp": "F",
     "cue": "86 out of 100 · hypothesis",
     "beat": 0.7,
     "keys": "one funded + one failed, same type → picks the funded one 86 / 100 · 87 on 2026 · hypothesis: goal matters, what you make + track record more",
     "say": "Take one funded and one failed campaign of the same type: it picks the funded one 86 times out of 100, and 87 on the first half of 2026. And our hypothesis? The goal matters, but what you make and your track record matter more."
    }
   ],
   "source": "data.js test; docs/results.md (XGBoost, 32 inputs, 43,904 training campaigns).",
   "caveat": "Details (inputs, calibration, range, other models) are for the Q&A.",
   "backup": true
  },
  {
   "id": "models",
   "title": "Which model?",
   "section": "Backup · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "All class models: tree 0.82 · the rest ≈ 0.86",
     "beat": 0.7,
     "keys": "every model, same data · tree 0.82 · logistic regression, random forest, XGBoost ≈ 0.86 → model choice barely mattered, the data work did",
     "say": "We tested every model on the same data. The decision tree gets 0.82; logistic regression, random forest and XGBoost all land around 0.86. So the model choice barely mattered. The data work did."
    },
    {
     "sp": "F",
     "cue": "Why XGBoost: one rule",
     "beat": 0.7,
     "keys": "kept XGBoost: we could give it one rule · a higher goal never raises your chances · otherwise: «ask for more money»",
     "say": "We kept XGBoost because we could give it one rule: a higher goal can never raise your chances. Otherwise the app would sometimes tell you to ask for more money."
    }
   ],
   "source": "docs/results.md, section 2 (AUC within category, test 2025): category rule 0.500, decision tree 0.823, logistic regression 0.857, random forest 0.858, XGBoost 0.859.",
   "caveat": "The goal rule (monotone constraint) is beyond class. LightGBM (beyond class) 0.866: for the Q&A.",
   "backup": true
  }
 ]
};
