'use strict';
// The deck engine. One 1600 x 900 stage, scaled to the screen. Every slide is HTML (+ inline SVG).
// Each press of → plays one step: the elements marked data-f="k" appear, in page order, each with its
// own animation (data-a). While a step is still playing, → finishes it at once. ← rebuilds the slide
// and replays the earlier steps instantly, so every state can be reached. The presenter window
// (presenter.html) follows over a BroadcastChannel and can drive the deck.
(() => {
  const params = new URLSearchParams(location.search);
  const SHOT = params.has('shot');          // export: no chrome animation, no toasts
  const MIRROR = params.has('mirror');      // the small copy inside the presenter view
  const EASE = 'cubic-bezier(.22,.8,.24,1)';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('cc-talk') : null;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ------------------------------------------------------------------ animation kit
  const running = new Set(), waits = new Set();
  const A = { fast: false };
  A.on = () => !(A.fast || reduced || SHOT);
  A.sleep = (ms) => !A.on() ? Promise.resolve() : new Promise((res) => {
    const w = { res }; w.t = setTimeout(() => { waits.delete(w); res(); }, ms); waits.add(w);
  });
  A.anim = (el, frames, o = {}) => {
    const end = frames[frames.length - 1];
    if (!A.on()) { for (const [k, v] of Object.entries(end)) if (k !== 'offset' && k !== 'easing') el.style[k] = v; return Promise.resolve(); }
    const a = el.animate(frames, { duration: 600, easing: EASE, fill: 'both', ...o });
    running.add(a);
    return a.finished.then(() => { try { a.commitStyles(); } catch (e) { /* gone */ } a.cancel(); running.delete(a); }, () => running.delete(a));
  };
  A.finish = () => {
    A.fast = true;
    for (const a of [...running]) { try { a.finish(); } catch (e) { /* idle */ } }
    for (const w of [...waits]) { clearTimeout(w.t); w.res(); }
    waits.clear();
  };
  A.count = (el, to, ms = 1100) => {
    const dec = Number(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const fmt = (v) => pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (!A.on()) { el.textContent = fmt(to); return Promise.resolve(); }
    const from = Number(el.dataset.from || 0), t0 = performance.now();
    return new Promise((res) => {
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3;
        if (!A.on()) { el.textContent = fmt(to); return res(); }
        el.textContent = fmt(from + (to - from) * e);
        k < 1 ? requestAnimationFrame(tick) : res();
      };
      requestAnimationFrame(tick);
    });
  };
  A.type = async (el, text, cps = 40) => {
    if (!A.on()) { el.textContent = text; return; }
    for (let i = 1; i <= text.length; i++) { if (!A.on()) { el.textContent = text; return; } el.textContent = text.slice(0, i); await A.sleep(1000 / cps); }
  };

  // How each kind of element enters. Elements start hidden (prime), then play (play).
  function prime(el) {
    const a = el.dataset.a || 'rise';
    if (a === 'draw') for (const p of paths(el)) { const L = p.getTotalLength(); p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; }
    else if (a === 'grow') el.style.transform = 'scaleX(0)';
    else if (a === 'growy') el.style.transform = 'scaleY(0)';
    else if (a === 'count') el.textContent = (el.dataset.pre || '') + (el.dataset.from || '0') + (el.dataset.suf || '');
    else if (a === 'type') el.textContent = '';
    else if (a === 'none') { /* custom: the slide's own step() handles it */ }
    else el.style.opacity = 0;
  }
  function paths(el) { return el.matches('path,line,polyline,circle,rect,ellipse') ? [el] : $$('path,line,polyline', el); }
  function play(el) {
    const a = el.dataset.a || 'rise', ms = Number(el.dataset.ms || 0) || undefined;
    if (a === 'draw') return Promise.all(paths(el).map((p) => {
      const L = p.getTotalLength();
      return A.anim(p, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: ms || 900 }).then(() => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; });
    }));
    if (a === 'grow') return A.anim(el, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms || 900 });
    if (a === 'growy') return A.anim(el, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: ms || 800 });
    if (a === 'count') return A.count(el, Number(el.dataset.to), ms || 1200);
    if (a === 'type') return A.type(el, el.dataset.text, Number(el.dataset.cps || 40));
    if (a === 'fade') return A.anim(el, [{ opacity: 0 }, { opacity: el.dataset.op || 1 }], { duration: ms || 500 });
    if (a === 'pop') return A.anim(el, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: ms || 520, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    if (a === 'left') return A.anim(el, [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'translateX(0)' }], { duration: ms || 700 });
    if (a === 'blur') return A.anim(el, [{ opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: ms || 900 });
    if (a === 'none') return Promise.resolve();
    return A.anim(el, [{ opacity: 0, transform: `translateY(${el.dataset.dy || 26}px)` }, { opacity: 1, transform: 'translateY(0)' }], { duration: ms || 700 });
  }
  async function reveal(root, k) {
    const els = $$(`[data-f="${k}"]`, root);
    if (A.on()) els.forEach(prime);
    const ps = [];
    for (const el of els) {
      const p = play(el); ps.push(p);
      if (el.dataset.wait !== undefined) await p;
      await A.sleep(Number(el.dataset.gap ?? 110));
    }
    await Promise.all(ps);
  }

  // ------------------------------------------------------------------ the deck
  const D = { i: 0, k: 0, t0: null, busy: false, A, reveal, $, $$ };
  window.Deck = D;
  const stage = $('#stage');
  let gen = 0;

  function fit() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  }

  function chrome(sec, i) {
    const t = TALK.slides[i], n = TALK.slides.filter((s) => !s.backup).length;
    const sp = t.backup ? 'Backup' : (TALK.speakers[t.steps[0].sp] || '');
    sec.insertAdjacentHTML('beforeend', `
      <header class="chrome">
        <div class="brand">${D.mark(30)}<span>Crowdfund Compass</span></div>
        <div class="sect">${t.section || ''}</div>
      </header>
      <footer class="chrome">
        <span>Group 11 · Business Analytics &amp; Data Science Applications · HSG</span>
        <span class="who">${sp}</span>
        <span class="num">${t.backup ? 'B' + (i - n + 1) : String(i + 1).padStart(2, '0') + ' / ' + n}</span>
      </footer>
      <div class="progress"><i style="width:${t.backup ? 100 : (i + 1) / n * 100}%"></i></div>`);
  }

  function build(i) {
    const def = SLIDES[TALK.slides[i].id];
    const sec = document.createElement('section');
    sec.className = 'slide' + (def.cls ? ' ' + def.cls : '');
    sec.innerHTML = `<div class="body">${def.html()}</div>`;
    if (!def.bare) chrome(sec, i);
    $$('[data-f]', sec).forEach((el) => { if (el.dataset.f !== '0') el.style.opacity = el.dataset.a === 'none' ? '' : 0; });
    $$('[data-f]', sec).forEach((el) => { if (el.dataset.f !== '0' && ['grow', 'growy', 'count', 'type', 'draw'].includes(el.dataset.a || '')) { el.style.opacity = ''; prime(el); } });
    const inst = (def.init && def.init(sec, D)) || {};
    sec._step = async (k) => { await reveal(sec, k); if (inst.step) await inst.step(k); };
    return sec;
  }

  async function go(i, k, animate) {
    const my = ++gen;
    A.finish(); A.fast = false;
    i = Math.max(0, Math.min(TALK.slides.length - 1, i));
    const max = TALK.slides[i].steps.length - 1;
    k = Math.max(0, Math.min(max, k));
    const old = $('.slide.on', stage);
    if (animate && old && D.i === i && k === D.k + 1) {          // next step of the slide on screen
      D.k = k; D.busy = true; send();
      try { await old._step(k); } catch (e) { console.error(e); }
      if (my !== gen) return;
      D.busy = false; A.fast = false; mark(); send(); return;
    }
    const sec = build(i);
    stage.appendChild(sec);
    D.i = i; D.k = k;
    // replay earlier steps instantly, then play the last one (if moving forward onto a new slide, k = 0)
    A.fast = true;
    for (let s = 0; s < k; s++) { try { await sec._step(s); } catch (e) { console.error(e); } }
    A.fast = !animate;
    if (old) { old.classList.remove('on'); old.classList.add('off'); setTimeout(() => old.remove(), 700); }
    requestAnimationFrame(() => sec.classList.add('on'));
    D.busy = true; send();
    try { await sec._step(k); } catch (e) { console.error(e); }
    if (my !== gen) return;
    A.fast = false; D.busy = false; mark(); send();
  }
  function mark() { if (!MIRROR) history.replaceState(null, '', `${location.search}#${D.i + 1}.${D.k}`); }

  function next() {
    if (D.t0 === null && !MIRROR) D.t0 = Date.now();
    if (D.busy) { A.finish(); return; }
    if (D.k < TALK.slides[D.i].steps.length - 1) go(D.i, D.k + 1, true);
    else if (D.i < TALK.slides.length - 1) go(D.i + 1, 0, true);
  }
  function prev() {
    if (D.k > 0) go(D.i, D.k - 1, false);
    else if (D.i > 0) go(D.i - 1, TALK.slides[D.i - 1].steps.length - 1, false);
  }
  D.next = next; D.prev = prev; D.go = go;

  function send() { if (chan && !MIRROR) chan.postMessage({ type: 'state', i: D.i, k: D.k, busy: D.busy, t0: D.t0, look: document.body.dataset.look }); }
  function toast(s) {
    if (SHOT) return;
    const t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(t._t); t._t = setTimeout(() => (t.hidden = true), 1400);
  }
  function look(v) { document.body.dataset.look = v; try { localStorage.setItem('cc-look', v); } catch (e) { /* private mode */ } send(); }

  if (chan) chan.onmessage = ({ data }) => {
    if (MIRROR) { if (data.type === 'state') { if (data.look) document.body.dataset.look = data.look; if (data.i !== D.i || data.k !== D.k) go(data.i, data.k, false); } return; }
    if (data.type === 'hello') send();
    if (data.type === 'cmd') ({ next, prev, finish: A.finish, timer: () => { D.t0 = Date.now(); send(); }, look: () => look(document.body.dataset.look === 'day' ? 'night' : 'day'),
      first: () => go(0, 0, false), goto: () => go(data.i, 0, false) })[data.cmd]?.();
  };

  addEventListener('keydown', (e) => {
    if (MIRROR || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, 0, false);
    else if (k === 'End') go(TALK.slides.length - 1, 0, false);
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (k === 's' || k === 'S') { window.open('presenter.html', 'cc-presenter', 'width=1280,height=800'); }
    else if (k === 'v' || k === 'V') { look(document.body.dataset.look === 'day' ? 'night' : 'day'); toast(document.body.dataset.look === 'day' ? 'Day look' : 'Night look'); }
    else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('black');
    else if (k === 'l' || k === 'L') A.finish();
    else if (k === 't' || k === 'T') { D.t0 = Date.now(); send(); toast('Timer restarted'); }
    else if (/^[0-9]$/.test(k)) { const n = Number(k) || 10; go(n - 1, 0, false); }
  });
  stage.addEventListener('click', (e) => { if (!MIRROR && !e.target.closest('button,a,input,.live')) next(); });
  addEventListener('resize', fit);

  D.start = () => {
    let lk = params.get('look'); try { lk = lk || localStorage.getItem('cc-look'); } catch (e) { /* private mode */ }
    document.body.dataset.look = lk === 'day' ? 'day' : 'night';
    if (MIRROR) document.body.classList.add('mirror');
    if (SHOT) document.body.classList.add('shot');
    fit();
    const m = /^#(\d+)\.(\d+)$/.exec(location.hash);
    const s = params.get('s'), k = params.get('k');
    if (s) go(Number(s) - 1, Number(k ?? 99), false);
    else if (m) go(Number(m[1]) - 1, Number(m[2]), false);
    else go(0, 0, true);
    send();
  };
})();
