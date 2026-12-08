# Crowdfund Compass · Lea's story (the talk, 9 December 2026)

Group 11 · Alexandre (slides 1–12, the founder) · Nico (13–16, the Coach view) · Fedor (17–20, how we built the app in three slides plus the close; technical details in the Q&A).
20 slides, planned about 6:25 (limit 8:00). Same engine and look as our Tianxia talk (paper, ink, seal), with Swiss-alpine marks.

## Start
```
cd presentation/story
python3 present.py live        # the day: deck + presenter view
python3 present.py practice    # rehearsal: timings are logged
```
Deck on the projector (F = full screen), presenter view on the laptop (keywords big, full text small, clock, handovers).
Keys: → next · ← back · F full screen · S presenter view · T restart timer · L finish an animation · V other look.
Python 3.8+, no packages, offline (fonts and app screenshots are in `slides/`). Chrome recommended.

## Files
- `slides/js/notes.js`: the talk (who, keywords, full text, sources). `slides/js/slides.js`: the pages.
- `slides/js/best.js`: the "best idea for a first-timer" ranking, from `tools/best_idea.py` (the app's model, 75 subcategories, 12 variants).
- `slides/js/data.js`: every other number, from `../talk/tools/compute.py`.
- `tools/check_numbers.py`: checks every spoken number against its source. `tools/timing.py`: plan per slide.
- `tools/export.py OUTDIR`: the static PDF/PPTX for Canvas. `tools/shoot.js`: screenshots every step, fails on errors.
