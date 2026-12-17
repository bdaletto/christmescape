import type { StepContent } from '../game/types.ts'
import { puzzleTypes } from '../puzzles/index.ts'

// Test puzzles, replaced by the real ones at the integration (Feature-3-puzzles).
// answerHashes: node tools/hash-answer.mjs step<n> "<answer>"
const testStep = (n: number, answerHash: string): StepContent => ({
  id: `step${n}` as StepContent['id'],
  // non-breaking spaces before ":" and inside « »: the prompt does not go through t() (game-engine-4 T7)
  puzzle: { type: 'text', config: { prompt: `Énigme de test ${n} : la réponse est « test ».` } },
  answerHashes: [answerHash],
  hints: [1, 2, 3].map(h => `Indice de test ${h} de l'énigme ${n}.`),
})

export const steps: StepContent[] = [
  testStep(1, 'ac406546c545c0e2c9bc4a7ebb35fb5b4298fe9232fdb14c992de7593176847b'),
  testStep(2, 'da79bdd424f89d137775601d66c7fa3c11a6e8a8ea930d82d6d04d663adba5be'),
  testStep(3, 'e7224c30883e9f7fb3b6f4f0289a9053a75f950b4eeae3a4129b8699c1f85004'),
  testStep(4, 'c66199ed42e3c72f87fd9dcf8e31379dd7d260d8df486860a26228563ddbbf07'),
  testStep(5, '313ca6d06a4b32360f7eba0ad25a43f0baca8681654579573da4a0017b63269e'),
]

// Benjamin's rescue code, known to him only: it solves the current step like its answer (plan B of the day).
// node tools/hash-answer.mjs rescue "<code>"; undefined: no rescue code, no "J'ai un code" link.
export const rescueHash: string | undefined = '57d60cd4e64f6fdccff7341752582f3838aba770297bb3ae79dff0f75ee274de'

/** Throws `steps: <what is wrong>` when the content does not fit: the game then does not start. */
export function validateSteps(list: StepContent[]): void {
  const fail = (what: string): never => { throw new Error(`steps: ${what}`) }
  if (list.length !== 5) fail(`5 steps expected, got ${list.length}`)
  list.forEach((step, i) => {
    if (step.id !== `step${i + 1}`) fail(`step ${i + 1} has id ${step.id}, step${i + 1} expected`)
    const { answerHashes, hints, puzzle } = step
    if (answerHashes.length < 1 || answerHashes.length > 5) fail(`${step.id} needs 1 to 5 answer hashes`)
    if (!answerHashes.every(h => /^[0-9a-f]{64}$/.test(h))) fail(`${step.id} has an answer hash that is not 64 hex digits`)
    if (hints.length > 3) fail(`${step.id} has ${hints.length} hints, 3 at most`)
    const type = puzzleTypes[puzzle.type]
    if (!type) fail(`${step.id} has an unknown puzzle type ${puzzle.type}`)
    try {
      type.parse(puzzle.config)
    } catch (e) {
      fail(`${step.id}: ${(e as Error).message}`)
    }
  })
}

validateSteps(steps)
