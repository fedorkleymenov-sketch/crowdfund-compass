"""Screenshots of every slide (final step), for checking and for the PDF/PPTX export.
Usage: python3 tools/shoot.py OUTDIR [night|day] [scale] [slide numbers...]   (serves slides/ on port 8805)"""
import sys, asyncio, threading, functools, http.server, socketserver
from pathlib import Path
from playwright.async_api import async_playwright
HERE = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
look = sys.argv[2] if len(sys.argv) > 2 else 'night'; scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1
only = [int(x) for x in sys.argv[4:]]
socketserver.TCPServer.allow_reuse_address = True
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(HERE / "slides")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PORT = srv.server_address[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1600, "height": 900}, device_scale_factor=scale)
        errs = []; pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://127.0.0.1:{PORT}/deck.html?shot&look={look}&s=1&k=0"); await pg.wait_for_timeout(1500)
        n = await pg.evaluate("TALK.slides.length")
        for i in range(1, n + 1):
            if only and i not in only: continue
            await pg.goto(f"http://127.0.0.1:{PORT}/deck.html?shot&look={look}&s={i}&k=99"); await pg.wait_for_timeout(1700)
            await pg.screenshot(path=str(out / f"slide-{i:02d}.png"))
        print("errors:", errs[:8]); await b.close()
asyncio.run(main()); srv.shutdown()
