// Mock-up contract check (story-design-3 T10, versioned by story-design-4 T4):
// every data-text-id shows its text from docs/scenario.md, and values come from the tokens.
// Hex colours are allowed only in the --decor-* variables of scene.css (the drawn scene's palette).
// The game's sources in src/ follow the same colour and font rules (game-engine-2).
// Usage: node tools/check-mockups.mjs   (exit 1 on any problem)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenario = fs.readFileSync(path.join(repo, 'docs/scenario.md'), 'utf8');
const texts = {};
for (const m of scenario.matchAll(/^\| `([a-z0-9.-]+)` \| (.*) \|$/gm)) texts[m[1]] = m[2];
const dir = path.join(repo, 'design/mockups');
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
const problems = [];
let checked = 0;
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
for (const f of ['home.html', 'puzzle.html', 'final.html']) {
  for (const m of read(f).matchAll(/<(\w+)([^>]*?)data-text-id="([^"]+)"([^>]*)>([^<]*)/g)) {
    const [, tag, a1, id, a2, inner] = m;
    const attrs = a1 + a2;
    checked++;
    if (!(id in texts)) { problems.push(`${f}: unknown id ${id}`); continue; }
    if (texts[id].includes('(à trancher)')) problems.push(`${f}: ${id} still (à trancher)`);
    // the shown text: inner text, else placeholder, else aria-label
    let shown = decode(inner);
    if (tag === 'input') shown = (attrs.match(/placeholder="([^"]*)"/) || [])[1];
    else if (id === 'final.image-alt') shown = (attrs.match(/aria-label="([^"]*)"/) || [])[1];
    let want = texts[id].replace('{n}', '1').replace('{total}', '5');
    if (id === 'ui.progress') want = want.replace('{done}', shown?.match(/: (\d) sur/)?.[1] ?? '?');
    if (shown !== want) problems.push(`${f}: ${id} shows "${shown}" instead of "${want}"`);
  }
}
const withoutDecor = src => src.replace(/--decor-[\w-]+\s*:\s*#[0-9a-fA-F]{3,8}\s*;/g, '');
// The game (game-engine-2): every .css, .ts and .tsx of src/, same rule; src/content/texts.json is generated, not read.
const gameFiles = fs.readdirSync(path.join(repo, 'src'), { recursive: true })
  .map(f => path.join('src', f).replace(/\\/g, '/'))
  .filter(f => /\.(css|ts|tsx)$/.test(f))
  .sort();
const sources = [
  ['mockups.css', read('mockups.css')],
  ['scene.css', withoutDecor(read('scene.css'))],
  ['scene.js', read('scene.js')],
  ['ui.js', read('ui.js')],
  ['html', ['index.html', 'home.html', 'puzzle.html', 'final.html'].map(read).join('\n')],
  ...gameFiles.map(f => {
    const src = fs.readFileSync(path.join(repo, f), 'utf8');
    return [f, f === 'src/scene/scene.css' ? withoutDecor(src) : src];
  }),
];
const keywords = ['transparent', 'inherit', 'none', 'currentColor', '0'];
for (const [where, src] of sources) {
  for (const m of src.matchAll(/#[0-9a-fA-F]{3,8}\b(?![\w-])/g)) {
    if (/['"]#\d['"]|'#' \+/.test(src.slice(m.index - 2, m.index + 6))) continue; // URL hash, not a colour
    problems.push(`${where}: hex colour ${m[0]}`);
  }
  // CSS properties, and their JavaScript names (style objects, canvas), set with ':' or '='
  for (const m of src.matchAll(/(?<![-\w])(color|background|background-color|fill|stroke|font-family|font-size|fontFamily|fontSize|backgroundColor|fillStyle|strokeStyle)\s*[:=][^\S\n]*([^;}"`\n]+)/g)) {
    const v = m[2].trim();
    // a JavaScript property set from a variable (ctx.fillStyle = colour) holds no literal value
    if (/^[a-z]+[A-Z]/.test(m[1]) && /^[A-Za-z_$][\w$.]*$/.test(v)) continue;
    if (!v.includes('var(--') && !keywords.includes(v)) problems.push(`${where}: ${m[1]}: ${v}`);
  }
}
console.log(`${checked} text ids checked`);
console.log(`${gameFiles.length} game files checked`);
console.log(problems.length ? problems.join('\n') : 'ok: no problem found');
process.exitCode = problems.length ? 1 : 0;
