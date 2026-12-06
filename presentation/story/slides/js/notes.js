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
     "cue": "Title, mountains, compass seal",
     "beat": 1.5,
     "keys": "Group 11 · Nico, Fedor, Alex · meet Lea",
     "say": "Hi everyone, we're Group 11: Nico, Fedor and me, Alex. Before we show you any model, let me introduce you to Lea."
    }
   ],
   "source": "—",
   "caveat": "The clock starts on the first → (or T)."
  },
  {
   "id": "lea",
   "title": "Meet Lea",
   "section": "Lea's story",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The game box: Alpine Trails",
     "beat": 1,
     "keys": "Lea is invented, her plan is our app's real example · 23, HSG · Alpine Trails: hiking board game",
     "say": "Lea is invented, but her plan is our app's real example. She is 23, studies at HSG, and wants to launch Alpine Trails, a board game about hiking the Swiss Alps."
    },
    {
     "sp": "A",
     "cue": "$9,000 · no bank · Kickstarter",
     "beat": 1,
     "keys": "needs $9,000 · no bank · → Kickstarter",
     "say": "To print the first copies she needs 9,000 dollars. No bank lends that to a student with a board game. So: Kickstarter."
    }
   ],
   "source": "Alpine Trails = the app's built-in example (app.py, DEFAULT): goal $15,000, minimum budget $9,000.",
   "caveat": "Lea is invented; her plan is the app's example campaign."
  },
  {
   "id": "allornothing",
   "title": "All or nothing",
   "section": "Lea's story",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The bar fills toward $15,000",
     "beat": 1.5,
     "keys": "one rule: all or nothing · asks $15,000",
     "say": "Kickstarter has one rule: all or nothing. Lea asks for 15,000."
    },
    {
     "sp": "A",
     "cue": "$14,000 … crossed out: $0",
     "beat": 1.5,
     "keys": "collects 14,000 → gets zero",
     "say": "She collects 14,000, and gets zero."
    }
   ],
   "source": "Kickstarter rules: funds are only collected if the goal is reached.",
   "caveat": "Pause after «zero»."
  },
  {
   "id": "odds",
   "title": "43 out of 100",
   "section": "Lea's story",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "100 game pieces, 57 fall",
     "beat": 1.5,
     "keys": "only 43 / 100 funded · 57 get nothing",
     "say": "And that's normal. By Kickstarter's own numbers, only 43 out of 100 campaigns reach their goal. 57 founders get nothing."
    }
   ],
   "source": "Kickstarter stats page, 1 January 2026: 42.7% of all campaigns funded (data.js, official.overall).",
   "caveat": "—"
  },
  {
   "id": "advice",
   "title": "Everybody has advice",
   "section": "Lea's story",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Three speech bubbles",
     "beat": 1,
     "keys": "friend: ask for less · uncle: video · internet: Reddit",
     "say": "So Lea asks around. Her friend says: ask for less money. Her uncle: make a video. The internet: post it on Reddit."
    },
    {
     "sp": "A",
     "cue": "Our hypothesis, 7 November",
     "beat": 1,
     "keys": "7 Nov, our hypothesis: lower goal → higher chance · 55% vs 10%",
     "say": "Honestly, on 7 November we had the same gut feeling. Our first hypothesis: the lower the goal, the higher the chance. And the old public data agreed: 55 percent funded under 1,000 dollars, 10 percent above 100,000."
    }
   ],
   "source": "Our proposal, 7 November 2026 (Kaggle file, 378,000 campaigns to 2017): data.js proposal_bands.",
   "caveat": "This is the course's «initial plan / hypothesis»: say the date."
  },
  {
   "id": "compass",
   "title": "Crowdfund Compass",
   "section": "The app",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The compass, 489,000 campaigns",
     "beat": 1,
     "keys": "better than gut feeling · 489,000 real campaigns collected · model learned what funded ones did before launch",
     "say": "So we built Lea something better than gut feeling: Crowdfund Compass. We collected 489,000 real Kickstarter campaigns, and our model learned what the funded ones did differently, before they launched."
    },
    {
     "sp": "A",
     "cue": "Weeks before launch: Launch · Adjust · Rethink",
     "beat": 1,
     "keys": "weeks before launch, one question: launch, adjust or rethink? + the one change that helps most",
     "say": "It answers one question, weeks before launch: launch as planned, adjust, or rethink? And which single change helps most?"
    }
   ],
   "source": "docs/results.md: 24 public snapshots merged, 489,000 campaigns.",
   "caveat": "—"
  },
  {
   "id": "plan",
   "title": "Lea's check-up",
   "section": "The app",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The form, filled in",
     "beat": 1,
     "keys": "types her plan: $15,000 · 30 days · video · no pre-launch page",
     "say": "Lea types in her plan: her game, 15,000 dollars, 30 days, a video, no pre-launch page."
    },
    {
     "sp": "A",
     "cue": "The verdict: Adjust · 40%",
     "beat": 1.5,
     "keys": "one click → Adjust: change one thing first · 40% (23–60)",
     "say": "One click: Adjust, change one thing first. About 40 percent, somewhere between 23 and 60."
    }
   ],
   "source": "App screenshot, Check-up with the example (6 December 2026).",
   "caveat": "The range: low end = Kickstarter's official rates, high end = our data."
  },
  {
   "id": "why",
   "title": "Why this result?",
   "section": "The app",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The four scores",
     "beat": 1,
     "keys": "why: pitch + timing strong · ambition + presentation weak",
     "say": "And it shows her why. Her pitch and her timing are strong. Her ambition and her presentation are weak, compared with campaigns like hers."
    }
   ],
   "source": "App screenshot, «Why this result?» (scores 83 / 69 / 18 / 20).",
   "caveat": "—"
  },
  {
   "id": "try",
   "title": "Try it yourself",
   "section": "The app",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Best move: a pre-launch page",
     "beat": 1,
     "keys": "best move: pre-launch page = fans sign up before day one",
     "say": "Its best move for her: a pre-launch page, where fans sign up before day one."
    },
    {
     "sp": "A",
     "cue": "Switch on: 40 → 63",
     "beat": 1.5,
     "keys": "she tries it: 40 → 63",
     "say": "She tries it herself: switch it on, and her chance goes from 40 to 63."
    }
   ],
   "source": "App screenshots, «Your best move» and «Try it yourself» (63%, range 43–79).",
   "caveat": "Say «linked to», never «causes»."
  },
  {
   "id": "trail",
   "title": "Lea climbs",
   "section": "The app",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The trail: 40 → 63",
     "beat": 1,
     "keys": "pre-launch page: 63",
     "say": "Then she keeps climbing. Pre-launch page: 63."
    },
    {
     "sp": "A",
     "cue": "Goal $9,000: 69",
     "beat": 1,
     "keys": "goal 9,000, not 15,000: 69 · friend half right",
     "say": "Ask for the 9,000 she really needs, not 15,000: 69. So her friend was half right: the goal matters, but it was not the biggest step."
    },
    {
     "sp": "A",
     "cue": "21 days: 72 · prepare 90 days: 74, summit",
     "beat": 1.5,
     "keys": "21 days: 72 · prepare 90 days: 74 · almost double, same game",
     "say": "Run 21 days instead of 30: 72. Prepare 90 days: 74. Almost double, and she hasn't changed a thing about the game."
    }
   ],
   "source": "data.js alpine.stack (app model, middle estimates 40.4 → 62.6 → 69.0 → 72.5 → 73.7).",
   "caveat": "Patterns, not promises."
  },
  {
   "id": "question",
   "title": "What should a first-timer launch?",
   "section": "The best idea",
   "theme": "night",
   "steps": [
    {
     "sp": "A",
     "cue": "The question, 75 kinds of projects",
     "beat": 1.5,
     "keys": "start from zero: what to launch? · 75 kinds · same good plan",
     "say": "Now every founder's question: if you start from zero, what should you launch? We gave 75 kinds of projects the same good plan, and asked our model."
    }
   ],
   "source": "tools/best_idea.py: 75 subcategories with at least 150 first-time founders, 2023–25.",
   "caveat": "The plan: first campaign, goal $10,000, 21 days, 60 days of preparation, video, pre-launch page."
  },
  {
   "id": "podium",
   "title": "The ranking",
   "section": "The best idea",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "The summit: #1 folk album 86, #3 short film",
     "beat": 1,
     "keys": "top: music albums + short films · #1 folk album 86% · fans on day one",
     "say": "At the top: music albums and short films. Number one, a folk album: 86 percent. Projects that bring their fans on day one."
    },
    {
     "sp": "A",
     "cue": "The valley: #74 app 22, #75 website",
     "beat": 1.5,
     "keys": "bottom: #75 website · #74 app 22%",
     "say": "And at the very bottom, 75th out of 75: a website. Just above it, an app: 22 percent."
    }
   ],
   "source": "best.js (middle estimates, reference plan). In all 12 variants the top 3 are music or film, Apps and Web are 74th and 75th.",
   "caveat": "If asked: the same plan everywhere, so only the kind of project differs."
  },
  {
   "id": "twist",
   "title": "Build something people can hold",
   "section": "The best idea",
   "theme": "paper",
   "steps": [
    {
     "sp": "A",
     "cue": "Hardware 83 vs app 22",
     "beat": 1,
     "keys": "startup? → something people can hold · hardware 83% · app 22%",
     "say": "So if it has to be a startup: build something people can hold. A hardware product: 83 percent, the best product idea in our data. An app: 22."
    },
    {
     "sp": "A",
     "cue": "Handover to Nico",
     "beat": 0.5,
     "keys": "Lea isn't alone: programmes, coaches → «Nico?»",
     "say": "But Lea isn't alone. Most founders go through a startup programme, with a coach. Nico?"
    }
   ],
   "source": "best.js: Hardware #7 of 75 (middle 83.3), Apps #74 (21.9).",
   "caveat": "Handover in one word: «Nico?»"
  },
  {
   "id": "coach",
   "title": "Lea's coach",
   "section": "The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "100 teams, 30 slots",
     "beat": 1,
     "keys": "100 teams · time for 30 · who first?",
     "say": "Meet Lea's coach. Her programme has 100 teams, and time to coach 30. Who should get help first?"
    }
   ],
   "source": "docs/results.md, business metric: coach capacity 30%, 2025 launches in Kickstarter's official mix.",
   "caveat": "—"
  },
  {
   "id": "coachview",
   "title": "Coach view",
   "section": "The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "The coach map",
     "beat": 1,
     "keys": "ranks every team, riskiest first · best move each",
     "say": "The Coach view ranks every team from riskiest to safest, and shows each team's best move."
    },
    {
     "sp": "N",
     "cue": "#1: BudgetBuddy, the AI app, 1%",
     "beat": 1,
     "keys": "#1 BudgetBuddy, an AI app: 1%",
     "say": "Look at number one: BudgetBuddy, an AI app. One percent. You've just seen why."
    }
   ],
   "source": "App screenshot, Coach view with the built-in example cohort of six teams.",
   "caveat": "—"
  },
  {
   "id": "coachresult",
   "title": "Does it help?",
   "section": "The coach",
   "theme": "paper",
   "steps": [
    {
     "sp": "N",
     "cue": "Random 17 · categories 25 · scorecard 27",
     "beat": 1,
     "keys": "tested on 2025 · random 17 · weakest categories 25 · scorecard 27",
     "say": "We tested it on 2025. Pick 30 teams at random: 17 of them miss their goal. Start with the weakest categories: 25. A paper scorecard: 27."
    },
    {
     "sp": "N",
     "cue": "Compass: 29 of 30 · handover",
     "beat": 0.5,
     "keys": "ours: 29 of 30 · 2 more teams · «Fedor, how does it work?»",
     "say": "Our ranking: 29 out of 30. Same hours, two more struggling teams reached. Fedor, how does it work?"
    }
   ],
   "source": "docs/results.md (stage8_simple_rules.py): per 100 campaigns, 30 slots: random 16.8, best category rule 25, scorecard 27, model 29. Held on Jan–Jun 2026.",
   "caveat": "Scorecard = subcategory rate + 3 yes/no questions."
  },
  {
   "id": "data",
   "title": "The data",
   "section": "How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Kaggle → 24 snapshots → 489,000 · 32 inputs",
     "beat": 1,
     "keys": "first plan, 7 Nov: Kaggle, 5 inputs, to 2017, a goal slider → 24 snapshots · 489,000 · 32 inputs",
     "say": "Our first plan on 7 November: the old Kaggle file, five inputs, up to 2017, and a goal slider. So we merged 24 public snapshots: 489,000 campaigns up to 2026, and 32 things a founder knows before launch."
    },
    {
     "sp": "F",
     "cue": "The trap: 85% vs 47%",
     "beat": 1,
     "keys": "trap: failures vanish · we keep 85% of funded, 47% of unsuccessful · within category + range",
     "say": "One trap: failed campaigns quietly vanish from public lists. We keep 85 percent of the funded ones, but only 47 percent of the unsuccessful ones. So we compare within each category, and show a range."
    }
   ],
   "source": "docs/results.md; notebook 01 (coverage against Kickstarter's official totals).",
   "caveat": "This is «the way»: what changed after the proposal."
  },
  {
   "id": "model",
   "title": "The model",
   "section": "How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Trees × 400 = XGBoost",
     "beat": 1,
     "keys": "XGBoost (class) · 400 small trees · each fixes the last",
     "say": "The model is XGBoost from class: 400 small decision trees, each one fixing the mistakes of the trees before."
    },
    {
     "sp": "F",
     "cue": "LR 0.857 · RF 0.858 · XGB 0.859 · the goal rule",
     "beat": 1,
     "keys": "LR / RF ≈ same → data, not algorithm · rule: higher goal never helps",
     "say": "Logistic regression and random forest score almost the same: the data made the difference, not the algorithm. One rule added: a higher goal never raises the chance."
    }
   ],
   "source": "docs/results.md, model table (AUC within category, 2025): LR 0.857, RF 0.858, XGBoost 0.859.",
   "caveat": "Monotone goal rule and calibration are «beyond class»."
  },
  {
   "id": "test",
   "title": "Tested on the future",
   "section": "How we built it",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Timeline: train 2023–24, test 2025, again 2026",
     "beat": 1,
     "keys": "train 2023–24 (about 44,000) · test 2025 · again 2026",
     "say": "We test on the future: train on 2023 and 2024, about 44,000 campaigns, then test on 2025, and again on 2026."
    },
    {
     "sp": "F",
     "cue": "AUC: coin 0.50 · six classic 0.75 · ours 0.86 / 0.87",
     "beat": 1,
     "keys": "funded vs failed, same kind: right 86 / 100 (87 on 2026) · coin 50 · six classic 75",
     "say": "Take a funded and a failed campaign of the same kind: we rank them right 86 times out of 100, 87 on 2026. A coin flip: 50. The six classic inputs: 75."
    }
   ],
   "source": "data.js test: AUC within category 0.8587 (2025), 0.8662 (Jan–Jun 2026); 6 Kaggle-style features 0.753.",
   "caveat": "If asked about accuracy: 85% against 71% for always saying «funded»."
  },
  {
   "id": "hypothesis",
   "title": "Back to our hypothesis",
   "section": "Results",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Raw: 89% vs 20% · true",
     "beat": 1,
     "keys": "our hypothesis, raw: true · 89% under $1k · 20% above $100k",
     "say": "And our hypothesis? In raw numbers it holds: 89 percent funded under 1,000 dollars, 20 percent above 100,000."
    },
    {
     "sp": "F",
     "cue": "What the model uses: 34 · 23 · 19 … 43% yours",
     "beat": 1,
     "keys": "in the model: goal + length 19% · product ⅓ · track record ¼ · 43% founder's hands",
     "say": "But inside the model, goal and length explain only 19 percent. What you make: a third. Your track record: a quarter. 43 percent is in the founder's hands, and that's what the app works on."
    }
   ],
   "source": "data.js sample_bands (2023–25) and shap (mean |SHAP| shares, 2025 test).",
   "caveat": "This is the course's «final result» against the hypothesis."
  },
  {
   "id": "feasible",
   "title": "Does it run?",
   "section": "Technical feasibility",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Notebooks → 4 files → GitHub → Streamlit Cloud",
     "beat": 1,
     "keys": "it already runs · notebooks → 4 small files, 5 MB → GitHub → Streamlit Cloud, free",
     "say": "Is it feasible? It already runs. The notebooks write four small files, about five megabytes. GitHub holds the code, and Streamlit Community Cloud runs it, for free."
    },
    {
     "sp": "F",
     "cue": "Every click live · tests before every update",
     "beat": 1,
     "keys": "every click scored live · tests check the numbers before each update",
     "say": "Every click is scored live, and before each update, tests check every number."
    }
   ],
   "source": "app/requirements.txt (pinned), app/models (4 files), analysis/tests; deployed from GitHub branch final-redesign.",
   "caveat": "Python 3.13 · model loaded once and cached."
  },
  {
   "id": "close",
   "title": "Where it fails, and close",
   "section": "",
   "theme": "paper",
   "steps": [
    {
     "sp": "F",
     "cue": "Where it works, where it fails · three limits",
     "beat": 1,
     "keys": "sharpest: comics 0.90 · weakest: film, theatre 0.75 → top ideas = a direction · patterns, not causes · % rough → range",
     "say": "Where does it fail? It is sharpest for comics, 0.90, and weakest for film and theatre, 0.75: so our top ideas are a direction, not a promise. And it shows patterns, not causes; the percent is rough, so we show a range."
    },
    {
     "sp": "F",
     "cue": "Lea doesn't need luck · QR",
     "beat": 2,
     "keys": "founders: what to fix · coaches: who first · «Lea doesn't need luck. She needs a compass.» · QR · thank you",
     "say": "So: founders learn what to fix, coaches learn who needs help first. Lea doesn't need luck. She needs a compass. Scan the code and try it. Thank you."
    }
   ],
   "source": "docs/results.md, AUC within category by main category, 2025 (Comics 0.901 … Film & Video 0.757, Dance 0.756, Theater 0.752).",
   "caveat": "Stop on this slide for the discussion. Backups follow (→)."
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
