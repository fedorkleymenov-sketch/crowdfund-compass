"""PDF and PPTX of the talk for Canvas: every slide in its final state, plus the talking points as PowerPoint notes.
First:  python3 tools/shoot.py SHOTS night 2      (3200 x 1800 screenshots)
Then:   python3 tools/export.py SHOTS OUTDIR"""
import sys, re, json, io
from pathlib import Path
from PIL import Image
import img2pdf
from pptx import Presentation
from pptx.util import Emu
HERE = Path(__file__).resolve().parents[1]
shots, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
# the talk (notes.js is JavaScript; strip it down to JSON-ish by evaluating with a tiny node call if available)
import subprocess
talk = json.loads(subprocess.check_output(["node", "-e", "global.window={};require('" + str(HERE / "slides/js/notes.js") + "');console.log(JSON.stringify(window.TALK))"]))
files = sorted(shots.glob("slide-*.png"))
jpgs = []
for p in files:
    b = io.BytesIO(); Image.open(p).convert("RGB").save(b, "JPEG", quality=90); jpgs.append(b.getvalue())
pdf = out / "Crowdfund_Compass_Group11.pdf"
pdf.write_bytes(img2pdf.convert(jpgs, layout_fun=img2pdf.get_layout_fun((img2pdf.mm_to_pt(338.67), img2pdf.mm_to_pt(190.5)))))
prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
for jpg, s in zip(jpgs, talk["slides"]):
    sl = prs.slides.add_slide(prs.slide_layouts[6])
    sl.shapes.add_picture(io.BytesIO(jpg), 0, 0, prs.slide_width, prs.slide_height)
    notes = "\n\n".join(f"[{talk['speakers'][st['sp']]} · {st['cue']}]\n{st['say']}" for st in s["steps"])
    sl.notes_slide.notes_text_frame.text = ("BACKUP (Q&A)\n\n" if s.get("backup") else "") + notes + \
        "\n\nThe live version of this slide is interactive: run presentation/talk/present.py."
pptx = out / "Crowdfund_Compass_Group11.pptx"; prs.save(pptx)
print(pdf, pdf.stat().st_size // 1024, "KB ·", pptx, pptx.stat().st_size // 1024, "KB ·", len(jpgs), "slides")
