#!/usr/bin/env python3
"""Start the talk in one go: the deck and the presenter view, on 127.0.0.1.

    python3 present.py practice   # rehearsal: timings are logged
    python3 present.py live       # the day
    add --klassisch for the first look (ink on rice paper); V switches the look live

Both modes are offline: fonts, map and data are in this folder, nothing goes
over the network. The deck opens in Chrome if it is there, else in your default
browser; the presenter view (script, next step, timer, handovers)
opens in a second window. Put the deck on the projector, keep the presenter
view on the laptop.

L finishes an animation at once if anything hangs. Practice also logs when each step was
reached (slides/data/rehearsals.json).

Standard library only, Python 3.8 or later, macOS, Linux or Windows.
"""
import argparse
import functools
import http.server
import json
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLIDES = HERE / "slides"
DATA = SLIDES / "data"
PORTS = {"practice": 8797, "live": 8796}


def say(text):
    print(f"· {text}", flush=True)


def read_list(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []


def append(path, item):
    items = read_list(path)
    items.append(item)
    DATA.mkdir(exist_ok=True)
    path.write_text(json.dumps(items, indent=1, ensure_ascii=False), encoding="utf-8")


class Handler(http.server.SimpleHTTPRequestHandler):
    """The slides folder, plus two small endpoints: the poll and the rehearsal log."""

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def reply(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split("?")[0] == "/api/logo":
            for name in ("hsg-logo.svg", "hsg-logo.png", "hsg-logo.jpg"):
                if (SLIDES / "img" / name).is_file():
                    return self.reply({"src": f"img/{name}"})
            return self.reply({"src": None})
        if self.path.split("?")[0] == "/api/poll":
            polls = [p for p in read_list(DATA / "polls.json") if p.get("total")]
            return self.reply(polls[-1] if polls else None)
        return super().do_GET()

    def do_POST(self):
        route = self.path.split("?")[0]
        try:
            data = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        except ValueError:
            return self.reply({"error": "bad json"}, 400)
        data["saved"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
        if route == "/api/poll":
            append(DATA / "polls.json", data)
            return self.reply({"ok": True})
        if route == "/api/rehearsal":
            append(DATA / "rehearsals.json", data)
            return self.reply({"ok": True})
        return self.reply({"error": "not found"}, 404)


def serve(port):
    handler = functools.partial(Handler, directory=str(SLIDES))
    try:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    except OSError:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def open_in_browser(url, new_window=False):
    """Chrome if it is there (the deck is made in it), else the default browser."""
    if sys.platform == "darwin":
        for app in ("Google Chrome", "Chromium"):
            if Path(f"/Applications/{app}.app").exists():
                flags = ["-na", app, "--args", "--new-window", url] if new_window else ["-a", app, url]
                subprocess.run(["open", *flags], check=False)
                return
    elif sys.platform.startswith("linux"):
        for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
            exe = shutil.which(name)
            if exe:
                subprocess.Popen([exe, *(["--new-window"] if new_window else []), url],
                                 stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
                return
    (webbrowser.open_new if new_window else webbrowser.open)(url)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("mode", choices=["practice", "live"], help="practice: logs timings; live: the day")
    parser.add_argument("--port", type=int, help="default 8797 practice, 8796 live")
    parser.add_argument("--no-presenter", action="store_true", help="do not open the presenter view")
    parser.add_argument("--klassisch", action="store_true", help="the first look: ink on rice paper (default: Farbe)")
    parser.add_argument("--no-browser", action="store_true", help="only print the addresses")
    args = parser.parse_args()

    server = serve(args.port or PORTS[args.mode])
    port = server.server_address[1]
    deck = f"http://127.0.0.1:{port}/deck.html?mode={args.mode}&look={'klassisch' if args.klassisch else 'farbe'}"
    presenter = f"http://127.0.0.1:{port}/presenter.html"
    print()
    say(f"Deck:      {deck}")
    say(f"Presenter: {presenter}")
    say("In the deck: → next · ← back · F full screen · L finish animation · N note · S presenter. Ctrl+C stops.")
    print(flush=True)
    if not args.no_browser:
        if not args.no_presenter:
            open_in_browser(presenter, new_window=True)
            time.sleep(0.6)
        open_in_browser(deck, new_window=not args.no_presenter)
    try:
        while True:
            time.sleep(3600)
    except KeyboardInterrupt:
        pass
    finally:
        server.shutdown()
        say("Stopped.")


if __name__ == "__main__":
    main()
