'use strict';
// The pen: the drawing helpers of the "Agentic Engineering" talk (live/explain.js),
// so lines, tickets and page rings look the same in every talk of the project
// (penCircle gains an optional ry for ellipses; penStroke and make are new). roughRect / ticket wobble with a Park-Miller seed; penCircle / penLine
// use mulberry32. Same seed, same drawing, on every run.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  function rng(seed) {
    return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 - 0.5; };
  }
  function roughRect(x, y, w, h, seed, j = 1.3) {
    const r = rng(seed), p = () => r() * 2 * j;
    const c = [[x + p(), y + p()], [x + w + p(), y + p()], [x + w + p(), y + h + p()], [x + p(), y + h + p()]];
    let d = `M${c[0][0].toFixed(1)} ${c[0][1].toFixed(1)}`;
    for (let i = 0; i < 4; i++) {
      const a = c[i], b = c[(i + 1) % 4];
      d += ` Q${((a[0] + b[0]) / 2 + p()).toFixed(1)} ${((a[1] + b[1]) / 2 + p()).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    }
    return d + ' Z';
  }
  function ticket(x, y, w, h, seed) {
    const r = rng(seed), p = () => r() * 2.2, n = Math.min(8, h / 3), m = y + h / 2;
    return `M${x + p()} ${y + p()} H${x + w + p()} V${m - n} a${n} ${n} 0 0 0 0 ${2 * n} V${y + h + p()} H${x + p()} V${m + n} a${n} ${n} 0 0 0 0 ${-2 * n} Z`;
  }
  function mulberry(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pt = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  function penCircle(cx, cy, r, seed, ry = r) {
    const rand = mulberry(seed), start = -Math.PI * 0.6 + rand() * 0.8, n = 14, points = [];
    for (let i = 0; i <= n; i++) {
      const a = start + Math.PI * 2 * 1.07 * i / n, k = (1 + 0.04 * rand() + 0.05 * (i / n));
      points.push([cx + r * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
    }
    let d = `M${pt(points[0])}`;
    for (let i = 0; i < n; i++) {
      const p0 = points[i - 1] || points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] || p2;
      d += ` C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`;
    }
    return d;
  }
  function penLine(seed, w, h, t) {
    const r = mulberry(seed), rand = () => r() - 0.5;
    const n = 18, bow = 1.3 + rand(), rise = 2 * rand(), side = rand() > 0 ? 1 : -1, top = [], bottom = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, cap = Math.max(0.3, Math.min(1, Math.sqrt(Math.min(s / 0.07, (1 - s) / 0.16))));
      const y = h / 2 + side * bow * Math.sin(Math.PI * s) - rise * (s - 0.5) + 0.35 * rand();
      const half = (t / 2) * (1 - 0.3 * s) * (0.88 + 0.24 * rand()) * cap;
      top.push(pt([s * w, y - half]));
      bottom.unshift(pt([s * w, y + half]));
    }
    return `M${top.join(' L')} L${bottom.join(' L')} Z`;
  }
  // A hand-drawn stroke between two points: a slight bow, steady per seed.
  function penStroke(x1, y1, x2, y2, seed, bow = 0.04) {
    const r = mulberry(seed), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    const b = (r() - 0.5) * 2 * bow * len, mx = (x1 + x2) / 2 - dy / len * b, my = (y1 + y2) / 2 + dx / len * b;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  function make(name, attrs = {}, parent, text) {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  window.Pen = { NS, rng, mulberry, roughRect, ticket, penCircle, penLine, penStroke, make, INK: '#1f1c18', RED: '#b23121', PAPER: '#f6f5f1' };
})();
