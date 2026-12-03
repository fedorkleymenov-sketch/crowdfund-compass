"""Run every page of the app headless and report exceptions (final redesign, 03.12: 4 pages; old deep links map to Check-up)."""
import sys, re, os
from streamlit.testing.v1 import AppTest
APP = os.path.join(os.path.dirname(__file__), "..", "..", "app", "app.py")
PAGES = ["Home", "Check-up", "Coach view", "How it works", "Goal optimizer", "Similar campaigns", "Benchmarks"]
bad = 0
for p in PAGES:
    at = AppTest.from_file(APP, default_timeout=180)
    at.query_params["page"] = p
    at.run()
    bad += len(at.exception)
    print(f"{p:18} exceptions: {len(at.exception)}", [e.message[:200] for e in at.exception])
sys.exit(1 if bad else 0)
