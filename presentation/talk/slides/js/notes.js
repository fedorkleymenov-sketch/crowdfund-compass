// The talk: who speaks, what appears on each press of →, and what to say. Talking points, not a text to read.
// Speakers: A = Alex (story), F = Fedor (technical, leads the Q&A), N = Nico. To swap a part, change the letter.
// Every number here comes from tools/compute.py (data.js) or docs/results.md; see SOURCES.md.
window.TALK = {
  title: 'Crowdfund Compass',
  target: 470, limit: 480,                     // seconds: aim for 7:50, hard limit 8:00
  wpm: { A: 140, F: 125, N: 130 },
  speakers: { A: 'Alex', F: 'Fedor', N: 'Nico' },
  slides: [
    { id: 'title', section: 'Title', steps: [
      { sp: 'A', cue: 'Compass needle swings in', say: "Hi everyone, we're Group 11: Nico, Fedor and me, Alex. This is Crowdfund Compass, a check you run on a Kickstarter campaign before it goes live." },
    ] },
    { id: 'allornothing', section: 'The problem', steps: [
      { sp: 'A', cue: '100 dots: 100 campaigns', say: "Kickstarter works all or nothing. You ask for ten thousand francs, you collect nine thousand, and you get zero." },
      { sp: 'A', cue: '57 dots go dark', say: "And that's the normal case. By Kickstarter's own numbers, only 43 out of 100 campaigns ever reach their goal. 57 get nothing. Two people care about this before launch: the founder, who asks if the plan is good enough, and a startup coach with twenty teams and time for six, who asks who needs help first. Today, both go by gut feeling." },
    ] },
    { id: 'plan', section: 'Where we started · 7 Nov', steps: [
      { sp: 'A', cue: 'Hypothesis and the proposal chart', say: "In our proposal we started with one idea: the higher the goal, the lower the chance. The public Kaggle file agreed: 55 percent funded under a thousand dollars, 10 percent above a hundred thousand." },
      { sp: 'A', cue: 'The plan card', say: "So the plan was simple. 378,000 old campaigns, five inputs, a decision tree and a random forest, and an app with a goal slider." },
    ] },
    { id: 'changed', section: 'The way', steps: [
      { sp: 'A', cue: 'Headline', say: "Three things changed that plan." },
      { sp: 'A', cue: '1 · data: 489,000 campaigns, 32 inputs', say: "First, the data. The Kaggle file stops in 2017 and has five inputs. So we merged 24 public snapshots of Kickstarter: 489,000 campaigns up to 2026, and 32 things a founder knows before launch, like the pitch, earlier campaigns or a pre-launch page." },
      { sp: 'A', cue: '2 · the trap: 85% vs 47%', say: "Second, a trap. Failed campaigns quietly disappear from public lists: we have 85 percent of the funded ones, but only 47 percent of the unsuccessful ones. So we compare campaigns inside their own category, and we show a range, not one exact number." },
      { sp: 'A', cue: '3 · two users', say: "Third, the users. A goal slider answers one question for one person. So we built for two people, the founder with one plan and the coach with a whole group. Fedor, how did we test it?" },
    ] },
    { id: 'tested', section: 'How we tested', steps: [
      { sp: 'F', cue: 'Timeline: train, test, re-test', say: "The tool predicts the future, so we test on the future: we train on 2023 and 2024, test on 2025, and again on the first half of 2026." },
      { sp: 'F', cue: 'What AUC means', say: "Our main score is AUC inside a category. Take one funded and one failed campaign of the same kind. How often does the model rank the funded one higher? Half the time is a coin flip." },
      { sp: 'F', cue: 'The bars grow', say: "With only the six classic inputs, like in the Kaggle file, we get 0.75. With our 32 inputs: 0.86, and 0.87 on 2026. That's 86 times out of 100." },
      { sp: 'F', cue: 'Lesson: the inputs, not the algorithm', say: "The honest lesson: logistic regression, random forest and XGBoost all land at 0.86. The data made the difference, not the algorithm. We kept XGBoost, with one rule added: a higher goal can never raise the chance." },
    ] },
    { id: 'coach', section: 'Does it help?', steps: [
      { sp: 'F', cue: '100 teams, 30 slots', say: "Now the business question. A coach has 100 teams in Kickstarter's real mix, and time for 30." },
      { sp: 'F', cue: 'Four ways to pick the 30', say: "Pick 30 at random, and 17 of them are teams that missed their goal. Start with the weakest categories: 25. A paper scorecard, the category's rate plus three yes-or-no questions: 27. Our ranking: 29, out of 30. So with the same hours, a coach reaches two more struggling teams. Tested on 2025, and it held on 2026." },
    ] },
    { id: 'goal', section: 'Back to our hypothesis', steps: [
      { sp: 'F', cue: 'Raw numbers: our hypothesis holds', say: "Back to our hypothesis. In raw numbers, it's true. In our data, 89 percent of campaigns under a thousand dollars get funded, 20 percent above a hundred thousand." },
      { sp: 'F', cue: 'What the model actually uses', say: "But inside the model, the goal is not the main story. What you make explains about a third. Your track record, a quarter. Goal and length: 19 percent." },
      { sp: 'F', cue: '57% fixed, 43% yours to change', say: "So 57 percent of what the model uses is fixed before you start. 43 percent comes from things a founder can still change, and that's what the app works on. Alex?" },
    ] },
    { id: 'demo', section: 'Live demo', steps: [
      { sp: 'A', cue: 'App and QR code', say: "Scan the code, you can follow on your phone. [Switch to the browser.] Home: two doors, founder or coach. Check-up: Alpine Trails, a board game from Zürich. Verdict: Adjust, 40 percent. Best move: a pre-launch page. Try it yourself: switch it on, and the model's estimate goes to 63. Coach view: six teams ranked, the slider sets how many get a slot." },
      { sp: 'A', cue: 'How it runs: GitHub to Streamlit Cloud', say: "[Back to the slides.] It's not a mockup. The app runs on Streamlit Community Cloud straight from our GitHub repository. The model is loaded once and scores every click live." },
    ] },
    { id: 'where', section: 'What a founder should do', steps: [
      { sp: 'N', cue: 'Official rates by category', say: "So what's the best campaign to launch? First, the category. Comics get funded 69 percent of the time, technology only 25." },
    ] },
    { id: 'founder', section: 'What a founder should do', steps: [
      { sp: 'N', cue: 'Alpine Trails as planned: 40%', say: "Then the plan. Alpine Trails as planned: 40 percent." },
      { sp: 'N', cue: '+ pre-launch page: 63%', say: "With a pre-launch page, the model's estimate goes to 63." },
      { sp: 'N', cue: '+ goal $9,000: 69%', say: "Ask for the 9,000 it really needs, not 15,000: 69." },
      { sp: 'N', cue: '+ 21 days, 90 days of preparation: 74%', say: "Run it 21 days instead of 30, prepare longer: 74. Almost double. Patterns, not promises: the page stands for building an audience before day one." },
      { sp: 'N', cue: 'Same plan, experienced founder: 82%', say: "And what you can't change before launch: the same plan from a founder with two funded campaigns starts at 82." },
    ] },
    { id: 'close', section: 'Limits', steps: [
      { sp: 'N', cue: 'Three limits', say: "Three honest limits. It's patterns, not causes. The ranking is solid, but the exact percent is rough, so we show a range. And many failed campaigns are hidden from the public lists, so some bias stays." },
      { sp: 'N', cue: 'Closing line + QR', say: "Crowdfund Compass won't promise you success. It tells a founder what to fix, and a coach who needs help first. Thank you, we're happy to take your questions." },
    ] },
    // ---------------------------------------------------------------- backup, for the Q&A (Fedor leads)
    { id: 'leak', backup: true, section: 'Backup · leak test', steps: [{ sp: 'F', cue: 'If asked about leaks', say: "We found one leak ourselves: the video field is filled mostly for campaigns Kickstarter showed recently, and that depends on success. On old data the score rose from 0.90 to 0.92 with it, on new data it got worse. So video and pre-launch page are used only from 2023, where they are known for every campaign." }] },
    { id: 'models', backup: true, section: 'Backup · all models', steps: [{ sp: 'F', cue: 'If asked for the full table', say: "All models trained on 2023 and 2024 and tested on 2025 and the first half of 2026. LightGBM with Optuna is slightly better but beyond class, so we kept XGBoost." }] },
    { id: 'calib', backup: true, section: 'Backup · calibration', steps: [{ sp: 'F', cue: 'If asked whether the % can be trusted', say: "After Platt scaling, when the model says 70 percent, about 70 in 100 were funded in our data. Because failures are missing, the app shows a range down to Kickstarter's official rate." }] },
    { id: 'deploy', backup: true, section: 'Backup · deployment', steps: [{ sp: 'F', cue: 'If asked how it runs', say: "Notebooks 01 to 04 build the model; notebook 05 writes the four app files and checks them against the live app; GitHub holds the code; Streamlit Community Cloud runs it with pinned versions and caching." }] },
    { id: 'methods', backup: true, section: 'Backup · methods', steps: [{ sp: 'F', cue: 'If asked what is from class', say: "The core is from class: trees, random forest, XGBoost, grid search with time-series cross-validation, AUC and accuracy, Streamlit. Everything beyond class is labelled, with one line on why." }] },
  ],
};
