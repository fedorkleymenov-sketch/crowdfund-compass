"""Background: topographic contour lines (an Alpine map) for the deck, written to slides/js/topo.js.
Smooth random terrain -> matplotlib contour lines -> SVG path strings. Run once; the result is fixed (seed)."""
import numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from pathlib import Path
rng = np.random.default_rng(11)
W, H = 1800, 1100                      # a bit larger than the 1600x900 slide, so it can drift
x, y = np.meshgrid(np.linspace(0, W, 360), np.linspace(0, H, 220))
z = np.zeros_like(x)
for _ in range(16):                    # sum of soft hills and valleys
    cx, cy = rng.uniform(-100, W + 100), rng.uniform(-100, H + 100)
    s = rng.uniform(140, 420); a = rng.uniform(-1, 1.6)
    z += a * np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s ** 2))
z += 0.35 * np.sin(x / 260 + 1.3) * np.cos(y / 210)
cs = plt.contour(x, y, z, levels=26)
paths = []
for i, segs in enumerate(cs.allsegs):
    for seg in segs:
        if len(seg) < 12: continue
        seg = seg[::2]
        d = "M" + " L".join(f"{px:.0f} {py:.0f}" for px, py in seg)
        paths.append((i % 5 == 0, d))
out = Path(__file__).resolve().parents[1] / "slides/js/topo.js"
out.write_text("window.TOPO=" + str([[int(m), d] for m, d in paths]).replace("'", '"') + ";\n")
print(len(paths), "lines,", out.stat().st_size // 1024, "KB")
