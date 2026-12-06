'use strict';
// The slides of «Crowdfund Compass». Each slide: html() returns its markup, init() wires custom steps.
// data-f="k": appears at step k (see notes.js for what is said at each step). data-a: how it enters.
// All numbers: window.DATA (tools/compute.py, from the app's model files) or docs/results.md.
(() => {
  const D = window.DATA, Q = window.QR, A = () => Deck.A;
  const fmt = (v, d = 0) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const box = (x, y, w, inner, a = '') => `<div style="position:absolute;left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}" ${a}>${inner}</div>`;
  const f = (k, a = '', extra = '') => `data-f="${k}"${a ? ` data-a="${a}"` : ''} ${extra}`;

  // ---------------------------------------------------------------- icons (our own line drawings, 24 x 24)
  const P = {
    founder: "<path d='M3 20 L9.5 9 L13 14.5 L15.5 11.5 L21 20 Z'/><path d='M15.5 11.5 V3.5 L20 5.3 L15.5 7.1'/>",
    coach: "<circle cx='8' cy='8' r='3'/><circle cx='16.5' cy='9' r='2.4'/><path d='M2.5 20c0-3.4 2.5-5.6 5.5-5.6s5.5 2.2 5.5 5.6'/><path d='M14.2 20c0-2.7 1.5-4.5 3.9-4.5 2.2 0 3.6 1.7 3.6 4.5'/>",
    data: "<ellipse cx='12' cy='5.5' rx='7.5' ry='2.8'/><path d='M4.5 5.5v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-6'/><path d='M4.5 11.5v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-6'/>",
    hidden: "<path d='M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z'/><circle cx='12' cy='12' r='2.8'/><path d='M4 4l16 16'/>",
    pattern: "<circle cx='5.5' cy='17' r='1.3'/><circle cx='9' cy='13.5' r='1.3'/><circle cx='12.5' cy='14.5' r='1.3'/><circle cx='15.5' cy='9.5' r='1.3'/><circle cx='19' cy='7' r='1.3'/><path d='M3.5 19.5 L20.5 4.5' stroke-dasharray='2 2.2'/>",
    range: "<path d='M4 12h16M4 8.5v7M20 8.5v7'/><circle cx='12' cy='12' r='2.2'/>",
    code: "<path d='M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15'/>",
    cloud: "<path d='M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.2 4.7 4.7 0 0 0 7 18.5z'/>",
    model: "<circle cx='5' cy='12' r='2'/><circle cx='12' cy='5' r='2'/><circle cx='12' cy='19' r='2'/><circle cx='19' cy='12' r='2'/><path d='M6.5 10.6l4-4M6.5 13.4l4 4M13.5 6.4l4 4M13.5 17.6l4-4M7 12h10'/>",
    click: "<path d='M9 3.5v3M3.5 9h3M5 5l2 2M12.5 12.5l7 2.6-3 1.4-1.4 3z'/><path d='M12.5 12.5l2.6 7'/>",
    target: "<circle cx='12' cy='12' r='8.5'/><circle cx='12' cy='12' r='4.5'/><circle cx='12' cy='12' r='1' fill='currentColor'/>",
    flag: "<path d='M5 21V4M5 4h11l-2 4 2 4H5'/>",
    check: "<path d='M4.5 12.5l4.5 4.5 10.5-11'/>",
  };
  const I = (n, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24">${P[n]}</svg>`;
  const badge = (n) => `<span class="ic-badge">${I(n)}</span>`;

  // ---------------------------------------------------------------- the compass (same drawing as the app's)
  const CX = 110, CY = 112, R = 88;
  const pt = (p, r) => { const a = (180 - p * 1.8) * Math.PI / 180; return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; };
  const arc = (p0, p1, r = R) => { const [x0, y0] = pt(p0, r), [x1, y1] = pt(p1, r); return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const needle = (cls, fill) => `<g class="needle ${cls}" style="transform-origin:${CX}px ${CY}px;transform:rotate(-90deg)"><polygon points="${CX},${CY - R + 20} ${CX + 7},${CY} ${CX},${CY + 12} ${CX - 7},${CY}" fill="${fill}"/><polygon points="${CX},${CY - R + 20} ${CX},${CY + 12} ${CX - 7},${CY}" fill="rgba(0,0,0,.2)"/></g>`;
  const compass = (w, o = {}) => {
    const ticks = Array.from({ length: 21 }, (_, i) => { const p = i * 5, a = pt(p, R - 15), b = pt(p, R - (p % 50 ? (p % 10 ? 10 : 8) : 5)); return `<line class="tick" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke-width="${p % 50 ? (p % 10 ? .5 : 1) : 1.6}"/>`; }).join('');
    const labs = [0, 50, 100].map((p) => { const [x, y] = pt(p, R + 14); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" font-size="9" text-anchor="middle">${p}%</text>`; }).join('');
    return `<svg class="compass" viewBox="-16 0 252 132" width="${w}">
      <path class="dial" d="${arc(0, 100)}" fill="none" stroke-width="16" stroke-linecap="round"/>
      <path class="range" d="${arc(o.lo ?? 0, o.hi ?? 0.5)}" fill="none" stroke="var(--teal)" stroke-opacity=".3" stroke-width="16" stroke-linecap="round"/>
      ${ticks}${labs}${o.ghost ? needle('ghost', 'var(--mute)') : ''}${needle('main', o.colour || 'var(--teal)')}
      <circle class="hub" cx="${CX}" cy="${CY}" r="7" stroke-width="2.5"/></svg>`;
  };
  const setNeedle = (svg, p, cls = 'main') => { svg.querySelector(`.needle.${cls}`).style.transform = `rotate(${((p - 50) * 1.8).toFixed(1)}deg)`; };
  const setRange = (svg, lo, hi, colour) => { const r = svg.querySelector('.range'); r.setAttribute('d', arc(lo, Math.max(hi, lo + .5))); r.setAttribute('stroke', colour); };
  // the brand mark (also used in the header)
  Deck.mark = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="var(--ink)"/><circle cx="16" cy="16" r="11.5" fill="none" stroke="var(--bg)" stroke-opacity=".35"/><path d="M16 5 L19.2 16 L16 27 L12.8 16 Z" fill="var(--teal)" transform="rotate(38 16 16)"/><path d="M16 5 L16 27 L12.8 16 Z" fill="rgba(0,0,0,.25)" transform="rotate(38 16 16)"/><circle cx="16" cy="16" r="2.2" fill="var(--bg)"/></svg>`;
  const qr = (s, pad = 14) => `<div style="background:#fff;border-radius:16px;padding:${pad}px;width:${s + 2 * pad}px;height:${s + 2 * pad}px"><svg viewBox="0 0 ${Q.n} ${Q.n}" width="${s}" height="${s}" shape-rendering="crispEdges"><path d="${Q.d}" fill="#0B1F33"/></svg></div>`;
  const hbar = (lab, v, max, k, o = {}) => `<div class="hb ${o.cls || ''}" ${o.attr || ''}><span class="lab">${lab}</span><span class="track"><span class="fill" ${f(k, 'grow', `data-gap="${o.gap ?? 130}"`)} style="width:${Math.max(0, Math.min(100, v / max * 100)).toFixed(1)}%;${o.colour ? `background:${o.colour}` : ''}"></span></span><span class="val" ${f(k, 'fade', 'data-gap="0"')}>${o.txt ?? v}</span></div>`;
  const head = (kick, h, k = 0, size) => `<div class="kick" ${f(k, 'fade')}>${kick}</div><h1 class="h1" ${f(k, 'rise')} ${size ? `style="font-size:${size}px"` : ''}>${h}</h1>`;

  // ================================================================ 1 · title
  const title = {
    bare: true,
    html: () => `
      ${box(110, 70, 0, `<div class="brand" style="font-size:20px">${Deck.mark(34)}<span>Crowdfund Compass</span></div>`, f(0, 'fade'))}
      ${box(110, 230, 860, `
        <div class="kick" ${f(0, 'fade')}>Group project · Business Analytics &amp; Data Science Applications</div>
        <h1 class="h1" style="font-size:128px;margin-top:26px;line-height:.98" ${f(0, 'blur', 'data-ms="1100"')}>Crowdfund<br>Compass</h1>
        <p class="h2" style="font-style:italic;font-weight:440;color:var(--teal);font-size:46px;margin-top:22px" ${f(0, 'rise')}>Know before you launch.</p>
        <p class="lead" style="margin-top:30px;max-width:640px" ${f(0, 'rise')}>A pre-launch check for Kickstarter campaigns, for the founder with one plan and the coach with many.</p>`)}
      ${box(110, 742, 900, `<div style="font-size:21px;font-weight:600">Alexandre Arcauz · Fedor Kleymenov · Nico Braun</div><div class="small mono" style="font-size:14px;letter-spacing:.12em;margin-top:8px;color:var(--mute)">GROUP 11 · UNIVERSITY OF ST.GALLEN · DECEMBER 2026</div>`, f(0, 'fade'))}
      ${box(930, 250, 620, `<div ${f(0, 'fade', 'data-ms="900"')}>${compass(620, { lo: 23.4, hi: 86.1 })}</div>`, 'id="tcomp"')}`,
    init: (sec) => ({
      async step() {
        const svg = sec.querySelector('#tcomp svg'), n = svg.querySelector('.needle.main');
        n.style.transition = 'none';
        if (!A().on()) { n.style.transform = 'rotate(43deg)'; return; }
        await A().anim(n, [{ transform: 'rotate(-90deg)' }, { transform: 'rotate(70deg)', offset: .35 }, { transform: 'rotate(22deg)', offset: .6 }, { transform: 'rotate(52deg)', offset: .8 }, { transform: 'rotate(43deg)' }], { duration: 2600, easing: 'ease-in-out' });
      },
    }),
  };

  // ================================================================ 2 · all or nothing
  const DIM = (() => { // 57 of the 100 dots, in a fixed scattered order
    const idx = Array.from({ length: 100 }, (_, i) => i); let s = 7;
    for (let i = 99; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx.slice(0, 57);
  })();
  const allornothing = {
    html: () => `
      ${box(110, 150, 700, `${head('The problem', 'Kickstarter is<br><em>all or nothing.</em>', 0, 84)}
        <p class="lead" style="margin-top:28px;max-width:600px" ${f(0)}>Ask for 10,000, collect 9,000, and you get <b>zero</b>.</p>`)}
      ${box(110, 418, 650, `
        <div style="display:flex;align-items:baseline;gap:18px"><span class="h1 num" style="font-size:120px;margin:0;color:var(--red)" ${f(1, 'count', 'data-to="57"')}>57</span><span class="h2" style="font-size:34px">of 100 campaigns<br>get nothing.</span></div>
        <div class="small" style="margin-top:6px" ${f(1, 'fade')}>Kickstarter's own statistics, all campaigns ever launched: ${fmt(D.official.overall, 1)}% reached their goal.</div>`)}
      ${box(110, 680, 1380, `<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;width:690px">
        <div class="card" style="padding:20px 22px;display:flex;gap:16px;align-items:center" ${f(2, 'rise')}>${badge('founder')}<div><b style="font-size:20px">The founder</b><div class="small">"Is my plan good enough?"</div></div></div>
        <div class="card" style="padding:20px 22px;display:flex;gap:16px;align-items:center" ${f(2, 'rise')}>${badge('coach')}<div><b style="font-size:20px">The coach</b><div class="small">"20 teams, time for 6. Who first?"</div></div></div></div>`)}
      ${box(900, 175, 590, `<svg id="dots" viewBox="0 0 470 470" width="560" height="560">${Array.from({ length: 100 }, (_, i) => `<circle cx="${(i % 10) * 47 + 23.5}" cy="${Math.floor(i / 10) * 47 + 23.5}" r="17" fill="var(--teal)" ${f(0, 'pop', 'data-gap="9" data-ms="380"')}/>`).join('')}</svg>
        <div style="display:flex;gap:26px;margin-top:14px;justify-content:center" class="small" ${f(1, 'fade')}><span><svg width="14" height="14"><circle cx="7" cy="7" r="7" fill="var(--teal)"/></svg> reached the goal</span><span><svg width="14" height="14"><circle cx="7" cy="7" r="6" fill="none" stroke="var(--red)" stroke-width="1.6"/></svg> missed it: $0</span></div>`)}`,
    init: (sec) => ({
      async step(k) {
        if (k !== 1) return;
        const c = sec.querySelectorAll('#dots circle');
        for (const i of DIM) {
          const el = c[i];
          A().anim(el, [{ fill: 'var(--teal)', strokeWidth: 0 }, { fill: 'transparent', stroke: 'var(--red)', strokeWidth: 1.8 }], { duration: 420 });
          el.style.stroke = 'var(--red)';
          await A().sleep(16);
        }
      },
    }),
  };

  // ================================================================ 3 · the plan of 7 November
  const plan = {
    html: () => {
      const bars = D.proposal_bands.map(([l, v], i) => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:330px;width:84px">
          <span class="num" style="font-weight:700;font-size:21px;margin-bottom:8px" ${f(0, 'fade', 'data-gap="0"')}>${v}%</span>
          <span style="width:62px;height:${v * 5.4}px;border-radius:10px 10px 4px 4px;background:linear-gradient(180deg,var(--teal),var(--teal2));transform-origin:bottom;opacity:${1 - i * .07}" ${f(0, 'growy', 'data-gap="90"')}></span>
          <span class="small" style="font-size:15px;margin-top:10px;white-space:nowrap">${l}</span></div>`).join('');
      return `
      ${box(110, 140, 1380, head('Where we started · proposal, 7 November', 'Our hypothesis: <em>the higher the goal,<br>the lower the chance.</em>', 0, 62))}
      ${box(110, 378, 700, `<div class="card" style="padding:26px 28px 20px"><div style="display:flex;gap:10px;align-items:flex-end">${bars}</div>
        <div class="small" style="margin-top:14px;font-size:15px">Share funded by goal size · Kaggle file, 331,675 funded or failed campaigns, 2009–2017 · our proposal</div></div>`)}
      ${box(900, 378, 590, `<div class="card" style="position:relative;padding:30px 34px;height:448px" ${f(1, 'rise')}>
        <div class="mono" style="position:absolute;right:24px;top:-18px;background:var(--bg);border:2px solid var(--amber);color:var(--amber);padding:4px 12px;border-radius:8px;transform:rotate(4deg);font-size:15px;letter-spacing:.14em;font-weight:700">THE PLAN</div>
        ${[['data', 'Data', 'Kaggle file: 378,661 campaigns, 2009–2017'], ['flag', 'Inputs', '5: category, country, goal, length, launch month'], ['model', 'Model', 'Decision tree + random forest, vs. guessing "fail"'], ['click', 'App', 'A goal slider: "what if I ask for less?"']]
          .map(([ic, a, b]) => `<div style="display:flex;gap:18px;align-items:center;margin:16px 0"><span class="teal" style="font-size:30px">${I(ic)}</span><div><div class="mono" style="font-size:13px;letter-spacing:.14em;color:var(--mute);text-transform:uppercase">${a}</div><div style="font-size:21px">${b}</div></div></div>`).join('')}</div>`)}`;
    },
  };

  // ================================================================ 4 · what changed
  const card3 = (k, n, ic, title, body) => `<div class="card" style="height:450px;position:relative" ${f(k, 'rise')}>
      <div style="display:flex;align-items:center;gap:16px">${badge(ic)}<span class="mono teal" style="font-size:15px;letter-spacing:.16em">0${n}</span></div>
      <h2 class="h2" style="margin-top:20px;font-size:32px">${title}</h2>${body}</div>`;
  const changed = {
    html: () => `
      ${box(110, 140, 1380, head('The way', 'Three things <em>changed</em> the plan.'))}
      ${box(110, 315, 1380, `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
        ${card3(1, 1, 'data', 'Fresher, richer data', `
          <div style="margin-top:18px"><span class="h1 num teal" style="font-size:66px;margin:0" ${f(1, 'count', 'data-to="489000" data-ms="1500"')}>489,000</span></div>
          <div class="small" style="margin-top:2px">campaigns from 24 public snapshots, 2016–2026</div>
          <div class="pill" style="margin-top:20px">32 inputs known before launch</div>
          <div class="small mono" style="font-size:13.5px;margin-top:20px;line-height:1.7;color:var(--mute)">recent years only: 43,904 to train (2023–24),<br>39,523 to test (2025 – Jun 2026)</div>`)}
        ${card3(2, 2, 'hidden', 'Failed campaigns hide', `
          <div class="small" style="margin:14px 0 18px">Share we hold, against Kickstarter's official totals:</div>
          <div style="--lab:150px;--val:66px">${hbar('Funded', 85, 100, 2, { cls: 'hi', txt: '85%' })}${hbar('Unsuccessful', 47, 100, 2, { txt: '47%', colour: 'var(--red)' })}</div>
          <div style="margin-top:20px;font-size:19px;line-height:1.5" ${f(2, 'fade')}>So we compare inside each category, and show a <b>range</b>, not one number.</div>`)}
        ${card3(3, 3, 'coach', 'Two users, not one slider', `
          <div style="margin-top:22px;display:flex;flex-direction:column;gap:16px">
            <div style="display:flex;gap:14px;align-items:flex-start"><span class="teal" style="font-size:28px">${I('founder')}</span><div><b>Founder</b><div class="small">one plan → a verdict and the best change</div></div></div>
            <div style="display:flex;gap:14px;align-items:flex-start"><span class="teal" style="font-size:28px">${I('coach')}</span><div><b>Coach</b><div class="small">a whole cohort → ranked by risk</div></div></div></div>`)}
      </div>`)}`,
  };

  // ================================================================ 5 · how we tested
  const RACE = [
    ['Coin flip / always "funded"', .5, 'dim'], ['XGBoost, 6 classic inputs', .753, ''], ['Decision tree', .823, ''],
    ['Logistic regression', .857, 'same'], ['Random forest', .858, 'same'], ['XGBoost + goal rule (ours)', .859, 'same'], ['LightGBM + Optuna <span class="tag beyond">beyond class</span>', .866, 'dim'],
  ];
  const seg = (w, lab, n, sub, cls) => `<div style="flex:${w};padding:14px 18px;border-radius:12px;${cls}"><div class="mono" style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.85">${sub}</div><div style="font-size:22px;font-weight:700;margin-top:4px">${lab} <span class="num" style="font-weight:500;opacity:.8;font-size:18px">· ${n}</span></div></div>`;
  const tested = {
    init: (sec) => ({ step(k) { if (k === 3) sec.querySelectorAll('#race .hb.same').forEach((r) => r.classList.add('hi')); } }),
    html: () => `
      ${box(110, 140, 1380, head('How we tested', 'Test on the future, <em>not on the past.</em>'))}
      ${box(110, 300, 1380, `<div style="display:flex;gap:10px" ${f(0, 'rise')}>
        ${seg(2, 'Train', '43,904', '2023 – 2024', 'background:var(--teal2);color:#fff')}
        ${seg(1.3, 'Test', '26,533', '2025', 'background:var(--card2);border:2px solid var(--teal)')}
        ${seg(1, 'Re-test', '12,990', 'Jan – Jun 2026', 'background:var(--card2);border:2px dashed var(--teal)')}</div>`)}
      ${box(110, 430, 400, `<div class="card" style="padding:26px 28px" ${f(1, 'rise')}>
        <div class="mono teal" style="font-size:14px;letter-spacing:.14em">AUC WITHIN CATEGORY</div>
        <p style="font-size:20px;line-height:1.5;margin:12px 0 0">Take a <b class="green">funded</b> and a <b class="red">failed</b> campaign of the same kind. How often does the model rank the funded one higher?</p>
        <div class="small" style="margin-top:12px">0.5 = coin flip · 1.0 = always right</div></div>`)}
      ${box(560, 430, 930, `<div style="--lab:340px;--val:70px;position:relative" id="race">
        ${RACE.map(([l, v, c]) => hbar(l, v, 1, 2, { cls: c, txt: v.toFixed(2), gap: 160 })).join('')}
        <div class="mono" style="display:grid;grid-template-columns:340px 1fr 70px;gap:18px;font-size:12px;color:var(--mute)" ${f(2, 'fade')}><span></span><span style="display:flex;justify-content:space-between"><span>0</span><span>0.25</span><span>0.50</span><span>0.75</span><span>1</span></span><span></span></div>
</div>`)}
      ${box(110, 668, 400, `<div class="card" style="padding:20px 26px;border-color:var(--teal)" ${f(3, 'pop')}><b class="teal" style="font-size:22px">Same score, three algorithms.</b><div class="small" style="margin-top:6px">The inputs made the difference: 0.75 with 6, 0.86 with 32.</div></div>`)}`,
  };

  // ================================================================ 6 · does it help a coach?
  const PICK = [['Pick at random', 17, ''], ['Weakest categories first', 25, ''], ['One-page scorecard', 27, 'category rate + 3 questions: first campaign? pre-launch page? goal over $10k?'], ['Crowdfund Compass', 29, 'hi']];
  const coach = {
    html: () => `
      ${box(110, 140, 1380, head('Does it help a coach?', '100 teams, time for 30. <em>Who do you pick?</em>'))}
      ${box(110, 305, 1380, `<div class="small" style="margin-bottom:22px" ${f(0, 'fade')}>Each square is one of the 30 coaching slots. <span style="color:var(--teal);font-weight:650">■</span> = the slot reaches a team that will fail without help · <span style="color:var(--mute)">■</span> = spent on a team that would be fine anyway.</div>
        ${PICK.map(([l, n, x]) => `<div style="display:grid;grid-template-columns:330px 1fr 110px;align-items:center;gap:20px;margin-bottom:22px;${x === 'hi' ? '' : ''}">
          <div ${f(1, 'fade', 'data-gap="60"')}><div style="font-size:22px;font-weight:${x === 'hi' ? 750 : 550};${x === 'hi' ? 'color:var(--teal)' : ''}">${l}</div>${x && x !== 'hi' ? `<div class="small" style="font-size:14px">${x}</div>` : ''}</div>
          <div style="display:flex;gap:6px">${Array.from({ length: 30 }, (_, j) => `<span style="width:26px;height:40px;border-radius:5px;border:1.5px solid var(--line);position:relative;display:inline-block"><span style="position:absolute;inset:-1.5px;border-radius:5px;background:${j < n ? (x === 'hi' ? 'var(--teal)' : 'color-mix(in srgb, var(--teal) 55%, var(--grey))') : 'var(--grey)'};opacity:${j < n ? 1 : .5}" ${f(1, 'pop', `data-gap="${j === 29 ? 160 : 14}" data-ms="300"`)}></span></span>`).join('')}</div>
          <div class="num" style="font-size:40px;font-weight:750;${x === 'hi' ? 'color:var(--teal)' : ''}" ${f(1, 'fade', 'data-gap="300"')}>${n}<span class="small" style="font-size:18px"> / 30</span></div></div>`).join('')}`)}
      ${box(110, 736, 960, `<div class="small" style="font-size:16.5px" ${f(2, 'fade')}>Tested on 2025 launches, re-weighted to Kickstarter's official mix (56% fail) · held on Jan–Jun 2026 · accuracy 85%, against 71% for always saying "funded".</div>`)}
      ${box(1130, 706, 360, `<div class="card" style="padding:16px 22px;border-color:var(--teal)" ${f(2, 'pop')}><b class="teal" style="font-size:22px">+2 struggling teams</b><div class="small" style="font-size:16px;margin-top:4px">reached with the same hours as the best paper rule</div></div>`)}`,
  };

  // ================================================================ 7 · back to the hypothesis
  const goal = {
    html: () => {
      const bars = D.sample_bands.map(([l, v]) => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:300px;width:70px">
          <span class="num" style="font-weight:700;font-size:18px;margin-bottom:6px" ${f(0, 'fade', 'data-gap="0"')}>${Math.round(v)}%</span>
          <span style="width:48px;height:${v * 2.6}px;border-radius:8px 8px 3px 3px;background:var(--grey);transform-origin:bottom" ${f(0, 'growy', 'data-gap="80"')}></span>
          <span class="small" style="font-size:13px;margin-top:8px;white-space:nowrap">${l}</span></div>`).join('');
      return `
      ${box(110, 140, 1380, head('Back to our hypothesis', 'The goal matters. <em>But it is not the main story.</em>', 0, 62))}
      ${box(110, 318, 600, `<div class="card" style="padding:24px 26px 18px"><div class="mono" style="font-size:14px;letter-spacing:.14em;color:var(--mute)">IN RAW NUMBERS: TRUE</div>
        <div style="display:flex;gap:10px;align-items:flex-end;margin-top:6px">${bars}</div>
        <div class="small" style="font-size:14.5px;margin-top:12px">Share funded by goal size · our data, 83,427 campaigns 2023–26 (over-represents funded ones)</div></div>`)}
      ${box(770, 318, 720, `<div class="card" id="shap" style="padding:24px 28px 18px" ${f(1, 'rise')}><div class="mono" style="font-size:14px;letter-spacing:.14em;color:var(--mute)">INSIDE THE MODEL: WHAT EXPLAINS THE RESULT</div>
        <div style="--lab:270px;--val:60px;margin-top:18px">${D.shap.map(([l, v], i) => hbar(l, v, 36, 1, { cls: i === 2 ? 'goalrow' : '', txt: v + '%', attr: `data-row="${i}"` })).join('')}</div>
        <div class="small" style="font-size:14.5px;margin-top:6px">Share of the model's explanation (mean |SHAP|) <span class="tag beyond">beyond class</span></div></div>`)}
      ${box(770, 708, 720, `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div class="card" style="padding:14px 20px;border-color:var(--line)" ${f(2, 'rise')}><span class="num" style="font-size:34px;font-weight:750;color:var(--soft)">57%</span> <span class="small">fixed before you start: what you make, who you are</span></div>
        <div class="card" style="padding:14px 20px;border-color:var(--teal)" ${f(2, 'rise')}><span class="num teal" style="font-size:34px;font-weight:750">43%</span> <span class="small">still yours to change: goal, timing, presentation, pitch</span></div></div>`)}`;
    },
    init: (sec) => ({
      step(k) {
        if (k !== 2) return;
        sec.querySelectorAll('#shap .hb').forEach((r) => { const i = Number(r.dataset.row); if (i >= 2) r.classList.add('hi'); else r.classList.add('dim'); });
      },
    }),
  };

  // ================================================================ 8 · live demo
  const demo = {
    html: () => `
      ${box(110, 140, 820, head('Live demo', 'Not a mockup. <em>It runs live.</em>', 0, 64))}
      ${box(110, 318, 800, `<div style="border-radius:16px;overflow:hidden;box-shadow:var(--shadow);border:1px solid var(--line)" ${f(0, 'rise')}>
        <div style="height:34px;background:var(--card2);display:flex;align-items:center;gap:8px;padding:0 14px"><i style="width:11px;height:11px;border-radius:50%;background:#ff5f57"></i><i style="width:11px;height:11px;border-radius:50%;background:#febc2e"></i><i style="width:11px;height:11px;border-radius:50%;background:#28c840"></i>
          <span class="mono" style="margin-left:14px;font-size:13px;color:var(--mute)">crowdfund-compass.streamlit.app</span></div>
        <img src="img/app_checkup.jpg" style="display:block;width:800px;height:420px;object-fit:cover;object-position:top"></div>`)}
      ${box(990, 150, 500, `<div style="display:flex;gap:26px;align-items:center" ${f(0, 'rise')}>${qr(170)}<div><div class="kick" style="font-size:14px">Try it on your phone</div><div style="font-size:22px;font-weight:650;margin-top:8px;line-height:1.3">crowdfund-compass<br>.streamlit.app</div></div></div>`)}
      ${box(990, 395, 500, `<div class="card" style="padding:22px 26px" ${f(0, 'rise')}><div class="mono teal" style="font-size:14px;letter-spacing:.14em">THE DEMO, IN 90 SECONDS</div>
        ${['Home: founder or coach', 'Check-up: Alpine Trails → <b class="amber">Adjust</b>, 40%', 'Try it yourself: pre-launch page → 63%', 'Coach view: six teams, ranked by risk'].map((s, i) => `<div style="display:flex;gap:14px;margin-top:14px;font-size:19px"><span class="mono teal">${i + 1}</span><span>${s}</span></div>`).join('')}</div>`)}
      ${box(990, 668, 500, `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center">
        ${[['code', 'GitHub', 'code + 4 model files'], ['cloud', 'Streamlit Cloud', 'pinned versions'], ['model', 'Model', 'loaded once, cached'], ['click', 'Every click', 'scored live']].map(([ic, a, b], i) =>
          `<div ${f(1, 'rise', 'data-gap="220"')}><span class="ic-badge" style="width:52px;height:52px;font-size:27px">${I(ic)}</span><div style="font-weight:700;font-size:16px;margin-top:8px">${a}</div><div class="small" style="font-size:13.5px;line-height:1.3">${b}</div></div>`).join('')}</div>
        <svg width="500" height="20" style="position:absolute;left:0;top:16px;pointer-events:none;z-index:-1"><path d="M70 10 H430" stroke="var(--teal)" stroke-width="2" stroke-dasharray="5 6" fill="none" ${f(1, 'draw', 'data-ms="1200"')}/></svg>`)}`,
  };

  // ================================================================ 9 · what a founder should do (live: click the levers)
  const AL = D.alpine;
  const LEVERS = [
    ['pl', 'Pre-launch page', 0, 1, (v) => v ? 'on' : 'off'],
    ['goal', 'Goal $9,000, not $15,000', 15000, 9000, (v) => '$' + fmt(v)],
    ['dur', '21 days long, not 30', 30, 21, (v) => v + ' days'],
    ['prep', '90 days to prepare, not 30', 30, 90, (v) => v + ' days'],
  ];
  const founder = {
    html: () => {
      const cats = AL && D.official.cats;
      return `
      ${box(110, 140, 1380, head('What a founder should do', 'The best version of <em>Alpine Trails.</em>', 0, 64))}
      ${box(110, 300, 400, `<div class="card" style="padding:22px 24px 14px;height:500px" ${f(0, 'rise')}><div class="mono teal" style="font-size:14px;letter-spacing:.14em">1 · WHERE YOU LAUNCH</div>
        <div class="small" style="font-size:15px;margin:6px 0 12px">Kickstarter's official funding rate, all years</div>
        <div style="--lab:112px;--val:44px">${cats.map(([c, v]) => `<div class="hb ${c === 'Games' ? 'hi' : ''}" style="font-size:14.5px;margin-bottom:5px;gap:10px"><span class="lab">${c}</span><span class="track" style="height:17px"><span class="fill" ${f(0, 'grow', 'data-gap="40" data-ms="700"')} style="width:${v / 70 * 100}%;${c === 'Games' ? '' : 'background:var(--grey)'}"></span></span><span class="val">${Math.round(v)}%</span></div>`).join('')}</div></div>`)}
      ${box(540, 300, 950, `<div class="card" style="padding:22px 28px;height:500px" ${f(1, 'rise')}>
        <div class="mono teal" style="font-size:14px;letter-spacing:.14em">2 · YOUR PLAN · <span style="color:var(--soft)">ALPINE TRAILS, A BOARD GAME FROM ZÜRICH</span></div>
        <div style="display:grid;grid-template-columns:430px 1fr;gap:30px;margin-top:14px">
          <div><div id="fcomp">${compass(430, { ghost: true })}</div>
            <div style="display:flex;align-items:baseline;justify-content:center;gap:14px;margin-top:-6px"><span class="h1 num" id="fpct" style="font-size:86px;margin:0" data-from="0" data-suf="%">40%</span>
            <span class="small" id="frange" style="font-size:16px">range 23–60%</span></div>
            <div class="small" id="fvet" style="text-align:center;font-size:16px;margin-top:4px;opacity:0">grey needle: <b>same plan, a founder with 2 funded campaigns: ${Math.round(AL.veteran[1])}%</b></div></div>
          <div class="live" style="padding-top:10px">${LEVERS.map(([id, lab]) => `<button class="lever" data-lv="${id}"><span class="sw"></span><span style="flex:1">${lab}</span><span class="gain"></span></button>`).join('')}
            <div class="small" style="font-size:14.5px;margin-top:14px;line-height:1.45">Click any switch. Each number is our model's middle estimate. Patterns, not promises: the pre-launch page stands for building an audience early.</div></div>
        </div></div>`)}`;
    },
    init: (sec) => {
      const st = { pl: 0, goal: 15000, dur: 30, prep: 30, vid: 1 };
      const key = (s) => `${s.goal}|${s.dur}|${s.prep}|${s.vid}|${s.pl}`;
      const svg = () => sec.querySelector('#fcomp svg');
      let shown = 0;
      const draw = (animate = true) => {
        const [lo, mid, hi] = AL.grid[key(st)];
        const col = lo < AL.cut ? 'var(--red)' : 'var(--teal)';
        const n = svg().querySelector('.needle.main');
        if (!animate || !A().on()) { n.style.transition = 'none'; requestAnimationFrame(() => (n.style.transition = '')); }
        setNeedle(svg(), mid); setRange(svg(), lo, hi, col);
        const el = sec.querySelector('#fpct'); el.dataset.from = shown; shown = Math.round(mid);
        if (animate) A().count(el, Math.round(mid), 900); else el.textContent = Math.round(mid) + '%';
        el.style.color = col;
        sec.querySelector('#frange').textContent = `range ${Math.round(lo)}–${Math.round(hi)}%`;
        sec.querySelectorAll('button.lever').forEach((b) => {
          const L = LEVERS.find((x) => x[0] === b.dataset.lv), on = st[L[0]] === L[3];
          b.classList.toggle('on', on);
          const alt = { ...st, [L[0]]: on ? L[2] : L[3] }, g = Math.round(AL.grid[key(alt)][1]) - Math.round(mid);
          b.querySelector('.gain').textContent = on ? '' : (g >= 0 ? '+' : '') + g;
        });
      };
      sec.querySelectorAll('button.lever').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation(); const L = LEVERS.find((x) => x[0] === b.dataset.lv); st[L[0]] = st[L[0]] === L[3] ? L[2] : L[3]; draw(true);
      }));
      const ghostOff = () => { const g = svg().querySelector('.needle.ghost'); g.style.transition = 'none'; g.style.transform = 'rotate(-90deg)'; g.style.opacity = 0; };
      return {
        async step(k) {
          if (k === 0) return;
          if (k === 1) { ghostOff(); draw(false); setNeedle(svg(), 0); await A().sleep(60); draw(true); }
          if (k === 2) { st.pl = 1; draw(true); }
          if (k === 3) { st.goal = 9000; draw(true); }
          if (k === 4) { st.dur = 21; st.prep = 90; draw(true); }
          if (k === 5) {
            const g = svg().querySelector('.needle.ghost'); g.style.opacity = .85; g.style.transition = ''; setNeedle(svg(), AL.veteran[1], 'ghost');
            Deck.A.anim(sec.querySelector('#fvet'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
          }
          await A().sleep(900);
        },
      };
    },
  };

  // ================================================================ 10 · limits and close
  const close = {
    html: () => `
      ${box(110, 140, 1380, head('Limits', 'What we <em>can’t</em> tell you.'))}
      ${box(110, 310, 1380, `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
        ${[['pattern', 'Patterns, not causes', 'It shows what funded campaigns did, not what makes them succeed.'], ['range', 'The ranking is solid, the % is rough', 'That is why every chance comes as a range.'], ['hidden', 'Many failures are hidden', 'We hold 47% of unsuccessful campaigns, so some bias stays.']]
          .map(([ic, a, b]) => `<div class="card" style="padding:26px 28px" ${f(0, 'rise')}>${badge(ic)}<h2 class="h2" style="font-size:27px;margin-top:18px">${a}</h2><p class="small" style="margin:10px 0 0">${b}</p></div>`).join('')}</div>`)}
      ${box(110, 590, 1380, `<div class="card" style="display:flex;align-items:center;gap:40px;padding:28px 36px;background:linear-gradient(120deg,var(--teal2),#0B3A4A);border:none;color:#fff" ${f(1, 'blur', 'data-ms="1000"')}>
        <div style="flex:1"><div class="h2" style="font-size:38px;color:#fff;line-height:1.25">Crowdfund Compass won't promise you success.<br><span style="font-style:italic;font-weight:440;opacity:.92">It tells a founder what to fix, and a coach where to spend the next hour.</span></div>
          <div class="mono" style="margin-top:18px;font-size:15px;letter-spacing:.12em;opacity:.85">THANK YOU · QUESTIONS WELCOME · CROWDFUND-COMPASS.STREAMLIT.APP</div></div>${qr(130, 10)}</div>`)}`,
  };

  // ================================================================ backup slides
  const leak = {
    html: () => `
      ${box(110, 140, 1380, head('Backup · data checks', 'A leak we <em>caught ourselves.</em>', 0, 60))}
      ${box(110, 320, 660, `<div class="card"><h2 class="h2" style="font-size:28px">The video field</h2>
        <p class="small" style="margin-top:12px">Kickstarter fills it mostly for campaigns it listed recently, and that depends on success. A model can learn the listing, not the campaign.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px">
          <div class="card" style="padding:16px 18px;box-shadow:none"><div class="mono" style="font-size:13px;color:var(--mute)">OLD DATA, WITH THE LEAK</div><div class="num" style="font-size:34px;font-weight:750">0.90 → 0.92</div><div class="small" style="font-size:15px">looks better…</div></div>
          <div class="card" style="padding:16px 18px;box-shadow:none"><div class="mono" style="font-size:13px;color:var(--mute)">NEW DATA</div><div class="num red" style="font-size:34px;font-weight:750">worse</div><div class="small" style="font-size:15px">…but does not hold up</div></div></div>
        <p style="font-size:19px;margin-top:18px">Fix: video and pre-launch page only from 2023, where they are known for every campaign.</p></div>`)}
      ${box(820, 320, 670, `<div class="card">${[['No outcome data', 'No pledges, backers or updates: only what is known before launch.'], ['History before launch only', 'Earlier campaigns of a creator count only if they ended before this launch. Re-checked with separate code on 695 campaigns: 0 mismatches.'], ['Split by launch date', 'Train 2023–24, test 2025 and Jan–Jun 2026. Tuning with GridSearchCV and TimeSeriesSplit.'], ['Missing failures', 'Coverage measured against Kickstarter’s totals: 85% of funded, 47% of unsuccessful campaigns.']]
        .map(([a, b]) => `<div style="display:flex;gap:14px;margin-bottom:16px"><span class="teal" style="font-size:24px">${I('check')}</span><div><b style="font-size:19px">${a}</b><div class="small" style="font-size:16px">${b}</div></div></div>`).join('')}</div>`)}`,
  };
  const MODELS = [
    ['Always "funded"', '–', .500, .500, .708, .829, .207], ['Category funding rate', '–', .500, .500, .790, .862, .148], ['XGBoost, 6 classic inputs', 'class', .753, .743, .804, .872, .135],
    ['Decision tree, depth 3', 'class', .778, .783, .806, .862, .132], ['Decision tree (grid search)', 'class', .823, .829, .835, .888, .116], ['Logistic regression', 'class', .857, .864, .854, .901, .103],
    ['Random forest (grid search)', 'class', .858, .863, .850, .899, .105], ['XGBoost (grid search)', 'class', .859, .867, .850, .899, .105], ['XGBoost + goal rule · final', 'class + rule', .859, .866, .849, .898, .105],
    ['LightGBM + Optuna', 'beyond class', .866, .874, .857, .903, .100]];
  const models = {
    html: () => `
      ${box(110, 140, 1380, head('Backup · all models', 'Trained on 2023–24, tested on <em>2025 and 2026.</em>', 0, 56))}
      ${box(110, 300, 1380, `<table style="width:100%;border-collapse:collapse;font-size:18px" class="num">
        <tr class="mono" style="font-size:13px;letter-spacing:.1em;color:var(--mute);text-align:right"><td style="text-align:left;padding:8px">MODEL</td><td style="text-align:left">SOURCE</td><td>AUC IN CATEGORY 2025</td><td>AUC 2026 H1</td><td>ACCURACY</td><td>F1</td><td>BRIER</td></tr>
        ${MODELS.map((r) => `<tr style="border-top:1px solid var(--line);text-align:right;${r[0].includes('final') ? 'color:var(--teal);font-weight:700' : ''}"><td style="text-align:left;padding:10px 8px">${r[0]}</td><td style="text-align:left"><span class="tag ${r[1].startsWith('beyond') ? 'beyond' : r[1].startsWith('class') ? 'cls' : ''}">${r[1]}</span></td>${r.slice(2).map((v) => `<td>${v.toFixed(3)}</td>`).join('')}</tr>`).join('')}</table>
        <p class="small" style="font-size:15.5px;margin-top:14px">Final model on 2025, threshold 0.5: finds 63% of failures (4,853 of 7,738); when it says "will fail", it is right 81% of the time. Accuracy 85% vs 71% always "funded".</p>`)}`,
  };
  const calib = {
    html: () => {
      const W = 560, H = 380, x = (v) => 60 + v / 100 * W, y = (v) => 20 + H - v / 100 * H;
      const line = (pts) => 'M' + pts.map(([p, o]) => `${x(p).toFixed(1)} ${y(o).toFixed(1)}`).join(' L');
      const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${x(0)}" x2="${x(100)}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${x(0) - 12}" y="${y(v) + 5}" text-anchor="end" font-size="13" fill="var(--mute)">${v}%</text><text x="${x(v)}" y="${y(0) + 24}" text-anchor="middle" font-size="13" fill="var(--mute)">${v}%</text>`).join('');
      return `
      ${box(110, 140, 1380, head('Backup · calibration', 'When it says 70%, <em>about 70 in 100 were funded.</em>', 0, 54))}
      ${box(110, 300, 700, `<svg width="680" height="460" style="font-family:JetBrains Mono">${grid}
        <path d="M${x(0)} ${y(0)} L${x(100)} ${y(100)}" stroke="var(--mute)" stroke-dasharray="5 5" fill="none"/>
        <path d="${line(D.calibration.before)}" stroke="var(--amber)" stroke-width="2.5" fill="none" ${f(0, 'draw')}/>
        <path d="${line(D.calibration.after)}" stroke="var(--teal)" stroke-width="3.5" fill="none" ${f(0, 'draw', 'data-ms="1300"')}/>
        ${D.calibration.after.map(([p, o]) => `<circle cx="${x(p)}" cy="${y(o)}" r="5" fill="var(--teal)"/>`).join('')}
        <text x="${x(50)}" y="${y(0) + 50}" text-anchor="middle" font-size="14" fill="var(--soft)">predicted chance</text><text x="16" y="${y(50)}" font-size="14" fill="var(--soft)" transform="rotate(-90 16 ${y(50)})" text-anchor="middle">share funded</text></svg>`)}
      ${box(850, 330, 640, `<div class="card"><div style="display:flex;gap:22px;font-size:18px"><span><b class="teal">━</b> after Platt scaling</span><span><b class="amber">━</b> before</span><span class="mute">- - perfect</span></div>
        <p class="small" style="margin-top:16px">2025 test campaigns, in tenths of the scale. After calibration every tenth is within 5 points (before: up to 9.5). Brier 0.105 → 0.103.</p>
        <p class="small">Our data misses failed campaigns, so the app also shifts each estimate to Kickstarter's official rate for the category and shows both as a range. Checked on one public figure: tabletop games 2024, official 80%, our middle estimate 78%.</p>
        <span class="tag beyond">Platt scaling + official-rate shift: beyond class</span></div>`)}`;
    },
  };
  const deploy = {
    html: () => {
      const node = (x, y, ic, a, b, w = 320) => box(x, y, w, `<div class="card" style="padding:18px 20px;display:flex;gap:14px;align-items:center"><span class="ic-badge" style="width:50px;height:50px;font-size:26px">${I(ic)}</span><div><b style="font-size:18px">${a}</b><div class="small" style="font-size:14.5px;line-height:1.35">${b}</div></div></div>`);
      return `
      ${box(110, 140, 1380, head('Backup · deployment', 'From notebooks to <em>a live app.</em>', 0, 60))}
      ${node(110, 330, 'data', 'Notebooks 01–04', 'audit → features → models → explain')}
      ${node(463, 330, 'model', 'Notebook 05', 'writes the 4 app files (model, text model, meta, similar) and checks them against the live app')}
      ${node(816, 330, 'code', 'GitHub', 'app/ + models/, requirements pinned')}
      ${node(1170, 330, 'cloud', 'Streamlit Cloud', 'Python 3.13, deploys on every push')}
      ${box(110, 470, 1380, `<svg width="1380" height="40"><path d="M160 0 V20 H1220 V0" stroke="var(--teal)" stroke-width="2" fill="none" stroke-dasharray="5 6"/></svg>`)}
      ${box(110, 540, 1380, `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:26px">
        ${[['@st.cache_resource', 'The model loads once per server, not on every click.'], ['Same features as in training', 'preprocess.py builds the 32 inputs for a new plan exactly as for training; uploads are matched to the training columns.'], ['Tested before every push', 'AppTest runs all pages; a number check compares every figure with the original app.']]
          .map(([a, b]) => `<div class="card" style="padding:22px 24px"><b class="mono teal" style="font-size:17px">${a}</b><p class="small" style="margin:10px 0 0;font-size:17px">${b}</p></div>`).join('')}</div>`)}`;
    },
  };
  const METHODS = [
    ['XGBoost (gradient boosting)', 'the core model', 'class', 'best class model; handles mixed inputs'],
    ['Decision tree · random forest · logistic regression', 'comparison', 'class · DSF', 'a fair horse race'],
    ['GridSearchCV + TimeSeriesSplit · AUC · accuracy', 'tuning and evaluation', 'class', 'no peeking into the future'],
    ['Streamlit · caching · Community Cloud', 'the app', 'class', 'a tool people can use'],
    ['TF-IDF text score', 'pitch words → one number', 'beyond', 'what is made shows in the words'],
    ['Monotone goal rule', 'inside XGBoost', 'beyond', 'a higher goal never raises the chance'],
    ['Platt scaling · official-rate shift', 'honest percentages', 'beyond', 'our data misses failures'],
    ['SHAP', 'explains each verdict', 'beyond', '"why this result?" in the app'],
    ['Nearest neighbours', 'similar past campaigns', 'beyond', 'real examples next to a score'],
  ];
  const methods = {
    html: () => `
      ${box(110, 140, 1380, head('Backup · methods', 'What is from class, <em>and what goes beyond.</em>', 0, 56))}
      ${box(110, 300, 1380, `<table style="width:100%;border-collapse:collapse;font-size:18.5px">
        ${METHODS.map(([a, b, c, d]) => `<tr style="border-top:1px solid var(--line)"><td style="padding:12px 8px;font-weight:650">${a}</td><td class="small" style="font-size:17px">${b}</td><td><span class="tag ${c === 'beyond' ? 'beyond' : 'cls'}">${c === 'beyond' ? 'beyond class' : c}</span></td><td class="small" style="font-size:17px">${d}</td></tr>`).join('')}</table>`)}`,
  };

  window.SLIDES = { title, allornothing, plan, changed, tested, coach, goal, demo, founder, close, leak, models, calib, deploy, methods };
})();
