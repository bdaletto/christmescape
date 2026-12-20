// Measure a puzzle screen at several window sizes, with the installed Microsoft Edge (no browser download).
// Usage: node tools/probe-layout.mjs <url> [--done N] [--sizes 1280x720,...] [--out temp/probe]
// --done N writes the save { v: 1, done: N, hints: {} } before the page loads, then taps "Reprendre la mission":
// the probe lands on puzzle N + 1 without any answer (--done 0: the first visit's buttons instead); never with ?reset=1 in the url, which clears that save. Without it, the probe measures the screen the url opens on.
// One line per size: page and panel overflow (scrollHeight - clientHeight), the box of the first
// [data-probe="interactive"] element, the smallest font size in the panel; and a capture <out>-<w>x<h>.png.
// Exit 1 with a line "DÉFILEMENT <size>" when the page or the panel scrolls at a computer size (width >= 900).
import { chromium } from 'playwright-core';

const SIZES = '1280x720,1366x650,1536x730,1440x900,1920x960,412x915'; // the five computers, then Pipoune's Pixel Pro
const [url, ...rest] = process.argv.slice(2);
if (!url) {
  console.error('usage: node tools/probe-layout.mjs <url> [--done N] [--sizes 1280x720,...] [--out temp/probe]');
  process.exit(1);
}
let done, sizes = SIZES, out = 'temp/probe';
for (let i = 0; i < rest.length; i++) {
  const arg = rest[i];
  if (arg === '--done') done = Number(rest[++i]);
  else if (arg === '--sizes') sizes = rest[++i];
  else if (arg === '--out') out = rest[++i];
  else { console.error(`probe-layout: unknown argument ${arg}`); process.exit(1); }
}
if (done !== undefined && !(Number.isInteger(done) && done >= 0)) {
  console.error('probe-layout: --done takes a whole number of steps done');
  process.exit(1);
}

const browser = await chromium.launch({ channel: 'msedge' });
try {
  for (const size of sizes.split(',')) {
    const [width, height] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    if (done !== undefined) {
      await page.addInitScript(d => {
        // once: the page saves its own progress afterwards, a reload must not reset it
        if (!sessionStorage.getItem('probe-seeded')) {
          localStorage.setItem('christmescape.progress', JSON.stringify({ v: 1, done: d, hints: {} }));
          sessionStorage.setItem('probe-seeded', '1');
        }
      }, done);
    }
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (done === 0) {
      // a save with no step and no hint is a first visit (isFresh): the probe takes its path to puzzle 1
      for (const name of ['Sauver Doudou', /^Ouvrir l.enveloppe$/, 'Continuer']) {
        const button = page.getByRole('button', { name, exact: true });
        await button.waitFor({ timeout: 5000 });
        await button.click();
      }
    } else if (done !== undefined) {
      const resume = page.getByRole('button', { name: 'Reprendre la mission', exact: true });
      if (!(await resume.count())) {
        console.error(`probe-layout: no "Reprendre la mission" at ${size}`);
        process.exitCode = 1;
        await page.close();
        break;
      }
      await resume.click();
    }
    // the arrival in the room (game-engine-10) is skipped by a tap, as Pipoune can
    const arrival = page.locator('.arrival');
    if (await arrival.count()) await arrival.click();
    // the screen to measure: the puzzle's panel, or The Devil's dialogue at step 5
    await page.locator('.panel, .vn').first().waitFor({ timeout: 5000 });
    await page.waitForTimeout(800);
    const m = await page.evaluate(() => {
      const doc = document.scrollingElement ?? document.documentElement;
      const panel = document.querySelector('.panel');
      const box = document.querySelector('[data-probe="interactive"]')?.getBoundingClientRect();
      let text = Infinity;
      for (const el of panel ? panel.querySelectorAll('*') : []) {
        const own = [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
        if (own && el.getClientRects().length) text = Math.min(text, parseFloat(getComputedStyle(el).fontSize));
      }
      return {
        page: doc.scrollHeight - doc.clientHeight,
        panel: panel ? panel.scrollHeight - panel.clientHeight : null,
        box: box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'aucun',
        text: Number.isFinite(text) ? text.toFixed(1) : 'aucun',
      };
    });
    console.log(`${size} page=${m.page} panneau=${m.panel ?? 'aucun'} interactif=${m.box} texte=${m.text}`);
    if (width >= 900 && (m.page > 0 || m.panel > 0)) {
      console.log(`DÉFILEMENT ${size}`);
      process.exitCode = 1;
    }
    await page.screenshot({ path: `${out}-${size}.png` });
    await page.close();
  }
} finally {
  await browser.close();
}
