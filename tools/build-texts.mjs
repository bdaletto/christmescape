// Scenario texts for the game: docs/scenario.md -> src/content/texts.json ({ id: text }, sorted by id).
// Same line pattern as tools/check-mockups.mjs. Run by the npm predev, prebuild and pretest scripts.
// Usage: node tools/build-texts.mjs   (exit 1 when no text is found or an id comes twice)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenario = fs.readFileSync(path.join(repo, 'docs/scenario.md'), 'utf8');
const texts = {};
for (const m of scenario.matchAll(/^\| `([a-z0-9.-]+)` \| (.*) \|$/gm)) {
  if (m[1] in texts) {
    console.error(`build-texts: duplicate id ${m[1]}`);
    process.exit(1);
  }
  texts[m[1]] = m[2];
}
const ids = Object.keys(texts).sort();
if (!ids.length) {
  console.error('build-texts: no text found in docs/scenario.md');
  process.exit(1);
}
const out = path.join(repo, 'src/content/texts.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(Object.fromEntries(ids.map(id => [id, texts[id]])), null, 2) + '\n', 'utf8');
console.log(`build-texts: ${ids.length} texts written to src/content/texts.json`);
