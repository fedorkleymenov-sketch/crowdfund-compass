# Where every number on the slides comes from

| Slide | Number | Source |
|---|---|---|
| 2 | 43 of 100 campaigns funded, so 57 get nothing (42.7%) | Kickstarter stats page, 1 Jan 2026: official rate × launched projects per main category (`app/models/meta.json`), computed in `tools/compute.py` |
| 3 | 55% … 10% by goal size; 378,661 / 331,675 campaigns; 5 inputs; tree + forest; goal slider | Our proposal of 7 Nov 2026 (Canvas), own calculation on the Kaggle file |
| 4 | 489,000 campaigns, 24 snapshots, 430,000 with a result, 43,904 train, 39,523 test (26,533 + 12,990), 32 inputs | `docs/results.md` §1, notebook 01 |
| 4 | 85% of funded, 47% of unsuccessful campaigns held | `analysis/pipeline/coverage.py`, `docs/results.md` §6 item 10 |
| 5 | AUC within category 0.50 / 0.75 / 0.82 / 0.86 / 0.86 / 0.86 / 0.87; 2026: 0.87 | `docs/results.md` §2 (table) |
| 6 | 17 / 25 / 27 / 29 of 30 slots reach failing teams | `docs/results.md` §5b: 30% capacity, 2025 re-weighted to the official mix (56% fail): random 30 × 0.56; lowest subcategory rate 83.0%; scorecard; model 95.4%. Held on Jan–Jun 2026 (retrospective re-test) |
| 6 | accuracy 85% vs 71% | `docs/results.md` §2 |
| 7 | 89% … 20% funded by goal size | `app/models/similar.parquet` (83,427 campaigns 2023–Jun 2026; over-represents funded ones), `tools/compute.py` |
| 7 | 34 / 23 / 19 / 12 / 9 / 4%; 57% vs 43% | `docs/explanation_and_verdict.md` (mean absolute SHAP by area) |
| 8 | Alpine Trails Adjust, 40%, pre-launch page 63% | the live app (same example as the Check-up) |
| 9 | Official rates: Comics 69% … Journalism 24% | Kickstarter stats page, 1 Jan 2026 (`meta.json`) |
| 9 | Alpine Trails 40 → 63 → 69 → 73 → 74%; same plan with 2 earlier funded campaigns 82% | `tools/compute.py`: the app's model (`advice.Advisor.chances`, middle estimate) on a grid of goal × length × preparation × video × pre-launch page. The round-number flag stays at the plan's own value, as in the app's advice. Changes are added one at a time, greedily |
| B1 | Video leak 0.90 → 0.92 on old data, worse on new; 695 campaigns re-checked, 0 mismatches | `docs/results.md`, `analysis/pipeline/leak.py`, `check_history.py` |
| B2 | full model table, confusion matrix | `docs/results.md` §2 |
| B3 | calibration before / after, Brier 0.105 → 0.103, tabletop 2024 80% vs 78% | `meta.json` (calibration), `docs/results.md` §4 |
