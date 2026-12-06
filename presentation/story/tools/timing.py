#!/usr/bin/env python3
"""Time the talk from the speaker notes: words / wpm (per speaker, see wpmBy) + the planned beats.

    python3 tools/timing.py            # table per slide, totals, handover
    python3 tools/timing.py --notes    # also write NOTES.md (print it for rehearsal)
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
raw = (HERE / "slides" / "js" / "notes.js").read_text(encoding="utf-8")
TALK = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
WPM = TALK["wpm"]
MAIN = [s for s in TALK["slides"] if not s.get("backup")]   # backups are for the Q&A, not timed


def words(s):
    return len(re.findall(r"[\w’'-]+", s))


def secs(step):
    wpm = TALK.get("wpmBy", {}).get(step["sp"], WPM)
    return words(step["say"]) / wpm * 60 + step.get("beat", 0)


def mmss(t):
    t = int(round(t))
    return f"{t // 60}:{t % 60:02d}"


def main():
    clock, total_words, handover, last = 0.0, 0, [], None
    rows = []
    for n, slide in enumerate(MAIN, 1):
        start = clock
        for step in slide["steps"]:
            if last and step["sp"] not in (last, "ALL"):
                handover.append(mmss(clock))
            if step["sp"] != "ALL":
                last = step["sp"]
            clock += secs(step)
            total_words += words(step["say"])
        rows.append((n, slide["title"], "/".join(sorted({s["sp"] for s in slide["steps"]})), clock - start, clock))
    print(f"{'#':>2}  {'slide':34} {'who':4} {'sec':>4}  {'clock':>5}")
    for n, title, who, s, c in rows:
        print(f"{n:>2}  {title:34} {who:4} {s:4.0f}  {mmss(c):>5}")
    print(f"\nwords {total_words} · at {WPM} wpm with beats: {mmss(clock)} · target {mmss(TALK['target'])} · handovers at {', '.join(handover)}")
    per = {}
    for slide in MAIN:
        for step in slide["steps"]:
            per[step["sp"]] = per.get(step["sp"], 0) + secs(step)
    print("per speaker: " + " · ".join(f"{TALK['speakers'].get(k, k)} {mmss(v)}" for k, v in per.items()))
    if clock > TALK.get("limit", 1200):
        print("OVER the limit: cut words.")
    if "--notes" in sys.argv:
        out = [f"# {TALK['title']} · speaker notes\n", f"{TALK['date']} · " + ", ".join(f"{v} ({k})" for k, v in TALK['speakers'].items()) + f" · target {mmss(TALK['target'])}\n"]
        clock = 0.0
        for n, slide in enumerate(MAIN, 1):
            out.append(f"\n## {n} · {slide['title']}\n")
            for k, step in enumerate(slide["steps"]):
                if not step["say"]:
                    continue
                out.append(f"- **[{mmss(clock)}] {TALK['speakers'][step['sp']]}** _(→ {step['cue']})_ {step['say']}" + (f"\n  _EN: {step['en']}_" if step.get('en') else ""))
                clock += secs(step)
            out.append(f"\n**Source.** {slide['source']}\n\n**Caveat.** {slide['caveat']}\n")
        (HERE / "NOTES.md").write_text("\n".join(out), encoding="utf-8")
        print("wrote NOTES.md")


if __name__ == "__main__":
    main()
