// Screenshot every slide and step, and play the whole talk once with real keypresses,
// failing on any console error. Needs Node and Playwright (dev check, not needed to present).
//   node tools/shoot.js http://127.0.0.1:8793 out-dir [scale]
const { chromium } = require('playwright');
(async () => {
  const [base, out, scale] = [process.argv[2], process.argv[3] || 'shots', Number(process.argv[4] || 1)];
  require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: scale });
  const errs = [];
  p.on('console', (m) => { if (['error', 'assert'].includes(m.type()) || /Assertion failed/.test(m.text())) errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${base}/deck.html?mode=practice&shot`);
  await p.waitForFunction(() => document.body.dataset.ready === '1');
  const steps = await p.evaluate(() => TALK.slides.map((s) => s.steps.length));
  // 1. every state, rendered instantly (the way ← reaches it)
  for (let i = 0; i < steps.length; i++) for (let k = 0; k < steps[i]; k++) {
    await p.evaluate(([i, k]) => Deck.goto(i, k, false), [i, k]);
    await p.waitForTimeout(420);
    await p.screenshot({ path: `${out}/${String(i + 1).padStart(2, '0')}-${k}.png` });
  }
  // 2. the whole talk with →, animations played (every other press interrupts one)
  await p.evaluate(() => Deck.goto(0, 0, false));
  let presses = 0;
  const total = steps.reduce((a, b) => a + b, 0);
  for (let n = 0; n < total - 1; n++) {
    await p.keyboard.press('ArrowRight'); presses++;
    await p.waitForTimeout(n % 2 ? 250 : 2600);
    if (n % 2) { await p.keyboard.press('ArrowRight'); presses++; await p.waitForFunction(() => !Deck.busy, null, { timeout: 15000 }); }
    else await p.waitForFunction(() => !Deck.busy, null, { timeout: 15000 });
  }
  const end = await p.evaluate(() => [Deck.i, Deck.k]);
  console.log('presses', presses, 'ended at', end, 'errors', errs.length ? errs : 'none');
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
