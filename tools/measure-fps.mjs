// Frame rate of a page at a 4x slowed CPU, with the installed Microsoft Edge (no browser download).
// Usage: node tools/measure-fps.mjs <url> <W>x<H> <seconds> [--click "<text>"]... [--pointer]
// --click runs before the measure, exact name, as in tools/capture-flow.mjs.
// Prints: <page> <W>x<H> x4 CPU: <n> fps, worst frame <ms> ms; task <s> s, style <s> s, layout <s> s, script <s> s
// The figures only compare a before and an after on this machine; the verdict is the phone (story-design-5).
import { chromium } from 'playwright-core';

const [url, size, seconds, ...rest] = process.argv.slice(2);
const [w, h] = (size ?? '').split('x').map(Number);
if (!url || !w || !h || !(Number(seconds) > 0)) {
  console.error('usage: node tools/measure-fps.mjs <url> <W>x<H> <seconds> [--click "<text>"]... [--pointer]');
  process.exit(1);
}
const clicks = [];
let pointer = false;
for (let i = 0; i < rest.length; i++) {
  if (rest[i] === '--click') clicks.push(rest[++i]);
  else if (rest[i] === '--pointer') pointer = true;
  else { console.error(`measure-fps: unknown argument ${rest[i]}`); process.exit(1); }
}

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  const cdp = await page.context().newCDPSession(page);
  await page.goto(url, { waitUntil: 'networkidle' });
  for (const text of clicks) {
    let target = page.getByRole('button', { name: text, exact: true });
    if (!(await target.count())) target = page.getByRole('link', { name: text, exact: true });
    if (!(await target.count())) target = page.getByText(text, { exact: true });
    if (!(await target.count())) { console.error(`measure-fps: nothing to click named "${text}"`); process.exit(1); }
    await target.first().click();
  }
  await page.waitForTimeout(1500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Performance.enable');
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const before = await metrics();
  // --pointer: the mouse circles the screen during the measure (parallax)
  let moving = pointer;
  const mover = (async () => {
    for (let a = 0; moving; a += 0.15) {
      await page.mouse.move(w / 2 + Math.cos(a) * w * 0.4, h / 2 + Math.sin(a) * h * 0.4);
      await page.waitForTimeout(30);
    }
  })();
  // count requestAnimationFrame ticks; worst = the longest gap between two ticks
  const r = await page.evaluate(ms => new Promise(done => {
    let n = 0, worst = 0;
    const t0 = performance.now();
    let prev = t0;
    const tick = now => {
      n++; worst = Math.max(worst, now - prev); prev = now;
      if (now - t0 < ms) requestAnimationFrame(tick); else done({ n, elapsed: now - t0, worst });
    };
    requestAnimationFrame(tick);
  }), Number(seconds) * 1000);
  moving = false;
  await mover;
  const after = await metrics();
  const d = k => (after[k] - before[k]).toFixed(2);
  const name = new URL(url).pathname.split('/').filter(Boolean).pop() ?? '/';
  console.log(`${name} ${w}x${h} x4 CPU: ${(r.n / r.elapsed * 1000).toFixed(1)} fps, worst frame ${r.worst.toFixed(0)} ms; task ${d('TaskDuration')} s, style ${d('RecalcStyleDuration')} s, layout ${d('LayoutDuration')} s, script ${d('ScriptDuration')} s`);
} finally {
  await browser.close();
}
