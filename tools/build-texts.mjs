// Scenario texts for the game: docs/scenario.md -> src/content/texts.json ({ id: text }, sorted by id),
// and its "Émotions des dialogues" table -> src/content/dialogues.json ({ line: { speaker, emotion, listener, listenerEmotion } }).
// Same line pattern as tools/check-mockups.mjs. Run by the npm predev, prebuild and pretest scripts.
// Usage: node tools/build-texts.mjs   (exit 1 when no text is found, an id comes twice, or a dialogue names an unknown character)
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

// "Émotions des dialogues": | réplique | parle | émotion | en face | émotion en face |, first column without backticks;
// a stage direction speaks "narration", with "-" in the three other columns
const characters = ['doudou', 'pipoune', 'mimoune', 'devil'];
const table = scenario.split(/^### Émotions des dialogues$/m)[1]?.split(/^#/m)[0] ?? '';
const dialogues = {};
for (const m of table.matchAll(/^\| ([a-z0-9.-]+) \| ([a-z-]+) \| ([a-z-]+) \| ([a-z-]+) \| ([a-z-]+) \|$/gm)) {
  const [, line, speaker, emotion, listener, listenerEmotion] = m;
  if (speaker === 'narration') {
    if ([emotion, listener, listenerEmotion].some(c => c !== '-')) {
      console.error(`build-texts: the narration line ${line} has no emotion nor listener ("-")`);
      process.exit(1);
    }
    dialogues[line] = { speaker };
    continue;
  }
  for (const who of [speaker, listener]) {
    if (!characters.includes(who)) {
      console.error(`build-texts: unknown character ${who} in dialogue ${line}`);
      process.exit(1);
    }
  }
  dialogues[line] = { speaker, emotion, listener, listenerEmotion };
}
fs.writeFileSync(path.join(repo, 'src/content/dialogues.json'), JSON.stringify(dialogues, null, 2) + '\n', 'utf8');
console.log(`build-texts: ${Object.keys(dialogues).length} dialogue styles written to src/content/dialogues.json`);
