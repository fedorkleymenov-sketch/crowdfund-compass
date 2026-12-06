"""PDF and PPTX of the talk for Canvas: every slide in its final state (3200 x 1800), the spoken text as PowerPoint notes.
    python3 tools/export.py OUTDIR          (needs Playwright + Chromium, img2pdf, python-pptx)
The live talk is the interactive deck (python3 present.py live); these files are the static copy."""
import sys, io, json, subprocess, threading, functools, http.server
from pathlib import Path
from PIL import Image
import img2pdf
from pptx import Presentation
from pptx.util import Emu
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1] if len(sys.argv) > 1 else HERE / "export"); out.mkdir(parents=True, exist_ok=True)
talk = json.loads(subprocess.check_output(["node", "-e", f"global.window={{}};require('{HERE / 'slides/js/notes.js'}');console.log(JSON.stringify(window.TALK))"]))

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(HERE / "slides")))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_address[1]}"

jpgs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1600, "height": 900}, device_scale_factor=2)
    pg.goto(f"{base}/deck.html?mode=practice&shot"); pg.wait_for_function("document.body.dataset.ready === '1'")
    for i, s in enumerate(talk["slides"]):
        pg.evaluate(f"Deck.goto({i}, {len(s['steps']) - 1}, false)"); pg.wait_for_timeout(1700)   # theme fades take 1 s
        buf = io.BytesIO(); Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save(buf, "JPEG", quality=90); jpgs.append(buf.getvalue())
    b.close()
srv.shutdown()

pdf = out / "Group11_Crowdfund_Compass_slides.pdf"
pdf.write_bytes(img2pdf.convert(jpgs, layout_fun=img2pdf.get_layout_fun((img2pdf.mm_to_pt(338.67), img2pdf.mm_to_pt(190.5)))))
prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
for jpg, s in zip(jpgs, talk["slides"]):
    sl = prs.slides.add_slide(prs.slide_layouts[6])
    sl.shapes.add_picture(io.BytesIO(jpg), 0, 0, prs.slide_width, prs.slide_height)
    notes = "\n\n".join(f"[{talk['speakers'][st['sp']]} · {st['cue']}]\nKEYWORDS: {st.get('keys', '')}\n{st['say']}" for st in s["steps"])
    sl.notes_slide.notes_text_frame.text = ("BACKUP (Q&A)\n\n" if s.get("backup") else "") + notes + f"\n\nSource: {s['source']}"
pptx = out / "Group11_Crowdfund_Compass_slides.pptx"; prs.save(pptx)
print(pdf, pdf.stat().st_size // 1024, "KB ·", pptx, pptx.stat().st_size // 1024, "KB ·", len(jpgs), "slides")
