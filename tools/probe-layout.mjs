// Measure a puzzle screen at several window sizes, with the installed Microsoft Edge (no browser download).
// Usage: node tools/probe-layout.mjs <url> [--done N [--solved]] [--final 1|2|3|4] [--sizes 1280x720,...] [--out temp/probe]
// --done 4 measures the duel's board, past The Devil's lines, the rules already seen.
// --done N writes the save { v: 1, done: N, hints: {} } before the page loads, then taps "Reprendre la mission":
// the probe lands on puzzle N + 1 without any answer (--done 0: the first visit's buttons instead); never with ?reset=1 in the url, which clears that save. Without it, the probe measures the screen the url opens on.
// --solved (with --done N, N >= 1) adds solved: true to the save: the probe lands on the solved screen of step N.
// --final T (alone) saves the five steps done and goes on to time T of the final screen: 1 Doudou speaks, 2 the gift,
// 3 Pipoune answers, 4 the end.
// One line per size: page and panel overflow (scrollHeight - clientHeight), the box of the first
// [data-probe="interactive"] element, the smallest font size in the panel; and a capture <out>-<w>x<h>.png.
// Exit 1 with a line "DÉFILEMENT <size>" when the page or the panel scrolls at a computer size (width >= 900).
import { chromium } from 'playwright-core';

const SIZES = '1280x720,1366x650,1536x730,1440x900,1920x960,412x915'; // the five computers, then Pipoune's Pixel Pro
const [url, ...rest] = process.argv.slice(2);
if (!url) {
  console.error('usage: node tools/probe-layout.mjs <url> [--done N [--solved]] [--final 1|2|3|4] [--sizes 1280x720,...] [--out temp/probe]');
  process.exit(1);
}
let done, solved = false, final, sizes = SIZES, out = 'temp/probe';
for (let i = 0; i < rest.length; i++) {
  const arg = rest[i];
  if (arg === '--done') done = Number(rest[++i]);
  else if (arg === '--solved') solved = true;
  else if (arg === '--final') final = Number(rest[++i]);
  else if (arg === '--sizes') sizes = rest[++i];
  else if (arg === '--out') out = rest[++i];
  else { console.error(`probe-layout: unknown argument ${arg}`); process.exit(1); }
}
if (done !== undefined && !(Number.isInteger(done) && done >= 0)) {
  console.error('probe-layout: --done takes a whole number of steps done');
  process.exit(1);
}
if (solved && !(done >= 1)) {
  console.error('probe-layout: --solved needs --done N with N >= 1');
  process.exit(1);
}
if (final !== undefined) {
  if (![1, 2, 3, 4].includes(final) || done !== undefined || solved) {
    console.error('probe-layout: --final takes 1, 2, 3 or 4, without --done nor --solved');
    process.exit(1);
  }
  done = 5; // the five steps done: the resume opens the final screen
}
// what the final screen shows at each time
const FINAL_AT = { 1: '.final-band', 2: '.reveal:not(.small)', 3: '.reveal.small', 4: '.the-end' };

const browser = await chromium.launch({ channel: 'msedge' });
try {
  for (const size of sizes.split(',')) {
    const [width, height] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    if (done !== undefined) {
      await page.addInitScript(save => {
        // once: the page saves its own progress afterwards, a reload must not reset it
        if (!sessionStorage.getItem('probe-seeded')) {
          localStorage.setItem('christmescape.progress', JSON.stringify(save));
          sessionStorage.setItem('probe-seeded', '1');
        }
      }, solved ? { v: 1, done, hints: {}, solved: true } : done === 4 ? { v: 1, done, hints: {}, rules: true } : { v: 1, done, hints: {} });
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
    // the duel (--done 4): The Devil's lines first, then the board, measured as Pipoune plays it (game-engine-13)
    if (done === 4 && !solved) {
      await page.locator('.vn').waitFor({ timeout: 5000 });
      // at most 50 taps (5 s): a few for each line is enough
      let taps = 0;
      for (; taps < 50 && !(await page.locator('.panel').count()); taps++) {
        const next = page.getByRole('button', { name: 'Continuer', exact: true });
        if (await next.count()) await next.click();
        else await page.locator('.vn').click();
        await page.waitForTimeout(100);
      }
      if (!(await page.locator('.panel').count())) {
        console.error(`probe-layout: no board after The Devil's lines at ${size}`);
        process.exitCode = 1;
        await page.close();
        break;
      }
    }
    // the final screen: each time ends on "Continuer" (a dialogue shows it on its last line, a tap shows the next line)
    for (let time = 1; final !== undefined && time < final; time++) {
      await page.locator(FINAL_AT[time]).waitFor({ timeout: 5000 });
      const next = page.getByRole('button', { name: 'Continuer', exact: true });
      while (!(await next.count())) {
        await page.locator('.vn').click();
        await page.waitForTimeout(100);
      }
      await next.click();
    }
    if (final !== undefined) await page.locator(FINAL_AT[final]).waitFor({ timeout: 5000 });
    // the screen to measure: the puzzle's panel, The Devil's dialogue at step 5, a solved screen's or the final screen's
    await page.locator('.panel, .vn, .reveal, .the-end').first().waitFor({ timeout: 5000 });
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
        wide: doc.scrollWidth - doc.clientWidth,
        page: doc.scrollHeight - doc.clientHeight,
        panel: panel ? panel.scrollHeight - panel.clientHeight : null,
        box: box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'aucun',
        text: Number.isFinite(text) ? text.toFixed(1) : 'aucun',
      };
    });
    console.log(`${size} page=${m.page} panneau=${m.panel ?? 'aucun'} interactif=${m.box} texte=${m.text}`);
    // a page wider than the window: a phone zooms the whole screen out (game-engine-13, T6)
    if (m.wide > 0) {
      console.log(`DÉBORDEMENT ${size} ${m.wide} px`);
      process.exitCode = 1;
    }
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
