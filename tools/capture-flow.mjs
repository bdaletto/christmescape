// Capture a game state reached by clicks and typing, with the installed Microsoft Edge (no browser download).
// Usage: node tools/capture-flow.mjs <url> <out.png> [--size WxH] [--click "<text>"]... [--type "<text>"]...
//          [--reload]... [--wait <ms>] [--reduced-motion]
// --click, --type and --reload run in the order of the command line; --wait applies before the screenshot,
// and before each --reload (to let the page save), which reloads the page in the same browser context (storage kept).
// Exit 1 when a --click finds nothing named exactly that way, or a --type finds no field.
import { chromium } from 'playwright-core';

const [url, out, ...rest] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: node tools/capture-flow.mjs <url> <out.png> [--size WxH] [--click "<text>"]... [--type "<text>"]... [--reload]... [--wait <ms>] [--reduced-motion]');
  process.exit(1);
}
let width = 1440, height = 900, wait = 500, reducedMotion = 'no-preference';
const steps = [];
for (let i = 0; i < rest.length; i++) {
  const arg = rest[i];
  if (arg === '--size') [width, height] = rest[++i].split('x').map(Number);
  else if (arg === '--wait') wait = Number(rest[++i]);
  else if (arg === '--reduced-motion') reducedMotion = 'reduce';
  else if (arg === '--click' || arg === '--type') steps.push([arg, rest[++i]]);
  else if (arg === '--reload') steps.push([arg]);
  else { console.error(`capture-flow: unknown argument ${arg}`); process.exit(1); }
}

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const [kind, text] of steps) {
    if (kind === '--reload') {
      await page.waitForTimeout(wait);
      await page.reload({ waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
    } else if (kind === '--click') {
      // a click on the puzzle skips the arrival in the room first (game-engine-10); capture it with --wait alone
      const arrival = page.locator('.arrival');
      if (await arrival.count()) await arrival.click();
      // exact: the whole name, case included ("coincé" must not click the title)
      let target = page.getByRole('button', { name: text, exact: true });
      if (!(await target.count())) target = page.getByRole('link', { name: text, exact: true });
      if (!(await target.count())) target = page.getByText(text, { exact: true });
      if (!(await target.count())) {
        console.error(`capture-flow: nothing to click named "${text}"`);
        process.exitCode = 1;
        break;
      }
      await target.first().click();
    } else {
      const focused = await page.evaluate(() => document.activeElement?.matches('input, textarea') ?? false);
      if (focused) await page.keyboard.type(text);
      else if (await page.locator('input').count()) await page.locator('input').first().fill(text);
      else {
        console.error(`capture-flow: no field to type "${text}"`);
        process.exitCode = 1;
        break;
      }
    }
  }
  if (!process.exitCode) {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: out });
    console.log(`capture-flow: ${out} (${width}x${height})`);
  }
} finally {
  await browser.close();
}
