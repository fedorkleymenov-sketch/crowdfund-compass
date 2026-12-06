"""Walk through the whole talk with the → key, like on the day: checks for errors, counts steps,
clicks the levers on the founder slide, opens the presenter view. Usage: python3 tools/walk.py"""
import asyncio, threading, functools, http.server, socketserver
from pathlib import Path
from playwright.async_api import async_playwright
HERE = Path(__file__).resolve().parents[1]
socketserver.TCPServer.allow_reuse_address = True
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(HERE / "slides")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PORT = srv.server_address[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1600, "height": 900})
        pg = await ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "404" not in m.text else None)
        pres = await ctx.new_page(); pres.on("pageerror", lambda e: errs.append("presenter: " + str(e)))
        await pg.goto(f"http://127.0.0.1:{PORT}/deck.html"); await pres.goto(f"http://127.0.0.1:{PORT}/presenter.html")
        await pg.wait_for_timeout(3500)
        total = await pg.evaluate("TALK.slides.reduce((a,s)=>a+s.steps.length,0)")
        seen = []
        for n in range(total + 2):
            await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(300)
            for _ in range(40):
                if not await pg.evaluate("Deck.busy"): break
                await pg.wait_for_timeout(150)
            st = await pg.evaluate("[Deck.i, Deck.k, Deck.busy]"); seen.append(tuple(st[:2]))
            if st[0] == 9 and st[1] == 0:
                await pg.wait_for_timeout(1500); await pg.screenshot(path="/tmp/deckshots/walk-founder-1.png")
        print("steps in notes:", total, "| states reached:", len(set(seen)), "| last:", seen[-1])
        # founder slide: jump there, click levers
        await pg.evaluate("Deck.go(9, 0, false)"); await pg.wait_for_timeout(800)
        pct = lambda: pg.evaluate("document.querySelector('#fpct').textContent")
        await pg.click("button.lever[data-lv=pl]"); await pg.wait_for_timeout(1200); a = await pct()
        await pg.click("button.lever[data-lv=goal]"); await pg.wait_for_timeout(1200); c = await pct()
        await pg.click("button.lever[data-lv=pl]"); await pg.wait_for_timeout(1200); d = await pct()
        gains = await pg.evaluate("[...document.querySelectorAll('button.lever .gain')].map(x=>x.textContent)")
        print("founder clicks: +page", a, "| +goal 9k", c, "| page off again", d, "| gains shown", gains, "| still slide", await pg.evaluate("Deck.i"))
        await pg.screenshot(path="/tmp/deckshots/walk-founder-click.png")
        # back key replays: go to slide 5 last step and back
        await pg.evaluate("Deck.go(4, 3, false)"); await pg.wait_for_timeout(600); await pg.keyboard.press("ArrowLeft"); await pg.wait_for_timeout(600)
        print("after ←:", await pg.evaluate("[Deck.i, Deck.k]"))
        await pres.wait_for_timeout(800); await pres.screenshot(path="/tmp/deckshots/presenter.png")
        print("presenter shows:", (await pres.evaluate("document.getElementById('who').textContent + ' | ' + document.getElementById('cue').textContent")))
        print("errors:", errs[:10]); await b.close()
asyncio.run(main()); srv.shutdown()
