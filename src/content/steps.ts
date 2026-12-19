import type { StepContent } from '../game/types.ts'
import { puzzleTypes } from '../puzzles/index.ts'

// Test puzzles, replaced by the real ones at the integration (Feature-3-puzzles).
// answerHashes: node tools/hash-answer.mjs step<n> "<answer>"
const testStep = (n: number, answerHash: string, drawing?: string): StepContent => ({
  id: `step${n}` as StepContent['id'],
  // non-breaking spaces before ":" and inside « »: the prompt does not go through t() (game-engine-4 T7)
  puzzle: { type: 'text', config: { prompt: `Énigme de test ${n} : la réponse est « test ».`, drawing } },
  answerHashes: [answerHash],
  hints: [1, 2, 3].map(h => `Indice de test ${h} de l'énigme ${n}.`),
})

export const steps: StepContent[] = [
  testStep(1, 'ac406546c545c0e2c9bc4a7ebb35fb5b4298fe9232fdb14c992de7593176847b', 'train'),
  testStep(2, 'da79bdd424f89d137775601d66c7fa3c11a6e8a8ea930d82d6d04d663adba5be', 'scales'),
  // riddle 3: the balance calls check('proved') only when its two weighings leave a single wheel (puzzles-3)
  {
    id: 'step3',
    puzzle: {
      type: 'balance',
      config: {
        prompt:
          'Pose des meules sur les plateaux, et fais tes deux pesées. Après ça, la balance se bloque, et tu dois désigner ta réponse. Attention, The Devil ne te croira que si tes pesées permettent de prouver quelle est la meule creuse.',
      },
    },
    answerHashes: ['e56fadc7f03ee61c67bfc2ca464712d88d4af2c31a51b1eaf75e3d14e7d5119f'],
    hints: [
      'Quatre contre quatre ? Tu gâches une pesée. Même moi je ne ferais pas ça, et je dors seize heures par jour.',
      'Imagine qu\'il n\'y ait que trois meules. Une sur chaque plateau : si un plateau remonte, la creuse est dessus ; si la balance reste droite, c\'est celle restée sur l\'étagère. Une seule pesée suffit.',
      'Fais des groupes de trois : trois sur chaque plateau, deux sur l\'étagère. Quoi qu\'il arrive, il t\'en restera trois au plus… et avec trois, tu sais déjà faire.',
    ],
  },
  // Riddle 4, the cellar's pipes (puzzles-4): one letter, A, B or C, whose fingerprint only is written here.
  {
    id: 'step4',
    puzzle: {
      type: 'maze',
      config: {
        prompt: 'Relie chaque vanne à sa sortie : A à A′, B à B′, C à C′. Deux liaisons ne partagent jamais un tuyau ni une jonction ; elles peuvent se croiser là où un tuyau enjambe l\'autre. Une seule passe par le toit : laquelle ? Colorie au doigt pour essayer, puis touche ta réponse.',
      },
    },
    answerHashes: ['338557bf6ab5488ea3c527b84e829cd01b7492c12ab162b2da4beca967cce9da'],
    hints: [
      'Mrrr… A n\'a qu\'une sortie : elle grimpe le long du mur de droite jusqu\'à mi-hauteur. Et C, elle, part vers la gauche, pas vers le haut.',
      'B′ s\'atteint par la droite, en passant sur un pont. C′, elle, s\'atteint par le haut, miaou.',
      'C ne passe pas par le toit : elle remonte la colonne de gauche par deux ponts, traverse presque tout en haut du plan, puis redescend sur C′. Avec elle en place, il ne reste plus qu\'un chemin à chacune des deux autres.',
    ],
  },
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
