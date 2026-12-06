// The talk «Crowdfund Compass · Lea's story». One entry per page, one step per press of →.
// sp: A = Alex (the story), N = Nico (the coach), F = Fedor (how we built it, feasibility; leads the Q&A).
// say = what to say (learn it, then say it in your own words); keys = the keywords shown big in the presenter view.
// beat = seconds of silence/clicks planned after the words. Every number: tools/best_idea.py (best.js),
// ../talk/tools/compute.py (data.js) or docs/results.md; see SOURCES.md.
window.TALK = {
 "title": "Crowdfund Compass",
 "header": "CROWDFUND COMPASS  ·  BUSINESS ANALYTICS & DATA SCIENCE  ·  HSG",
 "footer": "Group 11 · Alex Arcauz · Fedor Kleymenov · Nico Braun · 9 December 2026",
 "date": "9 December 2026",
 "target": 450,
 "limit": 480,
 "wpm": 140,
 "wpmBy": {
  "N": 130,
  "F": 128
 },
 "speakers": {
  "A": "Alex",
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
     "keys": "Group 11 · Nico, Fedor, Alex · «scan the code, follow on your phone» · wait 3 s",
     "say": "Hi everyone, we're Group 11: Nico, Fedor and me, Alex. This is Crowdfund Compass. Scan the code and follow along on your phone: the app is live."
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
     "keys": "I: the founder · Nico: the coach · Fedor: how we built it",
     "say": "I show the founder, Nico the coach, Fedor how we built it."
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
     "keys": "verdict: Adjust · about 40%, range 23–60",
     "say": "Her verdict: Adjust. About 40 percent, between 23 and 60."
    },
    {
     "sp": "A",
     "cue": "The three verdicts",
     "beat": 0.7,
     "keys": "Launch · Adjust = one change adds 5+ points · Rethink = even the cautious end very low",
     "say": "Launch: go. Adjust: one change clearly helps. Rethink: it needs more than a fix."
    }
   ],
   "source": "advice.py verdict(): Rethink if the low end < 11.5%; Adjust if one change adds ≥ 5 points; otherwise Launch.",
   "caveat": "The range is explained by Fedor (slide 21)."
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
     "say": "Her best move: a pre-launch page, where fans sign up before day one. 3 in 4 board games have one; Lea doesn't."
    },
    {
     "sp": "A",
     "cue": "She tries it: 40 → 63",
     "beat": 1.5,
     "keys": "she tries it: 40 → 63 · «try it on your phone»",
     "say": "She switches it on: 40 to 63."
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
     "say": "Now she decides, step by step. The pre-launch page: 63."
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
     "cue": "21 days 72 · 90 days 74",
     "beat": 1.5,
     "keys": "3. 21 days: 72 · 4. prepare 90 days: 74 · same game: 40 → 74 (model estimate)",
     "say": "21 days instead of 30: 72. Three months to prepare: 74. Same game: 40 to 74 in the model's estimate."
    }
   ],
   "source": "data.js alpine.stack (middle estimates 40.4 → 62.6 → 69.0 → 72.5 → 73.7).",
   "caveat": "Patterns, not promises."
  },
  {
   "id": "podium",
   "title": "Is a board game a good idea?",
   "section": "Part 1 · The founder",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Same plan, 75 kinds: the summit",
     "beat": 0.7,
     "keys": "last doubt: is a board game a good idea? · same plan, 75 kinds · top: music + film · #1 folk album 86%",
     "say": "One last doubt: is a board game a good idea? We gave 75 kinds of projects the same good plan. At the top: music and film. Number one, a folk album: 86 percent."
    },
    {
     "sp": "A",
     "cue": "Board game #12 · hardware #7",
     "beat": 0.7,
     "keys": "board game #12 of 75 → Lea's choice holds · best product: hardware 83%",
     "say": "Board games: 12th of 75, so Lea keeps her game. The best product: hardware, 83."
    },
    {
     "sp": "A",
     "cue": "The valley: app 22, website · handover",
     "beat": 0.5,
     "keys": "bottom: app 22%, website last · for a startup: something people can hold · «Nico»",
     "say": "At the bottom: an app, 22, and a website. So for a startup: build something people can hold, not an app. And Lea's coach? Nico."
    }
   ],
   "source": "best.js (reference plan: first campaign, $10,000, 21 days, 60 days of preparation, video, pre-launch page); robust in 12 variants.",
   "caveat": "Film and music are where the model is least sharp (slide 25): a direction, not a promise."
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
     "keys": "map: each dot a team · → chance · ↑ gain of its best move · ringed = gets a slot",
     "say": "Each dot is a team: right means a better chance, up means one change helps more. Ringed dots get a slot."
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
     "keys": "list: riskiest first · verdict · chance · best move · line = her capacity",
     "say": "The list: riskiest first, with verdict, chance and best move."
    },
    {
     "sp": "N",
     "cue": "#1 BudgetBuddy · #4 Lea",
     "beat": 0.7,
     "keys": "#1 BudgetBuddy, an AI app: 1% · #4 Alpine Trails: 40%, open a pre-launch page",
     "say": "Number one: BudgetBuddy, an AI app, 1 percent. Number four: Lea's game."
    }
   ],
   "source": "App screenshot, ranked list (example cohort).",
   "caveat": "—"
  },
  {
   "id": "coachresult",
   "title": "Does it help?",
   "section": "Part 2 · The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "Random 17 · categories 25 · scorecard 27",
     "beat": 0.7,
     "keys": "2025 backtest (official outcome mix) · of 30 picked, really missed: random 17 · weakest categories 25 · scorecard 27",
     "say": "In a backtest on 2025: of 30 teams picked at random, 17 miss their goal. Weakest categories first: 25. A paper scorecard: 27."
    },
    {
     "sp": "N",
     "cue": "Compass 29 · handover",
     "beat": 0.5,
     "keys": "ours: 29 of 30 · same 30 slots: 2 more teams that really missed their goal · «Fedor?»",
     "say": "Ours: 29 of 30. With the same 30 slots, two more teams that really missed their goal. Fedor?"
    }
   ],
   "source": "docs/results.md (stage8_simple_rules.py): per 100, 30 slots: random 16.8, category rule 25, scorecard 27, model 29; held on Jan–Jun 2026.",
   "caveat": "Scorecard = subcategory rate + 3 yes/no questions."
  },
  {
   "id": "data",
   "title": "The data",
   "section": "Part 3 · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "First plan → 24 snapshots → 489,000",
     "beat": 0.7,
     "keys": "first plan: Kaggle, 5 inputs, to 2017 → 24 snapshots · 489,000 campaigns to 2026",
     "say": "Our first plan used the old Kaggle file: five inputs, to 2017. We merged 24 snapshots instead: 489,000 campaigns, up to 2026."
    },
    {
     "sp": "F",
     "cue": "The trap: 85% vs 47%",
     "beat": 0.7,
     "keys": "trap: failures vanish · we keep 85% of funded, 47% of unsuccessful · → within category + a range",
     "say": "The trap: unsuccessful campaigns vanish from public lists. We keep 85 percent of the funded, only 47 percent of the unsuccessful. So we compare within categories and show a range."
    }
   ],
   "source": "README (488,967 campaigns); docs/semantic_layer.md (85% / 47%).",
   "caveat": "—"
  },
  {
   "id": "features",
   "title": "32 inputs",
   "section": "Part 3 · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Six groups, 32 inputs",
     "beat": 0.7,
     "keys": "32 inputs, 6 groups: ambition, timing, pitch, founder, presentation, product",
     "say": "32 inputs in six groups, from ambition to the product itself."
    },
    {
     "sp": "F",
     "cue": "Only what is known before launch",
     "beat": 0.7,
     "keys": "only known before launch · history = ended campaigns only · split by launch date",
     "say": "Only what is known before launch, and the data split by launch date."
    }
   ],
   "source": "docs/results.md: Ambition 5, Timing 4, Pitch 12, Founder 5, Presentation 2, labels 3 + text score.",
   "caveat": "Text score (TF-IDF on title + blurb) is beyond class."
  },
  {
   "id": "model",
   "title": "The model",
   "section": "Part 3 · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Trees × 400 = XGBoost · LR / RF",
     "beat": 0.7,
     "keys": "XGBoost (class): 400 small trees · LR, RF ≈ same → data, not algorithm · rule: higher goal never helps",
     "say": "XGBoost from class: 400 small trees, each fixing the last. Logistic regression and random forest score the same: the data made the difference. One rule: a higher goal never raises the chance."
    },
    {
     "sp": "F",
     "cue": "From score to the app: range, middle, best move",
     "beat": 0.7,
     "keys": "score → Platt: our data (high end) · shifted to official rates (cautious end) · middle · best move = one change at a time",
     "say": "Platt scaling gives the chance in our data, the high end; Kickstarter's official rates, the cautious end; the app shows the middle. The best move: the plan re-scored, one change at a time."
    }
   ],
   "source": "docs/results.md; advice.py (chances, middle on log-odds, fixes: one change per lever, shown if ≥ 2 points).",
   "caveat": "Monotone rule and Platt calibration are beyond class."
  },
  {
   "id": "test",
   "title": "Tested on the future",
   "section": "Part 3 · How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Train 2023–24 · test 2025 · again 2026",
     "beat": 0.7,
     "keys": "train 2023–24 (43,904) · test 2025 · re-test 2026",
     "say": "Tested on the future: trained on 2023 and 2024, about 44,000 campaigns, tested on 2025, and re-tested on 2026."
    },
    {
     "sp": "F",
     "cue": "AUC 0.50 · 0.75 · 0.86",
     "beat": 0.7,
     "keys": "funded vs failed, same kind: right 86 / 100 (87 on 2026) · coin 50 · six classic 75",
     "say": "A funded and a failed campaign of the same kind: ranked right 86 times out of 100, 87 on 2026. A coin flip: 50. Six classic inputs: 75."
    }
   ],
   "source": "data.js test; docs/results.md.",
   "caveat": "—"
  },
  {
   "id": "hypothesis",
   "title": "Back to our hypothesis",
   "section": "Part 3 · Results",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Raw: 89% vs 20%",
     "beat": 0.7,
     "keys": "hypothesis, raw: true · 89% under $1k · 20% above $100k",
     "say": "Our hypothesis? In raw numbers, true: 89 percent funded under 1,000 dollars, 20 percent above 100,000."
    },
    {
     "sp": "F",
     "cue": "In the model: 34 · 23 · 19 … 43% yours",
     "beat": 0.7,
     "keys": "model: goal + length 19% · product ⅓ · track record ¼ · 43% from inputs founders can change",
     "say": "But in the model, goal and length explain only 19 percent. The product a third, the track record a quarter. 43 percent of the explanation comes from inputs a founder can change."
    }
   ],
   "source": "data.js sample_bands, shap (mean |SHAP| shares, 2025 test).",
   "caveat": "—"
  },
  {
   "id": "feasible",
   "title": "Does it run?",
   "section": "Part 3 · Technical feasibility",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Notebooks → 4 files → GitHub → Streamlit Cloud",
     "beat": 0.7,
     "keys": "it runs · notebooks → 4 small files, 5 MB → GitHub → Streamlit Cloud, free",
     "say": "It already runs: the notebooks write four small files, five megabytes. GitHub holds the code, Streamlit Community Cloud runs it for free."
    },
    {
     "sp": "F",
     "cue": "Live scoring · same code · tests",
     "beat": 0.7,
     "keys": "model loaded once, every click scored live · same feature code as training · tests before each update",
     "say": "The model is cached, every click is scored live with the training code, and tests check every number before each update."
    }
   ],
   "source": "app/requirements.txt (pinned), app/models (4 files), preprocess.py, analysis/tests.",
   "caveat": "Python 3.13."
  },
  {
   "id": "close",
   "title": "Where it fails, and close",
   "section": "",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Where it works, where it fails · limits",
     "beat": 0.7,
     "keys": "sharpest: comics 0.90 · weakest: film, theatre 0.75 → top ideas = a direction · patterns, not causes · % rough → range",
     "say": "Where it fails: sharpest for comics, 0.90, weakest for film and theatre, 0.75. So our top ideas are a direction, not a promise, and patterns, not causes."
    },
    {
     "sp": "F",
     "cue": "Lea doesn't need luck · QR",
     "beat": 2,
     "keys": "founders: what to fix · coaches: who first · «Lea doesn't need luck. She needs a compass.» · thank you",
     "say": "Founders learn what to fix, coaches who needs help first. Lea doesn't need luck. She needs a compass. Thank you."
    }
   ],
   "source": "docs/results.md, AUC within category by main category, 2025.",
   "caveat": "Stay on this slide for the discussion."
  },
  {
   "id": "b_best",
   "title": "Backup · is the ranking robust?",
   "section": "Backup",
   "theme": "paper",
   "backup": true,
   "steps": [
    {
     "sp": "F",
     "cue": "12 variants",
     "beat": 0,
     "keys": "12 variants · top 3 always music / film · apps, web always last",
     "say": "We changed the goal, the length and the pitch text: 12 variants. The top three are always music or film; apps and websites are always 74th and 75th. Our own data agrees: first-timers with an app and a 5 to 25 thousand dollar goal were funded 9 percent of the time. Careful: the model ranks least sharply in film and music, so it is a direction, not a promise."
    }
   ],
   "source": "tools/best_idea.py (best.js, rob and emp).",
   "caveat": "Patterns, not causes: fans and physical rewards, not software."
  },
  {
   "id": "b_models",
   "title": "Backup · models and the leak",
   "section": "Backup",
   "theme": "paper",
   "backup": true,
   "steps": [
    {
     "sp": "F",
     "cue": "All models · the video leak",
     "beat": 0,
     "keys": "six inputs 0.753 · LR 0.857 · RF 0.858 · XGB 0.859 · video leak found and fixed",
     "say": "Every model on the same split. We found one leak ourselves: the video field is filled mostly for campaigns Kickstarter showed recently, which depends on success. So video and pre-launch page are used only from 2023, where every campaign has them."
    }
   ],
   "source": "docs/results.md.",
   "caveat": "—"
  },
  {
   "id": "b_calib",
   "title": "Backup · can the % be trusted?",
   "section": "Backup",
   "theme": "paper",
   "backup": true,
   "steps": [
    {
     "sp": "F",
     "cue": "Calibration before / after",
     "beat": 0,
     "keys": "Platt scaling · says 70 → about 70 funded · range down to official rates",
     "say": "After Platt scaling, when the model says 70 percent, about 70 in 100 were funded in our data. Because failures are missing, the app shows a range down to Kickstarter's official rate."
    }
   ],
   "source": "data.js calibration (2025 test, ten bins).",
   "caveat": "Beyond class."
  }
 ]
};
