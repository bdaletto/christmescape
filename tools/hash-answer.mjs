// The fingerprint of an answer, as the game stores it (src/game/answer.ts, read by Node's type stripping).
// Usage: node tools/hash-answer.mjs <stepId|rescue> "<answer>"
import { hashAnswer } from '../src/game/answer.ts';

const [scope, answer] = process.argv.slice(2);
if (!scope || answer === undefined) {
  console.error('usage: node tools/hash-answer.mjs <stepId|rescue> "<answer>"');
  process.exit(1);
}
console.log(await hashAnswer(scope, answer));
