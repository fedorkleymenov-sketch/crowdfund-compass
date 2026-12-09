'use strict';
// The pages of «Crowdfund Compass · Lea's story». Each page is SVG; <g data-f="k"> is what step k reveals
// (deck.js, reveal()). Step counts match notes.js. Numbers: window.DATA (data.js), window.BEST (best.js).
// Look: the Tianxia paper and ink, with Swiss-alpine marks: ridges, the yellow trail signs, the white-red-white
// mountain blaze, a compass seal. Real app screens sit in hand-drawn browser frames.
(() => {
  const { penCircle, penStroke, roughRect } = Pen;
  const D = window.DATA, B = window.BEST;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const T = (x, y, cls, s, a = '') => `<text x="${x}" y="${y}" class="${cls}" ${a}>${esc(s)}</text>`;
  const TI = (x, y, cls, s, a = '') => T(x, y, cls, s, `data-a="ink" ${a}`);
  const TY = (x, y, cls, s, a = '') => `<text x="${x}" y="${y}" class="${cls}" data-a="type" data-full="${esc(s)}" ${a}>${esc(s)}</text>`;
  const P = (d, cls = 'ln ln-3', a = '') => `<path d="${d}" class="${cls}" ${a}/>`;
  const F = (k, inner, a = '') => `<g data-f="${k}" ${a}>${[].concat(inner).join('')}</g>`;
  const G = (inner, a = '') => `<g ${a}>${[].concat(inner).join('')}</g>`;
  const COUNT = (x, y, to, size, cls = 't-huge', o = {}) => {
    const { pre = '', suf = '', a = '', ms = 1300, sep = false } = o;
    const shown = pre + (sep ? Number(to).toLocaleString('en-US') : to) + suf;
    return `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" data-a="count" data-to="${to}" data-pre="${esc(pre)}" data-suf="${esc(suf)}" data-dec="0" data-ms="${ms}" ${sep ? 'data-sep=""' : ''} ${a}>${esc(shown)}</text>`;
  };
  const put = (svg, html) => { const g = Pen.make('g', {}, svg); g.innerHTML = [].concat(html).join(''); return g; };
  const dot = (x, y, r, cls, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}" ${a}/>`;
  const kick = (s, y = 150, x = 110) => TI(x, y, 't-kicker', s, 'font-size="20"');
  const head = (s, size = 60, y = 220, x = 106) => TI(x, y, 't-title', s, `font-size="${size}"`);
  const ring = (cx, cy, r, seed, w = 6, cls = 'ln', a = '', ry = r) => `<path d="${penCircle(cx, cy, r, seed, ry)}" class="${cls}" style="stroke-width:${w}px" filter="url(#brush)" ${a}/>`;
  const stroke = (x1, y1, x2, y2, seed, w = 6, cls = 'ln', a = '', bow = 0.02) => `<path d="${penStroke(x1, y1, x2, y2, seed, bow)}" class="${cls}" style="stroke-width:${w}px" filter="url(#brush)" ${a}/>`;
  const wash = (cx, cy, rx, ry, op = 0.1, a = '') => `<g data-a="ink" data-op="${op}" data-blur="30" ${a}><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="fill-ink" filter="url(#inkwash)"/></g>`;
  const card = (x, y, w, h, seed, a = '') => G([`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="fill-card"/>`, P(roughRect(x, y, w, h, seed, 1), 'ln ln-1', 'opacity=".55" data-a="none"')], a);
  const arrow = (d, cls = 'ln ln-2', a = '') => P(d, cls, `marker-end="url(#arrow-ink)" ${a}`);
  const arrowPen = (d, a = '') => P(d, 'ln ln-3 ln-pen', `marker-end="url(#arrow-red)" ${a}`);
  const tick = (x, y, s = 1, cls = 'ln ln-8 ln-pen') => P(`M${x} ${y} l${12 * s} ${14 * s} l${26 * s} ${-34 * s}`, cls, 'filter="url(#brush)"');
  const cross = (x, y, s = 20, cls = 'ln ln-5 ln-pen') => P(`M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}`, cls, 'filter="url(#brush)"');
  const ripples = (cx, cy, r, cls = 'ln ln-2 ln-pen', op = 0.6) => G(['', ' d1', ' d2'].map((d) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls} ripple${d}" opacity="${op}" data-a="none"/>`), 'data-a="none"');
  const pct = (v) => `${Math.round(v)}%`;

  // ---------------------------------------------------------------- the alpine kit
  // the compass seal: the red stamp of the talk, with a white needle instead of a character
  const seal = (cx, cy, s, rot = -4, a = 'data-a="pop" data-from="2.3" data-ms="440"') => {
    const r = s * 0.3;
    return `<g ${a}><g transform="rotate(${rot} ${cx} ${cy})"><rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="${s * 0.08}" class="fill-pen" filter="url(#bleed)"/>`
      + `<rect x="${cx - s / 2 + s * 0.08}" y="${cy - s / 2 + s * 0.08}" width="${s * 0.84}" height="${s * 0.84}" rx="${s * 0.04}" fill="none" class="seal-in"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="none" class="seal-in" style="stroke-width:${s * 0.035}px;opacity:.9"/>`
      + `<path d="M${cx} ${cy - r} L${cx + r * 0.26} ${cy} L${cx} ${cy + r} L${cx - r * 0.26} ${cy} Z" class="fill-bg"/>`
      + `<text x="${cx}" y="${cy - r * 1.22}" class="t-bg" font-size="${s * 0.17}" font-weight="700" text-anchor="middle">N</text></g></g>`;
  };
  // a drawn compass: rings, ticks, a needle (needle group can swing in with data-a="tf")
  const compass = (cx, cy, r, seed, swing = true) => {
    const ticks = [];
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18, l = i % 9 === 0 ? 0.16 : i % 3 === 0 ? 0.09 : 0.05;
      ticks.push(`M${(cx + Math.sin(a) * r * 0.86).toFixed(1)} ${(cy - Math.cos(a) * r * 0.86).toFixed(1)} L${(cx + Math.sin(a) * r * (0.86 - l)).toFixed(1)} ${(cy - Math.cos(a) * r * (0.86 - l)).toFixed(1)}`);
    }
    const lab = [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([s, d]) => {
      const a = d * Math.PI / 180;
      return T((cx + Math.sin(a) * r * 0.6).toFixed(1), (cy - Math.cos(a) * r * 0.6 + r * 0.07).toFixed(1), d ? 't-title t-soft' : 't-title t-pen', s, `font-size="${r * 0.2}" text-anchor="middle"`);
    }).join('');
    const needle = `<g data-a="${swing ? 'tf' : 'fade'}" data-from="rotate(-70deg)" data-to="rotate(14deg)" data-ms="2200" style="transform-origin:${cx}px ${cy}px;transform:rotate(14deg)">`
      + `<g><animateTransform attributeName="transform" type="rotate" values="0 ${cx} ${cy};5 ${cx} ${cy};-2 ${cx} ${cy};0 ${cx} ${cy}" dur="7s" repeatCount="indefinite"/>`
      + `<path d="M${cx} ${cy - r * 0.62} L${cx + r * 0.09} ${cy} L${cx - r * 0.09} ${cy} Z" class="fill-pen"/>`
      + `<path d="M${cx} ${cy + r * 0.62} L${cx + r * 0.09} ${cy} L${cx - r * 0.09} ${cy} Z" class="fill-ink" opacity=".85"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${r * 0.05}" class="fill-bg" stroke-width="3" style="stroke:var(--ink)"/></g></g>`;
    return G([
      G([ring(cx, cy, r, seed, 7), ring(cx, cy, r * 0.93, seed + 1, 2.5, 'ln ln-soft')], 'data-a="stagger-draw" data-ms="900"'),
      P(ticks.join(' '), 'ln ln-2', 'data-a="fade" opacity=".7"'),
      G(lab, 'data-a="ink"'),
      needle,
    ]);
  };
  // the yellow Swiss trail sign (an arrow-shaped plate on a post)
  const sign = (x, y, w, text, sub = '', a = '') => {
    const h = sub ? 64 : 44;
    return G([
      P(`M${x + 14} ${y + h} L${x + 14} ${y + h + 46}`, 'ln ln-5', 'data-a="none"'),
      `<path d="M${x} ${y} L${x + w} ${y} L${x + w + 22} ${y + h / 2} L${x + w} ${y + h} L${x} ${y + h} Z" class="sign" filter="url(#pen)"/>`,
      T(x + 14, y + (sub ? 28 : 30), 't-sign', text, 'font-size="22"'),
      sub ? T(x + 14, y + 54, 't-sign', sub, 'font-size="18" font-weight="500"') : '',
    ], a);
  };
  // the white-red-white blaze painted on a rock (mountain trail)
  const blaze = (x, y, s = 1) => G([`<rect x="${x}" y="${y}" width="${30 * s}" height="${8 * s}" class="blz-w"/>`, `<rect x="${x}" y="${y + 8 * s}" width="${30 * s}" height="${8 * s}" class="fill-pen"/>`, `<rect x="${x}" y="${y + 16 * s}" width="${30 * s}" height="${8 * s}" class="blz-w"/>`, `<rect x="${x}" y="${y}" width="${30 * s}" height="${24 * s}" fill="none" class="ln ln-1"/>`]);
  // a board-game piece
  const MEEPLE = 'M0 -21 C5 -21 7.5 -17.5 7.5 -14 C7.5 -11 6 -9 4.5 -8 L15 -4.5 C18.5 -3.5 18.5 1.5 15 2.5 L8 3.5 L13.5 17 C14.5 19.5 13 21 11 21 L4 21 L0 12 L-4 21 L-11 21 C-13 21 -14.5 19.5 -13.5 17 L-8 3.5 L-15 2.5 C-18.5 1.5 -18.5 -3.5 -15 -4.5 L-4.5 -8 C-6 -9 -7.5 -11 -7.5 -14 C-7.5 -17.5 -5 -21 0 -21 Z';
  const meeple = (x, y, s, cls = 'fill-ink', a = '') => `<path d="${MEEPLE}" transform="translate(${x} ${y}) scale(${s})" class="${cls}" ${a}/>`;
  // mountain ridges as ink washes (back to front)
  const ridges = (op = 1) => [
    G(`<path d="M0 900 L0 700 C 140 640 230 690 330 630 C 420 575 470 520 560 560 C 650 600 720 600 800 650 C 880 700 980 690 1080 740 C 1180 790 1300 770 1420 820 L1600 860 L1600 900 Z" class="fill-ink" filter="url(#inkwash)"/>`, `data-a="ink" data-op="${0.11 * op}" data-blur="20" class="i-indigo ridge"`),
    G(`<path d="M0 900 L0 800 C 160 760 280 790 400 750 C 520 712 600 770 720 780 C 840 790 940 840 1040 860 L1600 880 L1600 900 Z" class="fill-ink" filter="url(#inkwash)"/>`, `data-a="ink" data-op="${0.15 * op}" data-blur="20" class="i-jade ridge"`),
  ].join('');
  // a real app screen in a hand-drawn browser window; the image is clipped to the frame
  let clipN = 0;
  const screen = (x, y, w, h, href, seed, a = 'data-a="rise" data-dy="40"', url = 'crowdfund-compass.streamlit.app') => {
    const id = `scr${clipN++}`, bar = 34;
    return G([
      `<defs><clipPath id="${id}"><rect x="${x}" y="${y + bar}" width="${w}" height="${h - bar}"/></clipPath></defs>`,
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="scr-bg" filter="url(#shadow-s)"/>`,
      `<image href="${href}" x="${x}" y="${y + bar}" width="${w}" height="${h - bar}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id})"/>`,
      P(`M${x} ${y + bar} L${x + w} ${y + bar}`, 'ln ln-1', 'data-a="none" opacity=".5"'),
      dot(x + 18, y + 17, 5, 'fill-pen', 'opacity=".8"'), dot(x + 36, y + 17, 5, 'fill-soft'), dot(x + 54, y + 17, 5, 'fill-soft'),
      T(x + 80, y + 23, 't-type t-mute', url, 'font-size="15"'),
      P(roughRect(x, y, w, h, seed, 1.2), 'ln ln-2', 'data-a="none" filter="url(#pen)"'),
    ], a);
  };
  // a hand note with an arrow (annotation in Caveat)
  const note = (x, y, s, size = 36, cls = 't-hand t-pen', a = '') => TI(x, y, cls, s, `font-size="${size}" ${a}`);
  const bubble = (x, y, w, h, seed, tail, a = '') => G([`<path d="${roughRect(x, y, w, h, seed, 1.6)}" class="fill-card"/>`, P(roughRect(x, y, w, h, seed, 1.6), 'ln ln-2', 'data-a="none" filter="url(#pen)"'), P(tail, 'ln ln-2', 'data-a="none" filter="url(#pen)"')], a);

  // ------------------------------------------------------------------- 1 title
  const title = { build(svg) {
    put(svg, F(0, [
      wash(1230, 380, 240, 260, 0.08, 'class="i-ochre sun"'),
      ridges(),
      compass(1230, 375, 205, 3),
      G([`<rect x="1163" y="613" width="${window.QR.n * 5.4 + 22}" height="${window.QR.n * 5.4 + 22}" rx="8" fill="#fff" style="stroke:var(--ink);stroke-width:1.5px"/>`,
        `<path d="${window.QR.d}" transform="translate(1174 624) scale(5.4)" fill="#111"/>`,
        T(1174 + window.QR.n * 2.7, 820, 't-hand t-pen', 'scan me · follow on your phone', 'font-size="26" text-anchor="middle"')], 'data-a="pop" data-from="1.3"'),
      TY(112, 250, 't-kicker', 'GROUP 11  ·  A PRE-LAUNCH CHECK FOR KICKSTARTER', 'font-size="20" data-cps="70"'),
      TI(100, 400, 't-huge', 'Crowdfund', 'font-size="150"'),
      TI(100, 535, 't-huge', 'Compass', 'font-size="150"'),
      T(108, 610, 't-it', 'Know before you launch.', 'font-size="54" data-a="ink"'),
      stroke(110, 636, 640, 630, 5, 7, 'ln ln-pen', 'data-ms="800"'),
      TI(112, 712, 't-soft', 'Alexandre Arcauz  ·  Fedor Kleymenov  ·  Nico Braun', 'font-size="28"'),
      TI(112, 752, 't-mute', 'University of St. Gallen  ·  Business Analytics & Data Science  ·  9 December 2026', 'font-size="21"'),
      seal(700, 468, 66, -5),
    ]));
  } };

  // -------------------------------------------------------------------- 2 lea
  const lea = { build(svg) {
    const bx = 860, by = 230, bw = 560, bh = 380, dp = 46;
    const lid = [
      `<defs><clipPath id="lid"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6"/></clipPath></defs>`,
      `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" class="lid-bg"/>`,
      G([`<path d="M${bx} ${by + bh} L${bx} ${by + 250} L${bx + 120} ${by + 150} L${bx + 190} ${by + 205} L${bx + 330} ${by + 70} L${bx + 420} ${by + 160} L${bx + 480} ${by + 120} L${bx + bw} ${by + 200} L${bx + bw} ${by + bh} Z" class="lid-mtn"/>`,
        `<path d="M${bx + 300} ${by + 98} L${bx + 330} ${by + 70} L${bx + 362} ${by + 101} L${bx + 345} ${by + 96} L${bx + 330} ${by + 108} L${bx + 314} ${by + 95} Z" class="lid-snow"/>`,
        `<path d="M${bx + 40} ${by + bh - 20} C ${bx + 160} ${by + 300} ${bx + 120} ${by + 250} ${bx + 230} ${by + 230} S ${bx + 300} ${by + 160} ${bx + 330} ${by + 110}" class="lid-trail"/>`], 'clip-path="url(#lid)"'),
      T(bx + 34, by + 64, 't-title', 'Alpine Trails', 'font-size="54" font-weight="700"'),
      T(bx + 36, by + 98, 't-it t-soft', 'a cooperative hiking game · 1–4 players', 'font-size="24"'),
      blaze(bx + bw - 70, by + 30, 1),
    ];
    put(svg, [
      F(0, [
        kick('PART 1 · THE FOUNDER'),
        head('Meet Lea', 76, 250),
        TI(112, 320, 't-serif', '23, student at HSG, St. Gallen', 'font-size="34"'),
        TI(112, 372, 't-it t-soft', 'and an idea for a board game', 'font-size="34"'),
        G([`<path d="M${bx + bw} ${by} L${bx + bw + dp} ${by - dp * 0.6} L${bx + bw + dp} ${by + bh - dp * 0.6} L${bx + bw} ${by + bh} Z" class="fill-ink" opacity=".14"/>`,
          `<path d="M${bx} ${by} L${bx + dp} ${by - dp * 0.6} L${bx + bw + dp} ${by - dp * 0.6} L${bx + bw} ${by} Z" class="fill-ink" opacity=".07"/>`,
          ...lid, P(roughRect(bx, by, bw, bh, 31, 1.4), 'ln ln-3', 'data-a="none" filter="url(#pen)"')], 'data-a="rise" data-dy="60" data-ms="1100"'),
        G([meeple(1290, 690, 1.7, 'fill-pen'), meeple(1345, 696, 1.5, 'fill-jade'), meeple(1240, 700, 1.4, 'fill-ochre'),
          `<g transform="rotate(-12 1170 690)"><rect x="1144" y="664" width="52" height="52" rx="9" class="fill-card" style="stroke:var(--ink);stroke-width:2.5px"/>${dot(1158, 678, 4.5, 'fill-ink')}${dot(1170, 690, 4.5, 'fill-ink')}${dot(1182, 702, 4.5, 'fill-ink')}</g>`], 'data-a="stagger"'),
        note(740, 210, 'her game →', 38, 't-hand t-pen', 'text-anchor="end"'),
      ]),
      F(1, [
        P(penStroke(110, 448, 700, 446, 21, 0.002), 'ln ln-1 ln-soft'),
        COUNT(108, 560, 9000, 96, 't-huge', { pre: '$', sep: true }),
        TI(112, 606, 't-soft', 'to print the first copies', 'font-size="28"'),
        G([T(112, 690, 't-serif', 'a bank loan?', 'font-size="34"'), cross(330, 678, 18)], 'data-a="ink"'),
        G([arrowPen('M112 750 L300 750'), T(320, 762, 't-title', 'Kickstarter', 'font-size="44" font-weight="700"')], 'data-a="ink"'),
      ]),
    ]);
  } };

  // ---------------------------------------------------------- 3 all or nothing
  const allornothing = { build(svg) {
    const x0 = 160, x1 = 1400, y = 430, h = 92, fx = x0 + (x1 - x0) * 14 / 15;
    put(svg, [
      F(0, [
        kick('PART 1 · THE ONE RULE'),
        head('All or nothing.', 88, 270),
        `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="10" class="fill-card"/>`,
        P(roughRect(x0, y, x1 - x0, h, 41, 1.6), 'ln ln-3', 'filter="url(#pen)"'),
        G([P(`M${x1} ${y - 40} L${x1} ${y + h + 26}`, 'ln ln-3'), `<path d="M${x1} ${y - 40} L${x1 + 70} ${y - 26} L${x1} ${y - 12} Z" class="fill-pen"/>`,
          T(x1 + 14, y + h + 66, 't-title', 'goal $15,000', 'font-size="38" text-anchor="end"')], 'data-a="ink"'),
        TI(x0, y + h + 66, 't-mute', '$0', 'font-size="30"'),
      ]),
      F(1, [
        G(`<rect x="${x0 + 8}" y="${y + 10}" width="${fx - x0 - 8}" height="${h - 20}" rx="6" class="fill-jade" opacity=".8"/>`, 'data-a="grow" data-ms="1500"'),
        COUNT(fx - 20, y + 66, 14000, 50, 't-title t-bg', { pre: '$', sep: true, a: 'text-anchor="end" font-weight="700"', ms: 1400 }),
        G([P(`M${x0 - 20} ${y + h / 2 + 30} L${x1 + 20} ${y + h / 2 - 30}`, 'ln ln-8 ln-pen', 'filter="url(#brush)"')], 'data-a="draw" data-ms="500"'),
        G([T(1110, 760, 't-huge t-pen', '$0', 'font-size="150"'), note(1310, 740, 'she gets nothing', 40)], 'data-a="pop" data-from="1.8"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------- 4 43 out of 100
  const odds = { build(svg) {
    const cols = 20, x0 = 170, y0 = 330, dx = 46, dy = 64;
    const pos = (i) => [x0 + (i % cols) * dx, y0 + Math.floor(i / cols) * dy];
    const ok = [], bad = [], cover = [];
    for (let i = 0; i < 100; i++) {
      const [x, y] = pos(i), r = (i * 37) % 100;            // the 57 that fail, spread over the grid
      (r < 43 ? ok : bad).push(meeple(x, y, 0.95, 'fill-ink', 'data-gap="8"'));
      if (r >= 43) cover.push(meeple(x, y, 1.0, 'fill-bg', 'data-gap="10" data-op=".82"'));
    }
    put(svg, F(0, [
      kick("PART 1 · KICKSTARTER'S OWN NUMBERS"),
      head('100 campaigns', 60),
      G([...ok, ...bad], 'data-a="stagger"'),
      G(cover, 'data-a="stagger" data-gap="300"'),
      G([COUNT(1100, 230, 43, 120, 't-huge t-jade', { suf: '', ms: 900 })], 'data-a="none"'),
      TI(1250, 196, 't-serif', 'out of 100 reach', 'font-size="30"'),
      TI(1250, 232, 't-serif', 'their goal', 'font-size="30"'),
      note(1490, 690 + 70, '57 get nothing', 44, 't-hand t-pen', 'text-anchor="end"'),
    ]));
  } };

  // ------------------------------------------------------------------ 5 advice
  const advice = { build(svg) {
    const b = D.proposal_bands, cx = 990, cw = 66, base = 780, hmax = 190;
    put(svg, [
      F(0, [
        kick('PART 1 · LEA ASKS AROUND'),
        G([bubble(110, 190, 420, 120, 51, 'M190 310 L170 352 L240 310'), T(140, 262, 't-title', '«Ask for less money!»', 'font-size="38"'), note(150, 386, 'her friend', 32, 't-hand')], 'data-a="rise" data-dy="30" data-gap="300"'),
        G([bubble(590, 170, 400, 120, 52, 'M670 290 L650 332 L720 290'), T(620, 242, 't-title', '«Make a video.»', 'font-size="38"'), note(630, 366, 'her uncle', 32, 't-hand')], 'data-a="rise" data-dy="30" data-gap="300"'),
        G([bubble(1050, 196, 440, 120, 53, 'M1130 316 L1110 358 L1180 316'), T(1080, 268, 't-title', '«Post it on Reddit.»', 'font-size="38"'), note(1090, 392, 'the internet', 32, 't-hand')], 'data-a="rise" data-dy="30" data-gap="300"'),
        note(1490, 460, 'gut feeling', 46, 't-hand t-pen', 'text-anchor="end" transform="rotate(-3 1490 460)"'),
      ]),
      F(1, [
        P(penStroke(110, 500, 1490, 498, 55, 0.002), 'ln ln-1 ln-soft'),
        TI(110, 560, 't-kicker', 'OUR PROPOSAL · 7 NOVEMBER', 'font-size="20"'),
        TI(108, 640, 't-it', 'The lower the goal,', 'font-size="56"'),
        TI(108, 708, 't-it', 'the higher the chance.', 'font-size="56"'),
        note(112, 780, 'our first hypothesis', 36, 't-hand t-pen'),
        G(b.map(([lab, v], i) => G([
          `<rect x="${cx + i * cw}" y="${base - v / 60 * hmax}" width="${cw - 18}" height="${v / 60 * hmax}" class="fill-indigo" opacity="${0.35 + 0.08 * (6 - i)}"/>`,
          T(cx + i * cw + (cw - 18) / 2, base - v / 60 * hmax - 10, 't-sans-b', `${v}%`, 'font-size="20" text-anchor="middle"'),
          T(cx + i * cw + (cw - 18) / 2, base + 26, 't-mute', lab, 'font-size="15" text-anchor="middle"')])), 'data-a="stagger"'),
        P(`M${cx - 10} ${base} L${cx + 7 * cw} ${base}`, 'ln ln-2'),
        TI(cx, 548, 't-mute', 'funded, by goal · old Kaggle file (to 2017)', 'font-size="18"'),
      ]),
    ]);
  } };

  // ----------------------------------------------------------------- 6 compass
  const compassPage = { build(svg) {
    put(svg, [F(0, [
      kick('SO WE BUILT LEA SOMETHING BETTER'),
      head('Crowdfund Compass', 72, 250),
      TI(112, 312, 't-it t-soft', 'a check before you launch', 'font-size="38"'),
      COUNT(108, 520, 489000, 120, 't-huge', { sep: true, ms: 1600 }),
      TI(112, 572, 't-serif', 'real Kickstarter campaigns collected, up to 2026', 'font-size="32"'),
      TI(112, 640, 't-it', 'What did the funded ones do differently,', 'font-size="38"'),
      TI(112, 686, 't-it', 'before they launched?', 'font-size="38"'),
      wash(1180, 470, 250, 250, 0.06, 'class="i-ochre"'),
      compass(1180, 470, 230, 9),
      seal(1440, 196, 58, 6),
    ]), F(1, [
      note(112, 800, 'weeks before launch:', 38, 't-hand t-pen'),
      ...[['Launch', 'fill-jade', 520], ['Adjust', 'fill-ochre', 720], ['Rethink', 'fill-pen', 920]].map(([l, c, x]) => G([`<rect x="${x}" y="760" width="170" height="56" rx="28" class="${c}" opacity=".9"/>`, T(x + 85, 798, 't-title t-bg', l + '?', 'font-size="32" text-anchor="middle" font-weight="700"')], 'data-a="pop" data-from="1.6" data-gap="220"')),
      note(1120, 800, '+ the one change that helps most', 34, 't-hand'),
    ])]);
  } };

  // ------------------------------------------------------------------- 7 plan
  const plan = { build(svg) {
    const fw = 300, fh = fw * 1680 / 700;
    put(svg, [
      F(0, [
        kick('THE APP · CHECK-UP'),
        head("Lea's plan", 56),
        screen(110, 240, fw, 545, 'img/app/form.jpg', 61, 'data-a="rise" data-dy="40"', 'streamlit.app'),
        G([note(470, 330, 'goal $15,000', 40, 't-hand'), note(470, 392, '30 days', 40, 't-hand'), note(470, 454, 'a video ✓', 40, 't-hand'),
          note(470, 516, 'pre-launch page ✗', 40, 't-hand t-pen')], 'data-a="stagger"'),
      ]),
      F(1, [
        screen(840, 210, 650, 34 + 650 * 624 / 1089, 'img/app/verdict.jpg', 62, 'data-a="rise" data-dy="40"'),
        arrowPen('M720 560 C 760 520 790 470 830 440'),
        note(470, 640, 'one click', 44),
        G([ring(1250, 462, 108, 63, 4, 'ln ln-pen', '', 60)], 'data-a="draw" data-ms="700"'),
        note(1490, 640, 'about 40% · between 23 and 60', 36, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
    void fh;
  } };

  // -------------------------------------------------------------------- 8 why
  const why = { build(svg) {
    const w = 840, h = 34 + w * 700 / 1089;
    put(svg, F(0, [
      kick('PART 1 · WHY THIS RESULT?'),
      head('It tells her why', 56),
      screen(110, 250, w, h, 'img/app/why.jpg', 71),
      G([T(1020, 330, 't-kicker', 'STRONG', 'font-size="20" style="fill:var(--jade)"'), T(1020, 384, 't-title', 'her pitch', 'font-size="44"'), T(1020, 434, 't-title', 'her timing', 'font-size="44"')], 'data-a="ink"'),
      G([T(1020, 540, 't-kicker', 'WEAK', 'font-size="20"'), T(1020, 594, 't-title', 'her ambition', 'font-size="44"'), T(1020, 644, 't-title', 'her presentation', 'font-size="44"')], 'data-a="ink" class="t-pen-k"'),
      note(1020, 730, 'compared with campaigns like hers', 32, 't-hand t-soft'),
    ]));
  } };

  // -------------------------------------------------------------------- 9 try
  const tryit = { build(svg) {
    const w1 = 620, h1 = 34 + w1 * 636 / 1048, w2 = 640, h2 = 34 + w2 * 862 / 1089;
    put(svg, [
      F(0, [
        kick('THE APP · YOUR BEST MOVE'),
        head('A pre-launch page', 56),
        screen(110, 260, w1, h1, 'img/app/bestmove.jpg', 81),
        note(120, 720, 'a page where fans sign up before day one', 36, 't-hand'),
      ]),
      F(1, [
        screen(850, 150, w2, h2, 'img/app/whatif_on.jpg', 82),
        G([ring(1272, 456, 122, 83, 4, 'ln ln-pen', '', 26)], 'data-a="draw" data-ms="600"'),
        G([ring(1318, 578, 84, 84, 4, 'ln ln-pen', '', 40)], 'data-a="draw" data-ms="600"'),
        G([T(860, 820, 't-huge', '40', 'font-size="84"'), arrowPen('M960 792 L1060 792'), T(1080, 820, 't-huge t-pen', '63', 'font-size="84"'), note(1190, 812, 'she tries it herself', 38)], 'data-a="ink"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 10 trail
  const trail = { build(svg) {
    const g = D.alpine.grid, keys = ['15000|30|30|1|0', ...D.alpine.stack.map(([, k]) => k)];
    const v = keys.map((k) => Math.round(g[k][1]));
    const pts = [[190, 730], [500, 620], [800, 505], [1070, 390], [1300, 270]];
    const labels = [["Lea's plan", 'as she planned it'], ['+ pre-launch page', 'fans before day one'], ['+ goal $9,000', 'not $15,000'], ['+ 21 days', 'not 30'], ['+ prepare 90 days', 'not 30']];
    const signAt = [[110, 590], [240, 494], [540, 380], [810, 264], [1032, 166]];
    const seg = (i) => { const [p, q] = [pts[i], pts[i + 1]]; return `M${p[0]} ${p[1]} C ${p[0] + 110} ${p[1] + 6} ${q[0] - 130} ${q[1] + 60} ${q[0]} ${q[1]}`; };
    const way = (i) => G([
      dot(pts[i][0], pts[i][1], 11, i ? 'fill-pen' : 'fill-ink'),
      sign(signAt[i][0], signAt[i][1], 226, labels[i][0], labels[i][1]),
      T(pts[i][0] + 22, pts[i][1] + (i === 4 ? 96 : 62), `t-huge${i ? ' t-pen' : ''}`, `${v[i]}%`, `font-size="${i === 4 ? 96 : 60}"`),
    ], 'data-a="ink"');
    const mtn = 'M60 840 L60 790 C 260 770 400 700 560 640 C 700 590 800 520 940 450 C 1060 390 1180 320 1270 250 C 1300 228 1330 222 1360 246 C 1420 300 1490 380 1560 430 L1560 840 Z';
    put(svg, [
      F(0, [
        kick('LEA KEEPS CLIMBING'),
        G(`<path d="${mtn}" class="fill-indigo"/>`, 'data-a="ink" data-op=".1" data-blur="20"'),
        G(`<path d="M1240 274 L1270 250 C 1300 228 1330 222 1360 246 L1392 274 L1360 266 L1330 282 L1300 262 L1268 280 Z" class="lid-snow"/>`, 'data-a="ink"'),
        way(0), P(seg(0), 'ln ln-5 trail-path'), way(1),
      ]),
      F(1, [P(seg(1), 'ln ln-5 trail-path'), way(2), note(560, 772, 'her friend was half right', 38), TI(562, 810, 't-it t-soft', 'and the app never suggests a goal below her minimum budget', 'font-size="24"')]),
      F(2, [
        P(seg(2), 'ln ln-5 trail-path'), way(3), P(seg(3), 'ln ln-5 trail-path'), way(4),
        G([P('M1330 268 L1330 180', 'ln ln-3'), `<path d="M1330 180 L1392 196 L1330 212 Z" class="fill-pen"/>`], 'data-a="pop"'),
        note(1490, 790, 'almost double · same game', 40, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
  } };

  // --------------------------------------------------------------- 11 question (night)
  const question = { build(svg) {
    put(svg, F(0, [
      G([ring(1300, 450, 300, 111, 3, 'ln ln-soft'), ring(1300, 450, 220, 112, 2, 'ln ln-soft'), ring(1300, 450, 140, 113, 2, 'ln ln-soft')], 'data-a="stagger-draw" data-ms="1200" opacity=".5"'),
      kick('THE BEST IDEA'),
      TI(108, 330, 't-it', 'If you start from zero,', 'font-size="80"'),
      TI(108, 430, 't-title', 'what should a first-timer launch?', 'font-size="72"'),
      stroke(112, 470, 1010, 464, 115, 7, 'ln ln-pen', 'data-ms="900"'),
      G([COUNT(108, 640, B.n, 120, 't-huge t-pen'), T(290, 600, 't-serif', 'kinds of projects', 'font-size="36"'), T(290, 644, 't-it t-soft', 'the same good plan, scored by our model', 'font-size="32"')], 'data-a="ink"'),
      TY(112, 740, 't-type t-soft', B.plan, 'font-size="19" data-cps="90"'),
    ]));
  } };

  // ----------------------------------------------------------------- 12 podium: altitude = chance
  const podium = { build(svg) {
    const Y = (p) => 820 - p * 6, by = Object.fromEntries(B.podium.map((p) => [p.sub, p]));
    const folk = by['Country & Folk'], film = by.Shorts, app = by.Apps, web = by.Web;
    const sx = 800, sy = Y(89);
    const mtn = `M110 840 L110 770 C 200 735 260 ${Y(22) + 6} 330 ${Y(22)} C 440 ${Y(22) - 30} 600 470 740 ${Y(85)} C 770 ${sy + 8} 790 ${sy} ${sx} ${sy} C 816 ${sy} 836 ${sy + 8} 860 ${Y(85.5)} C 1000 470 1150 ${Y(20) - 40} 1270 ${Y(20)} C 1380 ${Y(20) + 30} 1480 770 1560 780 L1560 840 Z`;
    const axis = [20, 40, 60, 80, 100].map((p) => G([P(`M98 ${Y(p)} L116 ${Y(p)}`, 'ln ln-2'), T(90, Y(p) + 7, 't-mute', `${p}%`, 'font-size="19" text-anchor="end"')])).join('');
    const lab = (p, x, y, side) => G([
      T(x, y, 't-kicker', `#${p.rank} OF ${B.n}`, `font-size="18" text-anchor="${side}"`),
      T(x, y + 50, 't-title', p.label, `font-size="48" text-anchor="${side}"`),
      T(x, y + 112, 't-huge t-jade', pct(p.mid), `font-size="64" text-anchor="${side}"`),
    ], 'data-a="rise" data-dy="30" data-gap="350"');
    const low = (p, x, y, side) => G([
      dot(x, y, 10, 'fill-pen'),
      T(x + (side === 'end' ? -24 : 24), y - 40, 't-kicker', `#${p.rank} OF ${B.n}`, `font-size="18" text-anchor="${side}"`),
      T(x + (side === 'end' ? -24 : 24), y + 2, 't-title', `${p.label} · ${pct(p.mid)}`, `font-size="40" text-anchor="${side}"`),
    ], 'data-a="rise" data-dy="30" data-gap="400"');
    put(svg, [
      F(0, [
        kick('THE SAME GOOD PLAN FOR EVERY KIND OF PROJECT  ·  ALTITUDE = CHANCE'),
        G(`<path d="${mtn}" class="fill-indigo"/>`, 'data-a="ink" data-op=".11" data-blur="20"'),
        G(`<path d="M${sx - 52} ${sy + 40} C ${sx - 30} ${sy + 12} ${sx - 12} ${sy} ${sx} ${sy} C ${sx + 14} ${sy} ${sx + 32} ${sy + 12} ${sx + 54} ${sy + 40} L${sx + 30} ${sy + 32} L${sx + 10} ${sy + 46} L${sx - 12} ${sy + 30} L${sx - 32} ${sy + 44} Z" class="lid-snow"/>`, 'data-a="ink"'),
        G(axis, 'data-a="fade"'),
        G([dot(sx - 16, Y(folk.mid), 10, 'fill-pen'), ripples(sx - 16, Y(folk.mid), 30), dot(sx + 30, Y(film.mid) + 4, 9, 'fill-pen')], 'data-a="pop"'),
        P(`M${sx - 40} ${Y(folk.mid)} L${sx - 150} ${Y(folk.mid)}`, 'ln ln-2', 'data-a="draw"'),
        lab(folk, sx - 170, Y(folk.mid) - 28, 'end'),
        P(`M${sx + 50} ${Y(film.mid) + 4} L${sx + 150} ${Y(film.mid) + 4}`, 'ln ln-2', 'data-a="draw"'),
        lab(film, sx + 170, Y(film.mid) - 24, 'start'),
        note(sx + 170, Y(film.mid) + 160, 'fans on day one', 40),
      ]),
      F(1, [
        low(app, 330, Y(app.mid), 'start'),
        low(web, 1270, Y(web.mid), 'end'),
        note(800, 800, 'the valley', 36, 't-hand t-soft', 'text-anchor="middle"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 13 twist
  const twist = { build(svg) {
    const hw = B.podium.find((p) => p.sub === 'Hardware'), app = B.podium.find((p) => p.sub === 'Apps');
    // a small device you can hold, and a phone full of apps
    const device = G([`<rect x="230" y="330" width="250" height="170" rx="26" class="fill-card"/>`, P(roughRect(230, 330, 250, 170, 131, 1.6), 'ln ln-3', 'filter="url(#pen)"'),
      ring(300, 415, 40, 132, 4), P('M300 390 L300 412', 'ln ln-3'), dot(410, 380, 9, 'fill-jade'), `<rect x="380" y="430" width="70" height="16" rx="8" class="fill-ink" opacity=".7"/>`,
      P('M250 500 C 250 520 460 520 460 500', 'ln ln-2 ln-soft')], 'data-a="rise" data-dy="40"');
    const icons = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) icons.push(`<rect x="${1182 + c * 48}" y="${300 + r * 52}" width="34" height="34" rx="8" class="fill-ink" opacity="${0.18 + ((r + c) % 3) * 0.12}"/>`);
    const phone = G([`<rect x="1160" y="250" width="180" height="320" rx="26" class="fill-card"/>`, P(roughRect(1160, 250, 180, 320, 133, 1.4), 'ln ln-3', 'filter="url(#pen)"'), ...icons, `<rect x="1225" y="545" width="50" height="7" rx="3" class="fill-ink" opacity=".5"/>`], 'data-a="rise" data-dy="40"');
    put(svg, [
      F(0, [
        kick('IF IT HAS TO BE A STARTUP'),
        TI(800, 230, 't-title', 'Build something people can hold.', 'font-size="64" text-anchor="middle"'),
        device, phone,
        G([T(355, 640, 't-huge t-jade', pct(hw.mid), 'font-size="130" text-anchor="middle"'), T(355, 692, 't-serif', 'a hardware product', 'font-size="32" text-anchor="middle"'), T(355, 728, 't-mute', `#${hw.rank} of ${B.n} · the best product idea`, 'font-size="21" text-anchor="middle"')], 'data-a="ink"'),
        G([T(1250, 640, 't-huge t-pen', pct(app.mid), 'font-size="130" text-anchor="middle"'), T(1250, 692, 't-serif', 'an app', 'font-size="32" text-anchor="middle"'), T(1250, 728, 't-mute', `#${app.rank} of ${B.n}`, 'font-size="21" text-anchor="middle"')], 'data-a="ink"'),
        cross(1250, 410, 70, 'ln ln-8 ln-pen'),
        note(800, 450, 'vs.', 60, 't-hand t-soft', 'text-anchor="middle"'),
      ]),
      F(1, [
        P(penStroke(110, 770, 1490, 768, 135, 0.002), 'ln ln-1 ln-soft'),
        G([meeple(1270, 812, 0.9, 'fill-pen'), meeple(1310, 816, 0.8, 'fill-ink'), meeple(1345, 816, 0.8, 'fill-ink'), meeple(1380, 816, 0.8, 'fill-ink')], 'data-a="stagger"'),
        note(1235, 826, "but Lea isn't alone →", 38, 't-hand', 'text-anchor="end"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 14 coach
  const coach = { build(svg) {
    const all = [], slot = [];
    for (let i = 0; i < 100; i++) {
      const x = 170 + (i % 10) * 54, y = 270 + Math.floor(i / 10) * 54;
      all.push(meeple(x, y, 0.85, 'fill-ink', 'data-gap="6" opacity=".75"'));
      if (i < 30) slot.push(`<rect x="${x - 24}" y="${y - 24}" width="48" height="48" rx="8" class="slot" data-gap="20"/>`);
    }
    put(svg, F(0, [
      kick('PART 2 · THE COACH'),
      G(all, 'data-a="stagger"'),
      G(slot, 'data-a="stagger"'),
      G([COUNT(820, 380, 100, 130, 't-huge'), T(1040, 360, 't-serif', 'teams in the programme', 'font-size="36"')], 'data-a="ink"'),
      G([COUNT(820, 540, 30, 130, 't-huge t-pen'), T(1000, 520, 't-serif', 'coaching slots', 'font-size="36"')], 'data-a="ink"'),
      TI(820, 690, 't-it', 'Who should get help first?', 'font-size="56"'),
    ]));
  } };

  // ------------------------------------------------------------- 15 coach view
  const coachview = { build(svg) {
    const w1 = 700, h1 = 34 + w1 * 1221 / 1400, w2 = 640, h2 = 34 + w2 * 1008 / 1400;
    put(svg, [
      F(0, [
        kick('THE APP · COACH VIEW'),
        head('Riskiest first', 56),
        screen(110, 240, w1, 545, 'img/app/coach_top.jpg', 151),
        screen(850, 160, w2, h2, 'img/app/coach_list.jpg', 152),
        note(860, 700, 'every team · its best move', 36, 't-hand'),
      ]),
      F(1, [
        G([ring(1090, 226, 255, 153, 4, 'ln ln-pen', '', 30)], 'data-a="draw" data-ms="700"'),
        note(1490, 790, '#1: an AI app · 1%', 44, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------ 16 coach result
  const coachresult = { build(svg) {
    const rows = [['at random', 17, 0], ['weakest categories first', 25, 0], ['a paper scorecard', 27, 0], ['Crowdfund Compass', 29, 1]];
    const row = (lab, n, ours, i) => {
      const y = 280 + i * 120 + (ours ? 20 : 0), cells = [];
      for (let c = 0; c < 30; c++) cells.push(`<rect x="${620 + c * 28}" y="${y - 30}" width="22" height="40" rx="4" class="${c < n ? (ours ? 'fill-pen' : 'fill-ink') : 'cell-empty'}" ${c < n ? `opacity="${ours ? 0.9 : 0.55}"` : ''} data-gap="12"/>`);
      return G([T(110, y, ours ? 't-title t-pen' : 't-title', lab, `font-size="${ours ? 44 : 38}"`), T(560, y + 4, ours ? 't-huge t-pen' : 't-huge', String(n), `font-size="${ours ? 64 : 52}" text-anchor="end"`), G(cells, 'data-a="stagger"')], 'data-a="fade" data-gap="200"');
    };
    put(svg, [
      F(0, [
        kick('PART 2 · DOES IT HELP? · 100 TEAMS, 30 SLOTS'),
        TI(110, 200, 't-it t-soft', 'of the 30 teams you pick, how many really miss their goal?', 'font-size="34"'),
        TI(112, 236, 't-mute', '2025 historical backtest, re-weighted to Kickstarter\'s real mix of outcomes (56% unsuccessful)', 'font-size="20"'),
        ...rows.slice(0, 3).map(([l, n, o], i) => row(l, n, o, i)),
      ]),
      F(1, [
        P(penStroke(110, 610, 1490, 608, 161, 0.002), 'ln ln-1 ln-soft'),
        row(...rows[3], 3),
        note(1490, 790, 'same 30 slots · two more teams that really missed their goal', 40, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 17 data
  const data = { build(svg) {
    const sheets = [];
    for (let i = 0; i < 24; i++) sheets.push(`<rect x="${130 + i * 5}" y="${330 - i * 5}" width="170" height="200" rx="4" class="fill-card" style="stroke:var(--ink);stroke-width:1.2px" data-gap="30"/>`);
    const groups = ['ambition', 'timing', 'pitch', 'founder', 'presentation', 'product'];
    put(svg, [
      F(0, [
        kick('BACKUP · HOW WE BUILT IT · THE DATA'),
        G(sheets, 'data-a="stagger"'),
        T(140, 572, 't-serif', '24 public snapshots', 'font-size="28" data-a="ink"'),
        arrow('M450 360 L560 360', 'ln ln-3'),
        COUNT(590, 400, 489000, 110, 't-huge', { sep: true, ms: 1500 }),
        TI(600, 450, 't-serif', 'campaigns, up to 2026', 'font-size="32"'),
        G([card(1080, 196, 410, 340, 177), T(1106, 240, 't-kicker', 'OUR DATA · SOURCE', 'font-size="17"'),
          T(1106, 290, 't-title', 'Kickstarter campaigns', 'font-size="32"'), T(1106, 322, 't-mute', 'goal, dates, category, text, result…', 'font-size="20"'),
          T(1106, 376, 't-serif', 'Source: Web Robots', 'font-size="28"'), T(1106, 406, 't-mute', 'webrobots.io · free public archive that', 'font-size="20"'),
          T(1106, 432, 't-mute', 'regularly saves Kickstarter\u2019s public lists', 'font-size="20"'),
          T(1106, 482, 't-serif t-pen', '24 saves merged,', 'font-size="26"'), T(1106, 514, 't-serif t-pen', 'each campaign kept once', 'font-size="26"')], 'data-a="rise" data-dy="30"'),

      ]),
      F(1, [
        P(penStroke(110, 610, 1490, 608, 171, 0.002), 'ln ln-1 ln-soft'),
        TI(110, 652, 't-kicker', 'THE TRAP · FAILURES VANISH FROM PUBLIC LISTS', 'font-size="20"'),
        G([T(110, 704, 't-serif', 'funded campaigns we still see', 'font-size="28"'), `<rect x="560" y="680" width="${0.85 * 600}" height="32" rx="4" class="fill-jade" opacity=".8"/>`, P(roughRect(560, 680, 600, 32, 172, 1), 'ln ln-1', 'data-a="none"'), T(1180, 708, 't-title', '85%', 'font-size="38"')], 'data-a="fade"'),
        G([T(110, 752, 't-serif', 'unsuccessful campaigns we still see', 'font-size="28"'), `<rect x="560" y="728" width="${0.47 * 600}" height="32" rx="4" class="fill-pen" opacity=".8"/>`, P(roughRect(560, 728, 600, 32, 173, 1), 'ln ln-1', 'data-a="none"'), T(1180, 756, 't-title t-pen', '47%', 'font-size="38"')], 'data-a="fade"'),
        note(110, 808, '→ so we compare within each category, and show a range', 34, 't-hand t-pen'),
      ]),
    ]);
  } };

  // ----------------------------------------------------------------- 18 model
  const model = { build(svg) {
    const tree = (x, y, s, seed) => {
      const n = [[0, 0], [-60, 70], [60, 70], [-90, 140], [-30, 140], [30, 140], [90, 140]].map(([a, b]) => [x + a * s, y + b * s]);
      const e = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b]) => `M${n[a][0]} ${n[a][1]} L${n[b][0]} ${n[b][1]}`).join(' ');
      return G([P(e, 'ln ln-2', 'filter="url(#pen)"'), ...n.map(([a, b], i) => dot(a, b, (i < 3 ? 10 : 8) * s, i < 3 ? 'fill-ink' : (i + seed) % 2 ? 'fill-jade' : 'fill-pen'))], 'data-a="ink"');
    };
    const bars = [['logistic regression', 0.857], ['random forest', 0.858], ['XGBoost', 0.859]];
    put(svg, [
      F(0, [
        kick('HOW WE BUILT IT · THE MODEL (FROM CLASS)'),
        tree(220, 250, 1, 0), T(380, 330, 't-title', '+', 'font-size="60" data-a="ink"'), tree(520, 250, 1, 1), T(680, 330, 't-title', '+', 'font-size="60" data-a="ink"'), tree(820, 250, 1, 2),
        TI(960, 330, 't-title', '… × 400', 'font-size="60"'),
        TI(1210, 330, 't-title t-pen', '= XGBoost', 'font-size="60" font-weight="700"'),
        note(220, 470, 'each small tree fixes the mistakes of the ones before', 38, 't-hand'),
      ]),
      F(1, [
        P(penStroke(110, 530, 1490, 528, 181, 0.002), 'ln ln-1 ln-soft'),
        ...bars.map(([l, v], i) => G([T(110, 610 + i * 62, 't-serif', l, 'font-size="30"'), `<rect x="420" y="${586 + i * 62}" width="${(v - 0.5) * 900}" height="32" rx="4" class="${i === 2 ? 'fill-pen' : 'fill-ink'}" opacity="${i === 2 ? 0.85 : 0.5}"/>`, T(420 + (v - 0.5) * 900 + 14, 612 + i * 62, 't-title', v.toFixed(3), 'font-size="32"')], 'data-a="grow" data-gap="160"')),
        note(110, 820, 'the data made the difference, not the algorithm', 36, 't-hand t-pen'),
        G([card(1050, 560, 440, 200, 182), T(1076, 606, 't-kicker', 'ONE RULE · BEYOND CLASS', 'font-size="17"'), T(1076, 652, 't-title', 'a higher goal can', 'font-size="34"'), T(1076, 692, 't-title', 'never raise the chance', 'font-size="34"'),
          P('M1090 742 L1180 742 L1180 728 L1290 728 L1290 714 L1420 714', 'ln ln-3 ln-pen', 'transform="scale(1 -1) translate(0 -1456)"')], 'data-a="rise" data-dy="30"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 19 test
  const test = { build(svg) {
    const t = D.test, X = (a) => 160 + (a - 0.5) * 2560;
    put(svg, [
      F(0, [
        kick('BACKUP · HOW WE BUILT IT · THE MODEL, TESTED ON THE FUTURE'),
        TI(160, 205, 't-serif', 'trained on the past, tested on the future', 'font-size="32"'),
        G([`<rect x="160" y="240" width="560" height="70" rx="8" class="fill-jade" opacity=".75"/>`, T(440, 286, 't-title t-bg', `train · 2023 + 2024 · ${D.test.n_train.toLocaleString('en-US')}`, 'font-size="32" text-anchor="middle"')], 'data-a="grow"'),
        G([`<rect x="740" y="240" width="320" height="70" rx="8" class="fill-pen" opacity=".85"/>`, T(900, 286, 't-title t-bg', 'test · 2025', 'font-size="34" text-anchor="middle"')], 'data-a="grow"'),
        G([`<rect x="1080" y="240" width="330" height="70" rx="8" class="fill-pen" opacity=".5"/>`, T(1245, 286, 't-title t-bg', 're-test · 2026', 'font-size="34" text-anchor="middle"')], 'data-a="grow"'),
        note(160, 370, 'trained on 2023–24 launches only · 2026 is a retrospective re-test', 34, 't-hand t-soft'),
      ]),
      F(1, [
        TI(160, 470, 't-it', 'One funded, one failed campaign of the same type: how often does it pick the funded one?', 'font-size="30"'),
        G([T(160, 650, 't-huge t-pen', '86', 'font-size="170"'), T(400, 650, 't-title', 'out of 100', 'font-size="52"')], 'data-a="pop"'),
        TI(162, 712, 't-serif', `on the 2025 test · and ${t.auc_within_category_2026h1 * 100 > 86.5 ? '87' : '86'} out of 100 on January–June 2026`, 'font-size="30"'),
        note(160, 800, 'hypothesis: the goal matters · product and track record matter more', 36, 't-hand t-pen'),
      ]),
    ]);
  } };


  // ------------------------------------------------------------- 18 how the model decides (XGBoost explained with Lea's tree)
  const xgb = { build(svg) {
    const g = [['Ambition', 5, 'the goal, the length'], ['Timing', 4, 'launch date, preparation'], ['Pitch', 12, 'title and description'], ['Founder', 5, 'earlier campaigns'], ['Presentation', 2, 'video, pre-launch page'], ['Product', 4, 'category, country, the text']];
    const box = (cx, cy, w, txt, sub, cls = 'ln ln-2', fill = 'fill-card', tcls = 't-title') => G([`<rect x="${cx - w / 2}" y="${cy - 36}" width="${w}" height="${sub ? 74 : 60}" rx="10" class="${fill}"/>`,
      `<rect x="${cx - w / 2}" y="${cy - 36}" width="${w}" height="${sub ? 74 : 60}" rx="10" fill="none" class="${cls}"/>`,
      T(cx, cy + (sub ? -4 : 2), tcls, txt, 'font-size="24" text-anchor="middle"'), sub ? T(cx, cy + 25, 't-mute', sub, 'font-size="18" text-anchor="middle"') : '']);
    const edge = (x1, y1, x2, y2, lab, red) => G([P(`M${x1} ${y1} L${x2} ${y2}`, red ? 'ln ln-4 ln-pen' : 'ln ln-2', red ? '' : 'opacity=".55"'),
      T((x1 + x2) / 2 + (x2 < x1 ? -16 : 16), (y1 + y2) / 2, red ? 't-hand t-pen' : 't-mute', lab, `font-size="${red ? 26 : 20}" text-anchor="${x2 < x1 ? 'end' : 'start'}"`)]);
    put(svg, [
      F(0, [
        kick('BACKUP · HOW WE BUILT IT · HOW THE MODEL DECIDES'),
        G([COUNT(108, 300, 32, 110, 't-huge t-pen'), T(245, 270, 't-serif', 'inputs a founder', 'font-size="30"'), T(245, 306, 't-serif', 'knows before launch', 'font-size="30"')], 'data-a="ink"'),
        ...g.map(([n, c, e], i) => G([T(112, 378 + i * 66, 't-title', n, 'font-size="31"'), T(340, 378 + i * 66, 't-title t-pen', String(c), 'font-size="31" text-anchor="end"'),
          T(362, 378 + i * 66, 't-it t-soft', e, 'font-size="26"')], 'data-a="rise" data-dy="16" data-gap="110"')),
      ]),
      F(1, [
        TI(1490, 196, 't-mute', 'one small tree, like the 400 inside XGBoost', 'font-size="20" text-anchor="end"'),
        G([box(1200, 262, 400, 'Strong track record?', 'most earlier campaigns funded', 'ln ln-3 ln-pen'),
           edge(1110, 300, 1040, 396, 'no', true), edge(1290, 300, 1400, 396, 'yes', false),
           box(1400, 432, 190, 'other paths', '', 'ln ln-1', 'fill-card', 't-it t-soft'),
           box(1020, 432, 290, 'Pre-launch page?', '', 'ln ln-3 ln-pen'),
           edge(960, 456, 900, 556, 'no', true), edge(1080, 456, 1220, 556, 'yes', false),
           box(1220, 592, 190, 'other paths', '', 'ln ln-1', 'fill-card', 't-it t-soft'),
           box(880, 592, 340, 'Goal above $10,000?', '', 'ln ln-3 ln-pen'),
           edge(960, 616, 1080, 718, 'yes', true), edge(800, 616, 785, 714, 'no', false),
           box(780, 750, 160, 'other paths', '', 'ln ln-1', 'fill-card', 't-it t-soft'),
           box(1130, 754, 380, 'Lea\u2019s path: 18% funded', 'past campaigns like hers (2023\u201324)', 'ln ln-4 ln-pen', 'fill-card', 't-title t-pen')], 'data-a="rise" data-dy="20"'),
        note(1425, 822, '× 400 trees, each fixing the last ones\u2019 mistakes → Lea: 40%', 30, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------- 20 hypothesis
  const hypothesis = { build(svg) {
    const b = D.sample_bands, cx = 130, cw = 76, base = 700, hmax = 330;
    const sh = D.shap, x0 = 860, W = 630;
    let acc = 0;
    const segs = sh.map(([l, v], i) => { const x = x0 + acc / 100 * W; acc += v; return G([`<rect x="${x}" y="420" width="${v / 100 * W - 3}" height="90" class="${i === 2 ? 'fill-pen' : i < 2 ? 'fill-ink' : 'fill-jade'}" opacity="${i === 2 ? 0.9 : i < 2 ? 0.55 - i * 0.12 : 0.75 - (i - 3) * 0.15}"/>`, v >= 9 ? T(x + v / 100 * W / 2, 478, 't-title t-bg', `${v}`, 'font-size="32" text-anchor="middle"') : ''], 'data-gap="120"'); });
    put(svg, [
      F(0, [
        kick('PART 3 · BACK TO OUR HYPOTHESIS'),
        TI(110, 220, 't-title', 'In raw numbers: true.', 'font-size="50"'),
        G(b.map(([lab, v], i) => G([`<rect x="${cx + i * cw}" y="${base - v / 100 * hmax}" width="${cw - 20}" height="${v / 100 * hmax}" class="fill-indigo" opacity="${0.3 + 0.08 * (6 - i)}"/>`,
          T(cx + i * cw + (cw - 20) / 2, base - v / 100 * hmax - 10, 't-sans-b', `${Math.round(v)}%`, 'font-size="20" text-anchor="middle"'),
          T(cx + i * cw + (cw - 20) / 2, base + 26, 't-mute', lab, 'font-size="15" text-anchor="middle"')])), 'data-a="stagger"'),
        P(`M${cx - 10} ${base} L${cx + 7 * cw} ${base}`, 'ln ln-2'),
        TI(cx, 770, 't-mute', 'funded share by goal · our data, 2023–25', 'font-size="19"'),
        tick(560, 220, 1.3),
      ]),
      F(1, [
        P('M780 160 L780 800', 'ln ln-1 ln-soft'),
        TI(860, 220, 't-title', 'But in the model:', 'font-size="50"'),
        TI(860, 290, 't-it t-soft', 'what drives the prediction (%)', 'font-size="30"'),
        G(segs, 'data-a="stagger"'),
        T(x0, 400, 't-sans-b', 'what you make', 'font-size="18" data-a="ink"'),
        T(x0 + 34 / 100 * W, 400, 't-sans-b', 'track record', 'font-size="18" data-a="ink"'),
        T(x0 + 57 / 100 * W, 548, 't-sans-b t-pen', 'goal + length', 'font-size="20" data-a="ink"'),
        G([P(`M${x0} 600 L${x0} 620 L${x0 + 0.57 * W - 4} 620 L${x0 + 0.57 * W - 4} 600`, 'ln ln-2'), T(x0 + 0.285 * W, 670, 't-title', '57% fixed', 'font-size="38" text-anchor="middle"'),
          P(`M${x0 + 0.57 * W + 4} 600 L${x0 + 0.57 * W + 4} 620 L${x0 + W} 620 L${x0 + W} 600`, 'ln ln-2 ln-pen'), T(x0 + 0.785 * W, 664, 't-title t-pen', '43% founders', 'font-size="34" text-anchor="middle"'), T(x0 + 0.785 * W, 700, 't-title t-pen', 'can change', 'font-size="34" text-anchor="middle"')], 'data-a="ink"'),
        note(860, 770, 'share of the explanation · the app works on the 43%', 30, 't-hand t-pen'),
      ]),
    ]);
  } };

  // --------------------------------------------------------------- 21 feasible
  const feasible = { build(svg) {
    const st = [
      ['notebooks 01–05', 'build + test the model', (x, y) => G([0, 1, 2].map((i) => `<rect x="${x - 40 + i * 8}" y="${y - 50 - i * 8}" width="80" height="100" rx="4" class="fill-card" style="stroke:var(--ink);stroke-width:2px"/>`))],
      ['4 small files', 'about 5 MB, no raw data', (x, y) => G([0, 1, 2, 3].map((i) => `<path d="M${x - 62 + i * 32} ${y - 34} h22 l8 8 v52 h-30 Z" class="fill-card" style="stroke:var(--ink);stroke-width:2px"/>`))],
      ['GitHub', 'the code, versions pinned', (x, y) => G([dot(x - 30, y - 34, 10, 'fill-ink'), dot(x - 30, y + 34, 10, 'fill-ink'), dot(x + 30, y - 6, 10, 'fill-ink'), P(`M${x - 30} ${y - 24} L${x - 30} ${y + 24} M${x - 30} ${y + 10} C ${x - 30} ${y - 4} ${x + 30} ${y + 6} ${x + 30} ${y + 4}`, 'ln ln-3')])],
      ['Streamlit Cloud', 'runs the app, free', (x, y) => P(`M${x - 60} ${y + 30} C ${x - 90} ${y + 30} ${x - 90} ${y - 14} ${x - 56} ${y - 12} C ${x - 50} ${y - 50} ${x + 10} ${y - 56} ${x + 20} ${y - 20} C ${x + 60} ${y - 34} ${x + 80} ${y + 30} ${x + 50} ${y + 30} Z`, 'ln ln-3', 'filter="url(#pen)"')],
      ['every click', 'scored live, model cached', (x, y) => G([`<rect x="${x - 34}" y="${y - 56}" width="68" height="112" rx="12" class="fill-card" style="stroke:var(--ink);stroke-width:2.5px"/>`, dot(x, y - 6, 16, 'fill-pen', 'opacity=".85"')])],
    ];
    const X = (i) => 200 + i * 285;
    put(svg, [
      F(0, [
        kick('PART 3 · TECHNICAL FEASIBILITY'),
        head('It already runs.', 64),
        ...st.map(([a, b, ic], i) => G([ic(X(i), 420), T(X(i), 540, 't-title', a, 'font-size="34" text-anchor="middle"'), T(X(i), 578, 't-mute', b, 'font-size="21" text-anchor="middle"')], 'data-a="rise" data-dy="30" data-gap="220"')),
        ...[0, 1, 2, 3].map((i) => arrow(`M${X(i) + 95} 420 L${X(i + 1) - 95} 420`, 'ln ln-3')),
        TY(1490, 220, 't-type t-mute', 'crowdfund-compass.streamlit.app', 'font-size="22" text-anchor="end" data-cps="60"'),
      ]),
      F(1, [
        P(penStroke(110, 650, 1490, 648, 211, 0.002), 'ln ln-1 ln-soft'),
        G([tick(120, 740, 0.9), T(180, 734, 't-serif', 'before every update: automatic tests check that', 'font-size="32"'), T(180, 774, 't-serif', 'every number in the app stays the same', 'font-size="32"')], 'data-a="ink"'),
        note(1490, 760, 'Python 3.13 · 0 CHF', 40, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
  } };


  // ------------------------------------------------------------------ 20 models: which model? (replaces "It already runs")
  const models = { build(svg) {
    // AUC within category, test 2025 (docs/results.md, section 2)
    const rows = [['category rule · baseline', 0.500, 'soft'], ['decision tree', 0.823, 'ink'], ['logistic regression', 0.857, 'ink'], ['random forest', 0.858, 'ink'], ['XGBoost · ours', 0.859, 'pen']];
    const x0 = 480, W = 440, X = (v) => x0 + (v - 0.5) / 0.4 * W, y0 = 352, dy = 70;
    const jobs = [['XGBoost', 'the chance in the app'], ['logistic regression', 'the cross-check: same result'], ['decision tree, 3 questions', 'the “why” path in the app'], ['text mining (TF-IDF)', 'the score of title and blurb']];
    put(svg, [
      F(0, [
        kick('BACKUP · HOW WE BUILT IT · WHICH MODEL?'),
        head('We let the models compete.', 52),
        TI(110, 282, 't-mute', 'a funded vs a failed campaign of the same kind: how often ranked right (AUC) · test 2025', 'font-size="21"'),
        P(`M${x0} ${y0 - 40} L${x0} ${y0 + 4 * dy + 30}`, 'ln ln-1 ln-soft', 'stroke-dasharray="4 6"'),
        T(x0, y0 + 4 * dy + 62, 't-mute', '0.5 = coin flip', 'font-size="19" text-anchor="middle"'),
        ...rows.map(([l, v, c], i) => G([
          T(110, y0 + i * dy + 9, c === 'pen' ? 't-title t-pen' : c === 'soft' ? 't-serif t-soft' : 't-serif', l, `font-size="${c === 'pen' ? 30 : 28}"`),
          v > 0.5 ? `<rect x="${x0}" y="${y0 + i * dy - 17}" width="${X(v) - x0}" height="34" rx="4" class="${c === 'pen' ? 'fill-pen' : 'fill-ink'}" opacity="${c === 'pen' ? 0.88 : 0.42 + i * 0.06}"/>` : dot(x0, y0 + i * dy, 9, 'fill-soft'),
          T(X(v) + 14, y0 + i * dy + 10, c === 'pen' ? 't-title t-pen' : 't-title', v.toFixed(v === 0.5 ? 2 : 3), `font-size="${c === 'pen' ? 32 : 28}"`)], 'data-a="grow" data-gap="150"')),
        ring(X(0.858) + 34, y0 + 3 * dy, 128, 231, 3, 'ln ln-pen', 'opacity=".55"', 104),
        note(110, 772, 'top three within 0.002: the algorithm hardly matters, our inputs did', 32),
      ]),
      F(1, [
        G([card(1060, 196, 430, 200, 233), T(1086, 238, 't-kicker', 'WHY XGBOOST ANYWAY', 'font-size="17"'), T(1086, 284, 't-title', 'it takes one rule:', 'font-size="32"'),
          T(1086, 324, 't-title t-pen', 'raising the goal alone', 'font-size="32"'), T(1086, 362, 't-title t-pen', 'never raises the estimate', 'font-size="32"'), T(1464, 382, 't-mute', 'beyond class', 'font-size="17" text-anchor="end"')], 'data-a="rise" data-dy="30"'),
        TI(1060, 460, 't-kicker', 'EVERY MODEL HAS A JOB', 'font-size="17"'),
        ...jobs.map(([a, b], i) => G([tick(1062, 508 + i * 72, 0.55), T(1100, 500 + i * 72, 't-title', a, 'font-size="27"'), T(1100, 530 + i * 72, 't-mute', b, 'font-size="21"')], 'data-a="rise" data-dy="16" data-gap="160"')),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 22 close: where it fails, limits, the line
  const close = { build(svg) {
    const q = window.QR, s = 7.2, qx = 1236, qy = 520;
    // AUC within category by main category, 2025 (docs/results.md)
    const auc = [['Comics', 0.901], ['Fashion', 0.887], ['Technology', 0.884], ['Design', 0.881], ['Games', 0.877], ['Art', 0.870], ['Publishing', 0.863], ['Crafts', 0.854], ['Photography', 0.850], ['Music', 0.810], ['Food', 0.804], ['Journalism', 0.788], ['Film & Video', 0.757], ['Dance', 0.756], ['Theater', 0.752]];
    const X = (a) => 420 + (a - 0.74) / 0.17 * 1000;
    const limits = [['patterns,', 'not causes'], ['the exact %', 'is rough → a range'], ['hidden failures', 'leave some bias']];
    put(svg, [
      F(0, [
        kick('WHERE IT WORKS, WHERE IT FAILS'),
        T(110, 226, 't-serif', 'ranking quality by category', 'font-size="26" data-a="ink"'),
        T(110, 258, 't-mute', '(AUC within category, 2025)', 'font-size="19" data-a="ink"'),
        P(`M${X(0.745)} 240 L${X(0.905)} 240`, 'ln ln-2'),
        G(auc.map(([n, a]) => dot(X(a), 240, 9, a < 0.8 ? 'fill-pen' : a > 0.875 ? 'fill-jade' : 'fill-ink', 'opacity=".85" data-gap="30"')), 'data-a="stagger"'),
        G([T(X(0.901), 206, 't-title t-jade', 'sharpest: comics 0.90', 'font-size="30" text-anchor="end"'), T(X(0.752), 290, 't-title t-pen', 'weakest: theatre 0.75, film 0.76', 'font-size="30"')], 'data-a="ink"'),
        note(1490, 300, '→ a range, not a promise', 32, 't-hand t-pen', 'text-anchor="end"'),
        ...limits.map(([a, b], i) => G([card(110 + i * 470, 340, 440, 120, 221 + i), T(140 + i * 470, 392, 't-title', a, 'font-size="38"'), T(140 + i * 470, 436, 't-it t-soft', b, 'font-size="30"')], 'data-a="rise" data-dy="30" data-gap="200"')),
      ]),
      F(1, [
        TI(108, 580, 't-it', "Lea doesn't need luck.", 'font-size="74"'),
        TI(108, 668, 't-title t-pen', 'She needs a compass.', 'font-size="74" font-weight="700"'),
        TI(112, 734, 't-serif t-soft', 'founders: what to fix  ·  coaches: who first', 'font-size="30"'),
        G([`<rect x="${qx - 14}" y="${qy - 14}" width="${q.n * s + 28}" height="${q.n * s + 28}" rx="8" fill="#fff"/>`, `<path d="${q.d}" transform="translate(${qx} ${qy}) scale(${s})" fill="#111"/>`,
          T(qx + q.n * s / 2, qy + q.n * s + 46, 't-type', 'crowdfund-compass.streamlit.app', 'font-size="15" text-anchor="middle"')], 'data-a="pop" data-from="1.3"'),
        seal(1120, 640, 60, -6),
        note(112, 806, 'Thank you!', 44, 't-hand t-pen'),
      ]),
    ]);
  } };


  // ----------------------------------------------------------------- backup divider: part 3 (how we built it) for the Q&A
  const backup3 = { build(svg) {
    const items = [['19', 'The data', '489,000 campaigns · 85% vs 47%'], ['20', 'How the model decides', '32 inputs · 400 small trees'], ['21', 'Tested on the future', '86 out of 100'], ['22', 'We let the models compete', 'every class model ≈ 0.86']];
    put(svg, [
      F(0, [
        kick('BACKUP · FOR THE Q&A'),
        head('Part 3 · How we built it', 64),
        ...items.map(([n, t, d], i) => G([T(160, 400 + i * 92, 't-title t-pen', n, 'font-size="40"'), T(250, 400 + i * 92, 't-title', t, 'font-size="40"'),
          T(820, 400 + i * 92, 't-it t-soft', d, 'font-size="30"')], 'data-a="rise" data-dy="16" data-gap="120"')),
        note(160, 800, 'Fedor · questions on the data, the model and the tests', 32),
      ]),
    ]);
  } };

  // ----------------------------------------------------------------- backups
  const b_best = { build(svg) {
    const rows = B.podium;
    put(svg, F(0, [
      kick('BACKUP · IS THE RANKING ROBUST?'),
      TI(110, 210, 't-it t-soft', `12 variants: goal $5k / $10k / $20k × 21 or 30 days × two pitch texts · ranked by the cautious low end`, 'font-size="26"'),
      G([T(110, 280, 't-kicker', 'PROJECT', 'font-size="17"'), T(560, 280, 't-kicker', 'RANK', 'font-size="17"'), T(770, 280, 't-kicker', 'MIDDLE (RANGE)', 'font-size="17"'), T(1010, 280, 't-kicker', '12 VARIANTS', 'font-size="17"'), T(1240, 280, 't-kicker', 'FIRST-TIMERS FUNDED*', 'font-size="17"')], 'data-a="ink"'),
      ...rows.map((p, i) => G([T(110, 340 + i * 66, 't-title', `${p.label} (${p.sub})`, 'font-size="32"'), T(560, 340 + i * 66, 't-serif', `#${p.rank} of ${B.n}`, 'font-size="30"'),
        T(770, 340 + i * 66, 't-serif', `${pct(p.mid)} (${pct(p.low)}–${pct(p.high)})`, 'font-size="30"'), T(1010, 340 + i * 66, 't-serif', p.rob[2] === p.rob[3] ? `#${p.rob[2]} always` : `#${p.rob[2]} to #${p.rob[3]}`, 'font-size="30"'),
        T(1240, 340 + i * 66, 't-serif', `${pct(p.emp)} (n=${p.emp_n})`, 'font-size="30"')], 'data-a="fade" data-gap="80"')),
      TI(110, 712, 't-serif', `Kickstarter's official all-time rates point the same way: Music ${D.official.cats.find((c) => c[0] === 'Music')[1]}%, Technology ${D.official.cats.find((c) => c[0] === 'Technology')[1]}%. Careful: the model ranks least sharply in Film (0.76) and Music (0.81).`, 'font-size="22"'),
      TI(110, 760, 't-mute', '* our data 2023–25, first campaign, goal $5,000–25,000; failures are under-covered, so read the order, not the level.', 'font-size="18"'),
      TI(110, 790, 't-mute', 'Model: the same plan everywhere, only the kind of project changes. Rank in 12 variants uses the cautious low end.', 'font-size="18"'),
    ]));
  } };
  const b_models = { build(svg) {
    const m = [['XGBoost, 6 Kaggle-style inputs', 0.753], ['logistic regression', 0.857], ['random forest (grid search)', 0.858], ['XGBoost, 32 inputs (ours)', 0.859]];
    put(svg, F(0, [
      kick('BACKUP · ALL MODELS, SAME SPLIT (AUC WITHIN CATEGORY, 2025)'),
      ...m.map(([l, v], i) => G([T(110, 270 + i * 80, 't-serif', l, 'font-size="32"'), `<rect x="620" y="${242 + i * 80}" width="${(v - 0.5) * 1500}" height="38" rx="4" class="${i === 3 ? 'fill-pen' : 'fill-ink'}" opacity="${i === 3 ? 0.85 : 0.45}"/>`, T(620 + (v - 0.5) * 1500 + 14, 272 + i * 80, 't-title', v.toFixed(3), 'font-size="34"')], 'data-a="grow" data-gap="120"')),
      card(110, 600, 1380, 190, 231),
      TI(140, 650, 't-kicker', 'THE LEAK WE FOUND OURSELVES', 'font-size="18"'),
      TI(140, 700, 't-serif', 'The video field is filled mostly for campaigns Kickstarter showed recently, which depends on success.', 'font-size="28"'),
      TI(140, 744, 't-serif', 'So video and pre-launch page are used only from 2023, where every campaign has them.', 'font-size="28"'),
    ]));
  } };
  const b_calib = { build(svg) {
    const c = D.calibration, X = (p) => 200 + p * 6, Y = (p) => 730 - p * 5.2;
    const line = (pts) => 'M' + pts.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join(' L');
    put(svg, F(0, [
      kick('BACKUP · CAN THE % BE TRUSTED? (2025 TEST, TEN BINS)'),
      P(`M${X(0)} ${Y(0)} L${X(100)} ${Y(100)}`, 'ln ln-1 ln-soft', 'stroke-dasharray="6 8"'),
      P(`M${X(0)} ${Y(0)} L${X(100)} ${Y(0)} M${X(0)} ${Y(0)} L${X(0)} ${Y(100)}`, 'ln ln-2'),
      G([0, 25, 50, 75, 100].map((p) => G([T(X(p), Y(0) + 32, 't-mute', `${p}%`, 'font-size="18" text-anchor="middle"'), T(X(0) - 14, Y(p) + 6, 't-mute', `${p}%`, 'font-size="18" text-anchor="end"')]))),
      P(line(c.before), 'ln ln-3 ln-soft'), P(line(c.after), 'ln ln-5 ln-pen'),
      ...c.after.map(([a, b]) => dot(X(a), Y(b), 6, 'fill-pen')),
      TI(X(50), Y(0) + 64, 't-mute', 'what the model says', 'font-size="20" text-anchor="middle"'),
      TI(900, 300, 't-title t-pen', 'after Platt scaling', 'font-size="40"'),
      TI(900, 350, 't-title t-soft', 'before', 'font-size="34"'),
      TI(900, 450, 't-serif', 'says 70% → about 70 in 100 funded (our data)', 'font-size="30"'),
      TI(900, 500, 't-serif', 'failures are missing → the app shows a range', 'font-size="30"'),
      TI(900, 540, 't-serif', "down to Kickstarter's official rate", 'font-size="30"'),
      note(900, 640, 'beyond class', 36),
    ]));
  } };


  // =================================================================== v3 pages (three parts: founder · coach · how we built it)
  const gameBox = (bx, by, bw, s = 1, id = 'lid2') => {
    const bh = bw * 0.68, dp = 46 * s;
    return G([`<defs><clipPath id="${id}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6"/></clipPath></defs>`,
      `<path d="M${bx + bw} ${by} L${bx + bw + dp} ${by - dp * 0.6} L${bx + bw + dp} ${by + bh - dp * 0.6} L${bx + bw} ${by + bh} Z" class="fill-ink" opacity=".14"/>`,
      `<path d="M${bx} ${by} L${bx + dp} ${by - dp * 0.6} L${bx + bw + dp} ${by - dp * 0.6} L${bx + bw} ${by} Z" class="fill-ink" opacity=".07"/>`,
      `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" class="lid-bg"/>`,
      G([`<path d="M${bx} ${by + bh} L${bx} ${by + bh * 0.66} L${bx + bw * 0.21} ${by + bh * 0.4} L${bx + bw * 0.34} ${by + bh * 0.54} L${bx + bw * 0.59} ${by + bh * 0.18} L${bx + bw * 0.75} ${by + bh * 0.42} L${bx + bw * 0.86} ${by + bh * 0.32} L${bx + bw} ${by + bh * 0.53} L${bx + bw} ${by + bh} Z" class="lid-mtn"/>`,
        `<path d="M${bx + bw * 0.07} ${by + bh * 0.95} C ${bx + bw * 0.28} ${by + bh * 0.8} ${bx + bw * 0.22} ${by + bh * 0.66} ${bx + bw * 0.41} ${by + bh * 0.6} S ${bx + bw * 0.54} ${by + bh * 0.42} ${bx + bw * 0.59} ${by + bh * 0.29}" class="lid-trail"/>`], `clip-path="url(#${id})"`),
      T(bx + 22 * s, by + 46 * s, 't-title', 'Alpine Trails', `font-size="${40 * s}" font-weight="700"`),
      P(roughRect(bx, by, bw, bh, 31, 1.4), 'ln ln-3', 'data-a="none" filter="url(#pen)"')]);
  };

  // ------------------------------------------------------------------ 2 two users
  const twousers = { build(svg) {
    const door = (x, title, q1, q2, where, icon) => G([card(x, 200, 650, 420, x), icon, T(x + 40, 420, 't-title', title, 'font-size="56"'),
      T(x + 40, 482, 't-it', q1, 'font-size="34"'), T(x + 40, 526, 't-it', q2, 'font-size="34"'), T(x + 40, 592, 't-hand t-pen', where, 'font-size="34"')], 'data-a="rise" data-dy="40" data-gap="300"');
    const crowd = []; for (let i = 0; i < 12; i++) crowd.push(meeple(900 + (i % 6) * 40, 270 + Math.floor(i / 6) * 52, 0.8, i < 4 ? 'fill-pen' : 'fill-ink', 'opacity=".8"'));
    put(svg, [
      F(0, [
        kick('ONE APP, TWO USERS'),
        door(110, 'For founders', 'Is my plan good enough,', 'and what should I change?', '→ the Check-up', G([meeple(170, 300, 1.6, 'fill-pen'), gameBox(240, 270, 150, 0.45, 'lidd')])),
        door(840, 'For coaches', 'Which of my teams', 'needs help first?', '→ the Coach view', G(crowd)),
        note(800, 672, 'both: weeks before launch', 40, 't-hand t-pen', 'text-anchor="middle"'),
      ]),
      F(1, [
        sign(110, 706, 340, '1 · the founder', 'Alexandre', 'data-a="ink"'),
        sign(600, 706, 340, '2 · the coach', 'Nico', 'data-a="ink"'),
        sign(1090, 706, 340, '3 · limits, close, Q&A', 'Fedor', 'data-a="ink"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 4 Lea's first plan
  const leaplan = { build(svg) {
    const rows = [['Goal', '$15,000', '$9,000 to print + a buffer', 0], ['Length', '30 days', 'like 4 in 10 campaigns', 0], ['Launch', '15 January 2027', 'after the holidays', 0],
      ['Preparation', '30 days', 'one month', 0], ['Video', 'yes', 'her uncle said so', 0], ['Pre-launch page', 'no', 'never heard of it', 1]];
    put(svg, F(0, [
      kick("LEA'S FIRST PLAN · AND WHY"),
      G([card(110, 190, 1000, 610, 41), P('M150 250 L1070 250', 'ln ln-1 ln-soft', 'data-a="none"'),
        T(150, 236, 't-kicker', 'WHAT SHE CHOSE', 'font-size="17"'), T(470, 236, 't-kicker', '', 'font-size="17"'), T(740, 236, 't-kicker', 'WHY', 'font-size="17"')], 'data-a="ink"'),
      G(rows.map(([l, v, w, bad], i) => G([T(150, 316 + i * 84, 't-serif t-soft', l, 'font-size="30"'), T(420, 316 + i * 84, bad ? 't-title t-pen' : 't-title', v, 'font-size="38" font-weight="700"'),
        T(740, 316 + i * 84, bad ? 't-hand t-pen' : 't-hand', w, 'font-size="34"')], 'data-gap="260"')), 'data-a="stagger"'),
      G([gameBox(1190, 300, 260, 0.75, 'lidp'), meeple(1260, 560, 1.4, 'fill-pen'), meeple(1310, 566, 1.2, 'fill-jade'), meeple(1355, 566, 1.2, 'fill-ochre')], 'data-a="ink"'),
      note(1320, 680, 'Tabletop Games · Switzerland', 28, 't-hand t-soft', 'text-anchor="middle"'),
      note(1320, 720, 'first campaign', 28, 't-hand t-soft', 'text-anchor="middle"'),
    ]));
  } };

  // ------------------------------------------------------------------ 8 check-up form
  const checkup = { build(svg) {
    const fx = 1190, fy = 120, fw = 270;
    const blocks = [['1 · what she makes', 'category, title, two-line blurb', 278], ['2 · money and timing', 'goal, minimum budget, length, launch date, country', 514],
      ['3 · preparation', 'days of preparation, video, pre-launch page', 675], ['4 · track record', 'is it her first campaign?', 771]];
    put(svg, F(0, [
      kick('PART 1 · THE CHECK-UP'),
      head('Lea opens the app', 60),
      screen(fx, fy, fw, 34 + fw * 1680 / 700, 'img/app/form.jpg', 81, 'data-a="rise" data-dy="40"', ''),
      ...blocks.map(([a, b, y], i) => G([T(112, 330 + i * 118, 't-title', a, 'font-size="40"'), T(114, 368 + i * 118, 't-mute', b, 'font-size="23"'),
        P(`M${760} ${322 + i * 118} C 900 ${322 + i * 118} 1050 ${y} ${fx - 12} ${y}`, 'ln ln-2 ln-pen', 'marker-end="url(#arrow-red)" opacity=".8"')], 'data-a="ink" data-gap="260"')),
      note(112, 770, 'two minutes · weeks before launch', 36, 't-hand t-pen'),
      G([`<rect x="112" y="790" width="560" height="44" rx="22" class="fill-pen" opacity=".9"/>`, T(392, 820, 't-sans-b', 'on your phone: Check my campaign → Lea\'s plan', 'font-size="20" text-anchor="middle" style="fill:#fbf8f1"')], 'data-a="pop" data-from="1.2"'),
    ]));
  } };

  // ------------------------------------------------------------------ 9 verdict
  const verdictPage = { build(svg) {
    const w = 660, h = 34 + w * 624 / 1089;
    const vd = [['Launch', 'fill-jade', 'no change stands out'], ['Adjust', 'fill-ochre', 'one tested change: +5 points or more'], ['Rethink', 'fill-pen', 'even the cautious end is very low']];
    put(svg, [
      F(0, [
        kick("PART 1 · LEA'S VERDICT"),
        screen(110, 190, w, h, 'img/app/verdict.jpg', 91),
        G([ring(110 + 412, 190 + 254, 108, 92, 4, 'ln ln-pen', '', 60)], 'data-a="draw" data-ms="700"'),
        note(110, 680, 'about 40% · somewhere between 23 and 60', 40, 't-hand t-pen'),
        TI(112, 730, 't-mute', 'two estimates: one from our data, one adjusted to Kickstarter\'s official rates', 'font-size="22"'),
      ]),
      F(1, [
        TI(860, 200, 't-kicker', 'THREE POSSIBLE VERDICTS', 'font-size="18"'),
        ...vd.map(([l, c, d], i) => G([`<rect x="860" y="${240 + i * 160}" width="200" height="64" rx="32" class="${c}" opacity=".9"/>`, T(960, 284 + i * 160, 't-title t-bg', l, 'font-size="36" text-anchor="middle" font-weight="700"'),
          T(1090, 282 + i * 160, 't-serif', d, 'font-size="30"')], 'data-a="rise" data-dy="30" data-gap="250"')),
        note(1490, 760, 'Lea: Adjust, change one thing first', 36, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 11 best move
  const bestmove = { build(svg) {
    const w1 = 620, h1 = 34 + w1 * 636 / 1048, w2 = 640, h2 = 34 + w2 * 862 / 1089;
    put(svg, [
      F(0, [
        kick('PART 1 · HER BEST MOVE'),
        head('A pre-launch page', 56),
        screen(110, 250, w1, h1, 'img/app/bestmove.jpg', 111),
        note(120, 712, 'a page where fans sign up before day one', 36, 't-hand'),
        G([T(120, 780, 't-serif', '3 in 4 board-game campaigns had one.', 'font-size="32"'), T(640, 780, 't-title t-pen', 'Lea: no.', 'font-size="34" font-weight="700"')], 'data-a="ink"'),
      ]),
      F(1, [
        screen(850, 150, w2, h2, 'img/app/whatif_on.jpg', 112),
        G([ring(1272, 456, 122, 113, 4, 'ln ln-pen', '', 26)], 'data-a="draw" data-ms="600"'),
        G([ring(1318, 578, 84, 114, 4, 'ln ln-pen', '', 40)], 'data-a="draw" data-ms="600"'),
        G([T(900, 790, 't-huge', '40', 'font-size="84"'), arrowPen('M1000 762 L1100 762'), T(1120, 790, 't-huge t-pen', '63', 'font-size="84"'), note(1230, 782, 'she tries it', 38), G([`<rect x="1180" y="92" width="310" height="40" rx="20" class="fill-pen" opacity=".9"/>`, T(1335, 119, 't-sans-b', 'on your phone: Try it yourself', 'font-size="18" text-anchor="middle" style="fill:#fbf8f1"')])], 'data-a="ink"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 12 trail: her four choices
  const trail2 = { build(svg) {
    const g = D.alpine.grid, keys = ['15000|30|30|1|0', ...D.alpine.stack.map(([, k]) => k)];
    const v = keys.map((k) => Math.round(g[k][1]));
    const pts = [[190, 730], [500, 620], [800, 505], [1070, 390], [1300, 270]];
    const labels = [["Lea's first plan", 'as she planned it'], ['1 · pre-launch page', 'build fans first'], ['2 · goal $9,000', 'her real printing cost'], ['3 · 21 days', 'instead of 30'], ['4 · prepare 90 days', 'time to fill the page']];
    const signAt = [[110, 590], [230, 494], [530, 380], [800, 264], [1010, 166]];
    const seg = (i) => { const [p, q] = [pts[i], pts[i + 1]]; return `M${p[0]} ${p[1]} C ${p[0] + 110} ${p[1] + 6} ${q[0] - 130} ${q[1] + 60} ${q[0]} ${q[1]}`; };
    const way = (i) => G([dot(pts[i][0], pts[i][1], 11, i ? 'fill-pen' : 'fill-ink'), sign(signAt[i][0], signAt[i][1], 250, labels[i][0], labels[i][1]),
      T(pts[i][0] + 22, pts[i][1] + (i === 4 ? 96 : 62), `t-huge${i ? ' t-pen' : ''}`, `${v[i]}%`, `font-size="${i === 4 ? 96 : 60}"`)], 'data-a="ink"');
    const mtn = 'M60 840 L60 790 C 260 770 400 700 560 640 C 700 590 800 520 940 450 C 1060 390 1180 320 1270 250 C 1300 228 1330 222 1360 246 C 1420 300 1490 380 1560 430 L1560 840 Z';
    put(svg, [
      F(0, [
        kick('PART 1 · LEA DECIDES, STEP BY STEP · MODEL ESTIMATE FOR EACH SCENARIO'),
        G(`<path d="${mtn}" class="fill-indigo"/>`, 'data-a="ink" data-op=".1" data-blur="20"'),
        G(`<path d="M1240 274 L1270 250 C 1300 228 1330 222 1360 246 L1392 274 L1360 266 L1330 282 L1300 262 L1268 280 Z" class="lid-snow"/>`, 'data-a="ink"'),
        way(0), P(seg(0), 'ln ln-5 trail-path'), way(1),
      ]),
      F(1, [P(seg(1), 'ln ln-5 trail-path'), way(2), note(560, 772, 'her friend was half right', 38), TI(562, 810, 't-it t-soft', 'and the app never suggests a goal below her minimum budget', 'font-size="24"')]),
      F(2, [
        P(seg(2), 'ln ln-5 trail-path'), way(3), P(seg(3), 'ln ln-5 trail-path'), way(4),
        G([P('M1330 268 L1330 180', 'ln ln-3'), `<path d="M1330 180 L1392 196 L1330 212 Z" class="fill-pen"/>`], 'data-a="pop"'),
        note(1490, 730, 'same game · 40 → 74 in the model', 40, 't-hand t-pen', 'text-anchor="end"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 13 is a board game a good idea?
  const podium2 = { build(svg) {
    const Y = (p) => 820 - p * 6, by = Object.fromEntries(B.podium.map((p) => [p.sub, p]));
    const folk = by['Country & Folk'], film = by.Shorts, app = by.Apps, web = by.Web, hw = by.Hardware, bg = by['Tabletop Games'];
    const sx = 800, sy = Y(89);
    const mtn = `M110 840 L110 770 C 200 735 260 ${Y(22) + 6} 330 ${Y(22)} C 440 ${Y(22) - 30} 600 470 740 ${Y(85)} C 770 ${sy + 8} 790 ${sy} ${sx} ${sy} C 816 ${sy} 836 ${sy + 8} 860 ${Y(85.5)} C 1000 470 1150 ${Y(20) - 40} 1270 ${Y(20)} C 1380 ${Y(20) + 30} 1480 770 1560 780 L1560 840 Z`;
    const axis = [20, 40, 60, 80, 100].map((p) => G([P(`M98 ${Y(p)} L116 ${Y(p)}`, 'ln ln-2'), T(90, Y(p) + 7, 't-mute', `${p}%`, 'font-size="19" text-anchor="end"')])).join('');
    const lab = (p, x, y, side) => G([T(x, y, 't-kicker', `#${p.rank} OF ${B.n}`, `font-size="18" text-anchor="${side}"`), T(x, y + 50, 't-title', p.label, `font-size="48" text-anchor="${side}"`),
      T(x, y + 112, 't-huge t-jade', pct(p.mid), `font-size="64" text-anchor="${side}"`)], 'data-a="rise" data-dy="30" data-gap="350"');
    const side = (p, kickTxt, x, y, dx, dy, cls, showPct = true) => G([dot(dx, dy, 9, cls), P(`M${dx + 14} ${dy + 6} L${x - 16} ${y - 12}`, 'ln ln-1'), T(x, y - 20, 't-kicker', kickTxt, 'font-size="17"'), T(x, y + 20, 't-title', showPct ? `${p.label} · ${pct(p.mid)}` : p.label, 'font-size="40"')], 'data-a="rise" data-dy="30" data-gap="300"');
    const low = (p, x, y, s) => G([dot(x, y, 10, 'fill-pen'), T(x + (s === 'end' ? -24 : 24), y - 40, 't-kicker', `#${p.rank} OF ${B.n}`, `font-size="18" text-anchor="${s}"`),
      T(x + (s === 'end' ? -24 : 24), y + 2, 't-title', `${p.label} · ${pct(p.mid)}`, `font-size="40" text-anchor="${s}"`)], 'data-a="rise" data-dy="30" data-gap="400"');
    put(svg, [
      F(0, [
        kick("LEA'S LAST DOUBT · ONE STANDARD PLAN FOR 75 KINDS OF PROJECTS · ALTITUDE = CHANCE"),
        TI(110, 186, 't-mute', `the standard plan: ${B.plan}`, 'font-size="17"'),
        G(`<path d="${mtn}" class="fill-indigo"/>`, 'data-a="ink" data-op=".11" data-blur="20"'),
        G(`<path d="M${sx - 52} ${sy + 40} C ${sx - 30} ${sy + 12} ${sx - 12} ${sy} ${sx} ${sy} C ${sx + 14} ${sy} ${sx + 32} ${sy + 12} ${sx + 54} ${sy + 40} L${sx + 30} ${sy + 32} L${sx + 10} ${sy + 46} L${sx - 12} ${sy + 30} L${sx - 32} ${sy + 44} Z" class="lid-snow"/>`, 'data-a="ink"'),
        G(axis, 'data-a="fade"'),
        G([dot(sx - 16, Y(folk.mid), 10, 'fill-pen'), ripples(sx - 16, Y(folk.mid), 30), dot(sx + 30, Y(film.mid) + 4, 9, 'fill-pen')], 'data-a="pop"'),
        P(`M${sx - 40} ${Y(folk.mid)} L${sx - 150} ${Y(folk.mid)}`, 'ln ln-2', 'data-a="draw"'), lab(folk, sx - 170, Y(folk.mid) - 28, 'end'),
        P(`M${sx + 50} ${Y(film.mid) + 4} L${sx + 150} ${Y(film.mid) + 4}`, 'ln ln-2', 'data-a="draw"'), lab(film, sx + 170, Y(film.mid) - 24, 'start'),
        note(sx - 170, Y(folk.mid) + 150, 'projects with fans', 36, 't-hand t-pen', 'text-anchor="end"'),
      ]),
      F(1, [
        side(hw, `#${hw.rank} OF ${B.n} · HIGHEST PRODUCT TYPE`, 1010, 470, 874, Y(hw.mid), 'fill-jade'),
        side(bg, `#${bg.rank} OF ${B.n} · LEA'S CHOICE ✓`, 1010, 560, 884, Y(bg.mid) + 6, 'fill-ochre', false),
        G([meeple(1440, 572, 1.1, 'fill-ochre')], 'data-a="pop"'),
      ]),
      F(2, [
        low(app, 330, Y(app.mid), 'start'), low(web, 1270, Y(web.mid), 'end'),
        note(800, 800, 'under the same plan: hardware far above apps and websites', 36, 't-hand t-pen', 'text-anchor="middle"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 15 coach view: input
  const coachupload = { build(svg) {
    const w = 980, h = 34 + w * 439 / 1400;
    put(svg, F(0, [
      kick('PART 2 · THE COACH VIEW · STEP 1: THE TEAMS'),
      head('Upload the teams, set the slots', 54),
      screen(110, 270, w, h, 'img/app/coach_upload.jpg', 151),
      G([T(1130, 330, 't-title', '1 · one row per team', 'font-size="36"'), T(1132, 368, 't-mute', 'a CSV, template in the app', 'font-size="22"'), arrowPen('M1120 342 C 1000 360 820 420 680 440')], 'data-a="ink" data-gap="300"'),
      G([T(1130, 470, 't-title', '2 · how many can', 'font-size="36"'), T(1130, 510, 't-title', '     she coach?', 'font-size="36"'), arrowPen('M1120 482 C 1060 500 1000 528 940 534')], 'data-a="ink" data-gap="300"'),
      TI(112, 700, 't-serif', 'Each row holds the same information Lea typed into her check-up:', 'font-size="30"'),
      TI(112, 744, 't-it t-soft', 'what the team makes, money and timing, preparation, track record.', 'font-size="30"'),
      note(112, 806, 'an example cohort of 6 teams is built in', 30, 't-hand t-soft'),
      G([`<rect x="1130" y="600" width="360" height="44" rx="22" class="fill-pen" opacity=".9"/>`, T(1310, 630, 't-sans-b', 'on your phone: Coach view', 'font-size="20" text-anchor="middle" style="fill:#fbf8f1"')], 'data-a="pop" data-from="1.2"'),
    ]));
  } };

  // ------------------------------------------------------------------ 16 coach view: map
  const coachmap = { build(svg) {
    const w = 900, h = 34 + w * 686 / 1400;
    const how = [['each dot = one team', 't-title'], ['→ right: a better chance', 't-title'], ['↑ up: its best tested change adds more', 't-title'], ['◎ ringed: gets a slot', 't-title t-pen']];
    put(svg, [
      F(0, [
        kick('PART 2 · THE COACH VIEW · STEP 2: THE MAP'),
        screen(110, 180, w, h, 'img/app/coach_map2.jpg', 161),
        G(how.map(([t, c], i) => T(1060, 270 + i * 80, c, t, 'font-size="36"')), 'data-a="stagger"'),
      ]),
      F(1, [
        G([ring(190, 180 + 34 + 390, 70, 162, 4, 'ln ln-pen', '', 44)], 'data-a="draw" data-ms="600"'),
        note(110, 760, 'bottom left needs her most: low chance, no quick fix', 40, 't-hand t-pen'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 17 coach view: list
  const coachlist = { build(svg) {
    const w = 760, h = 34 + w * 1008 / 1400, k = w / 700, top = 190 + 34;
    put(svg, [
      F(0, [
        kick('PART 2 · THE COACH VIEW · STEP 3: THE LIST'),
        screen(110, 190, w, h, 'img/app/coach_list.jpg', 171),
        G([`<rect x="114" y="228" width="${w - 8}" height="176" rx="6" class="fill-jade" opacity=".10"/>`, `<rect x="114" y="228" width="${w - 8}" height="176" rx="6" fill="none" class="ln ln-jade" style="stroke-width:3px"/>`], 'data-a="fade"'),
        G([T(940, 290, 't-title', 'riskiest first', 'font-size="40"'), T(940, 350, 't-title', 'verdict · chance · best move', 'font-size="36"'), T(940, 410, 't-title', 'the green line = her capacity', 'font-size="36"')], 'data-a="stagger"'),
        note(940, 475, 'her 2 slots: #1 and #2, as on the map', 34, 't-hand t-jade'),
      ]),
      F(1, [
        G([ring(110 + 330 * k, top + 26 * k, 370, 172, 4, 'ln ln-pen', '', 26)], 'data-a="draw" data-ms="600"'),
        G([`<rect x="118" y="${top + 278 * k}" width="${w - 16}" height="${36 * k}" rx="8" fill="none" style="stroke:#b7791f;stroke-width:3.5px;stroke-dasharray:10 7"/>`], 'data-a="draw" data-ms="600"'),
        note(940, 560, '#1 BudgetBuddy · 1%: a slot, for a "rethink" talk', 32),
        note(940, 625, "#4 Lea's game · 40%: no slot", 32, 't-hand', 'style="fill:#b7791f"'),
        TI(942, 665, 't-it t-soft', 'same best move she got: a pre-launch page', 'font-size="27"'),
      ]),
    ]);
  } };

  // ------------------------------------------------------------------ 20 the 32 inputs
  const features = { build(svg) {
    const g = [['Ambition', 5, 'goal, goal vs similar campaigns, goal per day, length, round number'], ['Timing', 4, 'launch month, weekday, holidays, days of preparation'],
      ['Pitch', 12, 'length and words of title and blurb, readability, tone, «you», «we», «new»'], ['Founder', 5, 'earlier campaigns, funded ones, success rate, first time, time since last'],
      ['Presentation', 2, 'video, pre-launch page'], ['Product', 4, 'category, main category, country, a text score of title + blurb*']];
    put(svg, [
      F(0, [
        kick('PART 3 · HOW WE BUILT IT · THE INPUTS'),
        G([COUNT(1300, 200, 32, 96, 't-huge t-pen'), T(1420, 196, 't-serif', 'inputs', 'font-size="30"')], 'data-a="ink"'),
        ...g.map(([n, c, e], i) => { const x = 110 + (i % 3) * 470, y = 230 + Math.floor(i / 3) * 210;
          return G([card(x, y, 440, 180, 200 + i), T(x + 26, y + 56, 't-title', n, 'font-size="40"'), T(x + 414, y + 56, 't-huge t-pen', String(c), 'font-size="46" text-anchor="end"'),
            ...wrap(e, 34).map((l, j) => T(x + 26, y + 100 + j * 30, 't-mute', l, 'font-size="21"'))], 'data-a="rise" data-dy="30" data-gap="140"'); }),
        TI(110, 688, 't-mute', '* TF-IDF + logistic regression on title and blurb: it captures what is being made (beyond class)', 'font-size="18"'),
      ]),
      F(1, [
        P(penStroke(110, 712, 1490, 710, 205, 0.002), 'ln ln-1 ln-soft'),
        ...[['only what is known before launch', 110], ['history = campaigns that had ended', 590], ['split by date: train past, test future', 1060]].map(([t, x]) => G([tick(x + 10, 790, 0.8), T(x + 60, 784, 't-serif', t, 'font-size="27"')], 'data-a="ink" data-gap="200"')),
      ]),
    ]);
  } };
  function wrap(s, n) { const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; } if (line.trim()) out.push(line.trim()); return out; }

  // ------------------------------------------------------------------ 21 the model + the app's numbers
  const model2 = { build(svg) {
    const tree = (x, y, s, seed) => {
      const n = [[0, 0], [-60, 70], [60, 70], [-90, 140], [-30, 140], [30, 140], [90, 140]].map(([a, b]) => [x + a * s, y + b * s]);
      const e = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b]) => `M${n[a][0]} ${n[a][1]} L${n[b][0]} ${n[b][1]}`).join(' ');
      return G([P(e, 'ln ln-2', 'filter="url(#pen)"'), ...n.map(([a, b], i) => dot(a, b, (i < 3 ? 9 : 7) * s, i < 3 ? 'fill-ink' : (i + seed) % 2 ? 'fill-jade' : 'fill-pen'))], 'data-a="ink"');
    };
    const bars = [['logistic regression', 0.857], ['random forest', 0.858], ['XGBoost', 0.859]];
    const t = D.alpine.grid['15000|30|30|1|0'];
    const flow = [['the model', 'a score', ''], ['Platt scaling', 'chance in our data', `high end · ${Math.round(t[2])}%`], ['official rates', 'shifted to Kickstarter', `cautious end · ${Math.round(t[0])}%`],
      ['the middle', 'what the app shows', `Lea · ${Math.round(t[1])}%`], ['best move', 're-score, one change', 'at a time']];
    put(svg, [
      F(0, [
        kick('PART 3 · HOW WE BUILT IT · THE MODEL (FROM CLASS)'),
        tree(190, 200, 0.75, 0), T(300, 260, 't-title', '+', 'font-size="50" data-a="ink"'), tree(410, 200, 0.75, 1), T(520, 260, 't-title', '+', 'font-size="50" data-a="ink"'), tree(630, 200, 0.75, 2),
        TI(730, 266, 't-title', '… × 400 =', 'font-size="48"'), TI(950, 266, 't-title t-pen', 'XGBoost', 'font-size="56" font-weight="700"'),
        ...bars.map(([l, v], i) => G([T(110, 400 + i * 50, 't-serif', l, 'font-size="27"'), `<rect x="380" y="${378 + i * 50}" width="${(v - 0.5) * 900}" height="28" rx="4" class="${i === 2 ? 'fill-pen' : 'fill-ink'}" opacity="${i === 2 ? 0.85 : 0.5}"/>`, T(380 + (v - 0.5) * 900 + 12, 401 + i * 50, 't-title', v.toFixed(3), 'font-size="28"')], 'data-a="grow" data-gap="140"')),
        note(110, 560, 'the data made the difference, not the algorithm', 32, 't-hand t-pen'),
        G([card(1080, 370, 410, 160, 211), T(1104, 410, 't-kicker', 'ONE RULE · BEYOND CLASS', 'font-size="16"'), T(1104, 452, 't-title', 'a higher goal can', 'font-size="32"'), T(1104, 490, 't-title', 'never raise the chance', 'font-size="32"')], 'data-a="rise" data-dy="30"'),
      ]),
      F(1, [
        P(penStroke(110, 600, 1490, 598, 212, 0.002), 'ln ln-1 ln-soft'),
        TI(110, 640, 't-kicker', "FROM THE SCORE TO THE APP'S NUMBERS (LEA'S PLAN)", 'font-size="18"'),
        ...flow.map(([a, b, c], i) => G([card(110 + i * 280, 662, 250, 140, 220 + i), T(130 + i * 280, 702, 't-title', a, 'font-size="30"'), T(130 + i * 280, 738, 't-mute', b, 'font-size="20"'),
          T(130 + i * 280, 776, i === 3 ? 't-title t-pen' : 't-title t-soft', c, 'font-size="24"')], 'data-a="rise" data-dy="20" data-gap="200"')),
        ...[0, 1, 2, 3].map((i) => arrow(`M${110 + i * 280 + 252} 732 L${110 + (i + 1) * 280 - 4} 732`, 'ln ln-2')),
      ]),
    ]);
  } };

  window.PAGES = { backup3, title, twousers, lea, leaplan, allornothing, odds, advice, checkup, verdict: verdictPage, why, bestmove, trail: trail2, podium: podium2,
    coach, coachupload, coachmap, coachlist, coachresult, data, xgb, features, model: model2, test, hypothesis, feasible, models, close, b_best, b_models, b_calib };
})();
