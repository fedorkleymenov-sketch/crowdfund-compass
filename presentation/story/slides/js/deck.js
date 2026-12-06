'use strict';
// The deck: one 1600 × 900 stage, scaled to the screen. Every slide is an SVG
// page of the conference document; every press of → plays one step. Going back
// rebuilds the page and replays the steps instantly, so any state can be reached.
// While a step animates, → finishes it at once instead of moving on.
(() => {
  const { make, penCircle } = Pen;
  const EASE = 'cubic-bezier(0.42, 0.06, 0.2, 1)';
  const params = new URLSearchParams(location.search);
  const MODE = params.get('mode') || 'practice';
  const SHOT = params.has('shot');
  // mirror: the small live copy inside the presenter view; it only follows the deck, never drives it
  const MIRROR = params.has('mirror');
  const LOOK = (params.get('look') || 'farbe').startsWith('k') ? 'klassisch' : 'farbe';
  document.body.dataset.look = LOOK;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('compass-story') : null;

  // ------------------------------------------------------------ animation kit
  const anims = new Set(), waiters = new Set();
  const A = { instant: false, fast: false };
  A.on = () => !(A.instant || A.fast || reduced);
  const IDENT = /^(none|blur\(0(px)?\)|translateY\(0(px)?\)|translate\(0(px)?(, 0(px)?)?\)|scale\(1\)|scale[XY]\(1\))$/;
  const tidy = (el) => { const s = el.style; if (IDENT.test(s.filter)) s.filter = ''; if (IDENT.test(s.transform)) s.transform = ''; };
  const toStyle = (el, f) => { for (const [k, v] of Object.entries(f)) if (k !== 'offset' && k !== 'easing') el.style[k] = v; tidy(el); };
  A.sleep = (ms) => {
    if (!A.on()) return Promise.resolve();
    return new Promise((res) => { const w = { res }; w.t = setTimeout(() => { waiters.delete(w); res(); }, ms); waiters.add(w); });
  };
  A.anim = (el, frames, opts = {}) => {
    if (!A.on()) { toStyle(el, frames[frames.length - 1]); return Promise.resolve(); }
    const a = el.animate(frames, { duration: 600, easing: EASE, fill: 'both', ...opts });
    anims.add(a);
    return a.finished.then(() => { try { a.commitStyles(); } catch (e) { /* detached */ } a.cancel(); tidy(el); anims.delete(a); }, () => anims.delete(a));
  };
  A.finishAll = () => {
    A.fast = true;
    for (const a of [...anims]) { try { a.finish(); } catch (e) { /* idle */ } }
    for (const w of [...waiters]) { clearTimeout(w.t); w.res(); }
    waiters.clear();
  };
  A.draw = (p, ms = 700, delay = 0) => {
    const L = p.getTotalLength ? p.getTotalLength() : 0;
    if (!A.on() || !L) { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; return Promise.resolve(); }
    p.style.strokeDasharray = `${L} ${L}`;
    p.style.strokeDashoffset = L;
    return A.anim(p, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: ms, delay }).then(() => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; });
  };
  A.fade = (el, ms = 380, delay = 0, to = 1) => A.anim(el, [{ opacity: 0 }, { opacity: to }], { duration: ms, delay });
  A.pop = (el, ms = 420, from = 1.5) => {
    el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
    return A.anim(el, [{ opacity: 0, transform: `scale(${from})` }, { opacity: 1, transform: 'scale(1)' }], { duration: ms, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  };
  A.grow = (el, ms = 900) => {
    el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'left center';
    return A.anim(el, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms });
  };
  A.type = async (el, text, cps = 34) => {
    if (!A.on()) { el.textContent = text; return; }
    for (let i = 1; i <= text.length; i++) {
      if (!A.on()) { el.textContent = text; return; }
      el.textContent = text.slice(0, i);
      await A.sleep(text[i - 1] === ' ' ? 1000 / cps * 0.6 : 1000 / cps);
    }
  };
  A.count = async (el, from, to, ms = 900, fmt = (v) => v.toFixed(0)) => {
    if (!A.on()) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    await new Promise((res) => {
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3;
        el.textContent = fmt(A.on() ? from + (to - from) * e : to);
        if (k < 1 && A.on()) requestAnimationFrame(tick); else { el.textContent = fmt(to); res(); }
      };
      requestAnimationFrame(tick);
    });
  };
  // Move a group (no transform attribute of its own) from one place to another.
  A.move = (g, from, to, ms = 900, delay = 0) => A.anim(g, [{ transform: from }, { transform: to }], { duration: ms, delay });

  // --------------------------------------------- fragments: the default slide
  // <g data-f="k"> is shown at step k. Its direct children play in order:
  // data-a = draw | type | fade | pop | grow | count | none (default: lines draw,
  // text with data-a="type" types, everything else fades). data-gap = ms before
  // the next child starts (default 140); typing and counting are awaited.
  async function reveal(svg, k) {
    const groups = [...svg.querySelectorAll(`[data-f="${k}"]`)];
    for (const g of groups) g.style.opacity = 1;
    const kids = groups.flatMap((g) => [...g.children]);
    if (A.on()) for (const c of kids) prime(c);
    for (const c of kids) {
      const a = kind(c), gap = Number(c.dataset.gap ?? 140), ms = Number(c.dataset.ms || 0) || undefined;
      let p;
      c.style.opacity = c.dataset.op || '';
      if (a === 'stagger' || a === 'stagger-draw') {
        c.style.opacity = '';
        const kids = [...c.children], ps = [];
        for (const x of kids) {
          if (a === 'stagger') { x.style.opacity = ''; ps.push(A.fade(x, 420, 0, Number(x.dataset.op || x.getAttribute('opacity') || 1))); }
          else ps.push(A.draw(x, ms || 800));
          await A.sleep(Number(x.dataset.gap ?? 40));
        }
        p = Promise.all(ps);
      } else if (a === 'draw') {
        const paths = c.matches('path,line,polyline,circle,ellipse,rect') ? [c] : [...c.querySelectorAll('path,line,polyline')];
        p = Promise.all(paths.map((x) => A.draw(x, ms || 700)));
      } else if (a === 'type') {
        const lines = c.tagName === 'text' ? [c] : [...c.querySelectorAll('text[data-full]')];
        for (const t of lines) await A.type(t, t.dataset.full, Number(c.dataset.cps || 34));
      } else if (a === 'count') {
        const dec = Number(c.dataset.dec || 0), suf = c.dataset.suf || '', pre = c.dataset.pre || '', sep = c.dataset.sep !== undefined;
        const num = (v) => sep ? Number(v.toFixed(dec)).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec);
        p = A.count(c, 0, Number(c.dataset.to), ms || 1100, (v) => pre + num(v) + suf);
        await p;
      } else if (a === 'pop') p = A.pop(c, ms || 420, Number(c.dataset.from || 1.5));
      else if (a === 'grow') p = A.grow(c, ms || 900);
      else if (a === 'growy') { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center bottom'; p = A.anim(c, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: ms || 900 }); }
      else if (a === 'ink') p = A.anim(c, [{ opacity: 0, filter: `blur(${c.dataset.blur || 16}px)` }, { opacity: Number(c.dataset.op || 1), filter: 'blur(0px)' }], { duration: ms || 1200, easing: 'cubic-bezier(.22,.8,.3,1)' });
      else if (a === 'wipe') {
        c.style.opacity = 1;
        if (c._wipe) { const v = c._wipe.v; p = A.anim(c._wipe.r, [{ transform: v ? 'scaleY(0)' : 'scaleX(0)' }, { transform: v ? 'scaleY(1)' : 'scaleX(1)' }], { duration: ms || 1300, easing: 'cubic-bezier(.55,.05,.25,1)' }); }
      }
      else if (a === 'rise') p = A.anim(c, [{ opacity: 0, transform: `translateY(${c.dataset.dy || 90}px)` }, { opacity: 1, transform: 'translateY(0px)' }], { duration: ms || 900, easing: 'cubic-bezier(.16,1,.3,1)' });
      else if (a === 'iris') { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; p = A.anim(c, [{ transform: 'scale(0.001)' }, { transform: 'scale(1)' }], { duration: ms || 1100, easing: 'cubic-bezier(.7,0,.2,1)' }); }
      else if (a === 'tf') p = A.anim(c, [{ transform: c.dataset.from }, { transform: c.dataset.to }], { duration: ms || 1400, easing: 'cubic-bezier(.65,0,.25,1)' });
      else if (a === 'fade') p = A.fade(c, ms || 380, 0, Number(c.dataset.op || 1));
      if (c.dataset.wait !== undefined && p) await p;
      if (a !== 'none') await A.sleep(gap);
    }
  }
  function kind(c) {
    if (c.dataset.a) return c.dataset.a;
    if (c.classList && c.classList.contains('ln')) return 'draw';
    return 'fade';
  }
  function prime(c) {
    const a = kind(c);
    if (a === 'draw') {
      const paths = c.matches('path,line,polyline,circle,ellipse,rect') ? [c] : [...c.querySelectorAll('path,line,polyline')];
      for (const x of paths) { const L = x.getTotalLength(); x.style.strokeDasharray = `${L} ${L}`; x.style.strokeDashoffset = L; }
    } else if (a === 'type') {
      const lines = c.tagName === 'text' ? [c] : [...c.querySelectorAll('text[data-full]')];
      for (const t of lines) t.textContent = '';
    } else if (a === 'stagger') { for (const x of c.children) x.style.opacity = 0; }
    else if (a === 'wipe') {
      // a brush reveal: an SVG clip rectangle over the element's box, scaled from 0 to 1 along the stroke
      const bb = c.getBBox(), m = 30, svg = c.ownerSVGElement, id = `wipe-${Math.random().toString(36).slice(2)}`, dir = c.dataset.dir || 'right';
      let defs = svg.querySelector('defs.wipes'); if (!defs) defs = make('defs', { class: 'wipes' }, svg);
      const cp = make('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs);
      const r = make('rect', { x: bb.x - m, y: bb.y - m, width: bb.width + 2 * m, height: bb.height + 2 * m }, cp);
      const v = dir === 'down' || dir === 'up';
      r.style.transformBox = 'fill-box';
      r.style.transformOrigin = { down: 'center top', up: 'center bottom', left: 'right center', right: 'left center' }[dir];
      r.style.transform = v ? 'scaleY(0)' : 'scaleX(0)';
      c.setAttribute('clip-path', `url(#${id})`);
      c._wipe = { r, v };
      c.style.opacity = 0;
    }
    else if (a === 'stagger-draw') { for (const x of c.children) { const L = x.getTotalLength(); x.style.strokeDasharray = `${L} ${L}`; x.style.strokeDashoffset = L; } }
    else if (a === 'count') c.textContent = (c.dataset.pre || '') + '0' + (c.dataset.suf || '');
    else if (a === 'tf') c.style.transform = c.dataset.from;
    else if (a !== 'none') c.style.opacity = 0;
  }

  // ------------------------------------------------------------ the document
  function chrome(svg, n, section) {
    const top = make('g', { class: 'chrome' }, svg);
    make('text', { x: 110, y: 74, class: 'hdr', 'font-size': 18 }, top, TALK.header || TALK.title);
    make('text', { x: 1490, y: 74, class: 'hdr', 'font-size': 18, 'text-anchor': 'end' }, top, section || TALK.date);
    make('path', { d: 'M110 92 H1490', class: 'ln', 'stroke-width': 1, opacity: 0.28 }, top);
    // the HSG logo, if slides/img/ holds hsg-logo.png / .svg / .jpg (bottom left)
    let fx = 110;
    if (D.logo) {
      const h = 40, w = h * D.logo.ratio;
      make('image', { href: D.logo.src, x: 110, y: 832, width: w, height: h, preserveAspectRatio: 'xMinYMid meet', class: 'logo' }, top);
      fx = 110 + w + 20;
    }
    make('text', { x: fx, y: 858, class: 'hdr', 'font-size': 16, opacity: 0.75 }, top, TALK.footer || TALK.title);
    // the page number as a small vermilion seal
    const seal = make('g', { transform: `rotate(${(n % 3) - 1.5} 1466 846)` }, top);
    make('rect', { x: 1444, y: 824, width: 44, height: 44, rx: 5, class: 'fill-pen' }, seal);
    make('rect', { x: 1448, y: 828, width: 36, height: 36, rx: 3, fill: 'none', class: 'seal-in' }, seal);
    make('text', { x: 1466, y: 854, 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 22, class: 't-bg' }, seal, String(n));
  }

  // --------------------------------------------------------------- the deck
  const D = {
    i: 0, k: 0, slides: [], t0: null, mode: MODE, poll: null, recorded: null, busy: false,
    A, reveal, make,
  };
  window.Deck = D;
  const stage = document.getElementById('stage');
  let gen = 0;

  function fit() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.zoom = s;
  }

  function buildSlide(i) {
    const def = D.slides[i];
    let sec = stage.querySelector(`#s-${def.id}`);
    if (!sec) { sec = document.createElement('section'); sec.className = 'slide'; sec.id = `s-${def.id}`; stage.appendChild(sec); }
    sec.innerHTML = '';
    const svg = make('svg', { viewBox: '0 0 1600 900', width: 1600, height: 900 });
    sec.appendChild(svg);
    chrome(svg, i + 1, TALK.slides[i].section);
    const inst = def.build(svg, D) || {};
    inst.svg = svg;
    inst.step = inst.step || ((k) => reveal(svg, k));
    svg.querySelectorAll('[data-f]').forEach((g) => { if (g.dataset.f !== '0') g.style.opacity = 0; });
    def.inst = inst;
    return sec;
  }

  async function render(i, k, animate) {
    const my = ++gen;
    A.finishAll();
    A.fast = false;
    const prev = D.i, prevK = D.k;
    D.i = i; D.k = k;
    if (animate && prev === i && k === prevK + 1 && D.slides[i].inst) {
      // the next step of the page already on screen: play it, no rebuild
      D.busy = true; broadcast();
      try { await D.slides[i].inst.step(k); } catch (e) { console.error(e); }
      if (my !== gen) return;
      A.fast = false; D.busy = false;
      location.replace(`#${i + 1}.${k}`);
      broadcast();
      return;
    }
    document.body.dataset.theme = TALK.slides[i].theme || 'paper';
    const sec = buildSlide(i);
    stage.querySelectorAll('.slide.on').forEach((s) => { if (s !== sec) s.classList.remove('on'); });
    sec.classList.add('on');
    if (prev !== i) note();
    const inst = D.slides[i].inst;
    A.instant = true;
    for (let j = 0; j < k; j++) await inst.step(j);
    A.instant = !animate;
    D.busy = true; broadcast();
    try { await inst.step(k); } catch (e) { console.error(e); }
    if (my !== gen) return;
    A.instant = false; A.fast = false; D.busy = false;
    location.replace(`#${i + 1}.${k}`);
    broadcast();
  }

  const steps = (i) => TALK.slides[i].steps.length - 1;
  function next() {
    if (D.busy) { A.finishAll(); return; }
    if (D.t0 === null && !SHOT) { D.t0 = Date.now(); }
    if (D.k < steps(D.i)) render(D.i, D.k + 1, true);
    else if (D.i < D.slides.length - 1) render(D.i + 1, 0, true);
    log();
  }
  function prev() {
    if (D.k > 0) render(D.i, D.k - 1, false);
    else if (D.i > 0) render(D.i - 1, steps(D.i - 1), false);
  }
  D.goto = (i, k = 0, animate = false) => render(i, Math.min(k, steps(i)), animate);
  D.next = next; D.prev = prev;

  // ------------------------------------------------------- sync and the poll
  function broadcast() {
    if (!chan || MIRROR) return;
    chan.postMessage({ type: 'state', i: D.i, k: D.k, t0: D.t0, poll: D.poll, recorded: D.recorded, mode: D.mode, busy: D.busy, look: document.body.dataset.look });
  }
  if (chan) chan.onmessage = ({ data }) => {
    if (MIRROR) {
      if (data.type !== 'state' || !D.slides.length) return;
      if (data.look && data.look !== document.body.dataset.look) document.body.dataset.look = data.look;
      if (data.i !== D.i || data.k !== D.k || !document.querySelector('.slide.on')) D.goto(data.i, data.k, false);
      return;
    }
    if (data.type === 'hello') broadcast();
    if (data.type === 'cmd') { if (data.cmd === 'next') next(); if (data.cmd === 'prev') prev(); if (data.cmd === 'goto') D.goto(data.i, data.k); if (data.cmd === 'timer') { D.t0 = Date.now(); broadcast(); } if (data.cmd === 'fallback') fallback(); }
    if (data.type === 'poll') setPoll(data.leave, data.total, 'room');
  };

  function pollPct(p) { return p && p.total > 0 ? Math.round(100 * p.leave / p.total) : null; }
  D.pollPct = pollPct;
  D.roomPoll = () => D.poll || (D.mode === 'practice' ? D.recorded : null);

  async function setPoll(leave, total, from) {
    leave = Number(leave); total = Number(total);
    if (!(total > 0) || leave < 0 || leave > total) { toast('Poll: hands must be between 0 and the room'); return; }
    D.poll = { leave, total, from, at: new Date().toISOString() };
    try { await fetch('api/poll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...D.poll, mode: D.mode }) }); } catch (e) { /* offline file: keep it in memory */ }
    try { localStorage.setItem('compass-poll', JSON.stringify(D.poll)); } catch (e) { /* private window */ }
    toast(`Poll: ${leave} of ${total} hands for leave (${pollPct(D.poll)}%)`);
    if (['poll', 'twist'].includes(D.slides[D.i].id)) render(D.i, D.k, false);
    broadcast();
  }
  async function loadRecorded() {
    try { const r = await fetch('api/poll'); if (r.ok) { const j = await r.json(); if (j && j.total) D.recorded = { ...j, from: 'recorded' }; } } catch (e) { /* no server */ }
    if (!D.recorded) { try { const j = JSON.parse(localStorage.getItem('compass-poll')); if (j && j.total) D.recorded = { ...j, from: 'recorded' }; } catch (e) { /* none */ } }
  }
  // L: whatever is stuck, carry on: finish the animation, use the recorded poll.
  function fallback() {
    if (D.busy) A.finishAll();
    toast('Animation finished');
    broadcast();
  }

  // Rehearsal log (practice): when each step was reached, for the timing summary.
  const trail = [];
  function log() {
    if (D.mode !== 'practice' || D.t0 === null) return;
    trail.push({ i: D.i, k: D.k, t: (Date.now() - D.t0) / 1000 });
    if (D.i === D.slides.length - 2 && D.k === steps(D.i)) {
      fetch('api/rehearsal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ at: new Date().toISOString(), trail }) }).catch(() => {});
    }
  }

  // ------------------------------------------------------------- overlays
  const $ = (id) => document.getElementById(id);
  let toastTimer;
  function toast(text) {
    const t = $('toast'); t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }
  function note() {
    const box = $('notebox');
    if (box.hidden) return;
    const s = TALK.slides[D.i], st = s.steps[D.k] || s.steps[0];
    box.innerHTML = `<b>${D.i + 1} · ${s.title}</b> (${TALK.speakers[st.sp].split(' ')[0]})<br>${st.say}<br><small><i>${s.caveat}</i></small>`;
  }
  function togglePollBox() {
    const box = $('pollbox');
    box.hidden = !box.hidden;
    if (!box.hidden) { $('p-leave').value = D.poll ? D.poll.leave : ''; $('p-total').value = D.poll ? D.poll.total : ''; $('p-leave').focus(); }
  }
  document.getElementById('pollform').addEventListener('submit', (e) => {
    e.preventDefault();
    setPoll($('p-leave').value, $('p-total').value, 'room');
    $('pollbox').hidden = true;
  });

  addEventListener('keydown', (e) => {
    if (MIRROR) return;
    if (e.target.tagName === 'INPUT') {
      if (e.key === 'Escape') $('pollbox').hidden = true;
      if (e.key === 'Enter') { e.preventDefault(); setPoll($('p-leave').value, $('p-total').value, 'room'); $('pollbox').hidden = true; e.target.blur(); }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') render(0, 0, false);
    else if (k === 'End') render(D.slides.length - 1, 0, false);
    else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
    else if (k === 's' || k === 'S') window.open('presenter.html', 'compass-presenter', 'width=1200,height=800');
    else if (k === 'l' || k === 'L') fallback();
    else if (k === 'n' || k === 'N') { $('notebox').hidden = !$('notebox').hidden; note(); }
    else if (k === 'v' || k === 'V') { const b = document.body; b.dataset.look = b.dataset.look === 'farbe' ? 'klassisch' : 'farbe'; const u = new URL(location); u.searchParams.set('look', b.dataset.look); history.replaceState(null, '', u); toast(b.dataset.look === 'farbe' ? 'Look: Farbe' : 'Look: Klassisch'); }
    else if (k === 't' || k === 'T') { D.t0 = Date.now(); toast('Timer restarted'); broadcast(); }
  });
  let idle;
  addEventListener('mousemove', () => { document.body.classList.remove('hide-cursor'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('hide-cursor'), 1800); });
  addEventListener('resize', fit);

  D.start = async (slides) => {
    D.slides = slides;
    fit();
    await document.fonts.ready;
    try {
      const { src } = await (await fetch('api/logo')).json();
      if (src) {
        const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
        if (img && img.naturalWidth) D.logo = { src, ratio: img.naturalWidth / img.naturalHeight };
      }
    } catch (e) { /* opened without the server: no logo */ }
    if (!D.logo) {   // no server (file or hosted copy): the logo straight from img/
      const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'img/hsg-logo.png'; });
      if (img && img.naturalWidth) D.logo = { src: 'img/hsg-logo.png', ratio: img.naturalWidth / img.naturalHeight };
    }
    await loadRecorded();
    const m = location.hash.match(/^#(\d+)\.(\d+)$/);
    if (m) await render(Math.min(Number(m[1]) - 1, slides.length - 1), Number(m[2]), false);
    else await render(0, 0, !SHOT && !MIRROR);
    document.body.dataset.ready = '1';
    if (MIRROR && chan) chan.postMessage({ type: 'hello' });
  };
})();
