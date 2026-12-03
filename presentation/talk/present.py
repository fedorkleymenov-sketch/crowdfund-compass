#!/usr/bin/env python3
"""Start the talk: the deck and the presenter view, served on 127.0.0.1, opened in Chrome if possible.

    python3 present.py            # night look (default)
    python3 present.py --day      # day look (better in a very bright room); V switches at any time
    python3 present.py --no-presenter

Put the deck on the projector (F = full screen), keep the presenter view on the laptop.
Everything is in this folder (fonts, data, QR code): no internet needed, except for the live demo.
Python 3.8+, standard library only. Ctrl+C stops it.
"""
import argparse, functools, http.server, shutil, socketserver, subprocess, sys, threading, time, webbrowser
from pathlib import Path

SLIDES = Path(__file__).resolve().parent / "slides"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def chrome():
    for name in ("google-chrome", "chrome", "chromium", "chromium-browser"):
        if shutil.which(name):
            return [shutil.which(name)]
    mac = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    if Path(mac).exists():
        return [mac]
    win = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    if win.exists():
        return [str(win)]
    return None


def open_url(url, new_window=True):
    c = chrome()
    if c:
        subprocess.Popen(c + (["--new-window"] if new_window else []) + [url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        webbrowser.open(url, new=1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--day", action="store_true", help="start in the day look")
    ap.add_argument("--port", type=int, default=8790)
    ap.add_argument("--no-presenter", action="store_true")
    a = ap.parse_args()
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", a.port), functools.partial(Quiet, directory=str(SLIDES)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{a.port}"
    print(f"· deck       {base}/deck.html{'?look=day' if a.day else ''}")
    print(f"· presenter  {base}/presenter.html")
    print("· keys: → next · ← back · F full screen · S presenter · V night/day · B black · T restart timer · L finish animation")
    open_url(f"{base}/deck.html{'?look=day' if a.day else ''}")
    if not a.no_presenter:
        time.sleep(1.2)
        open_url(f"{base}/presenter.html")
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n· stopped")
        srv.shutdown()


if __name__ == "__main__":
    sys.exit(main())
