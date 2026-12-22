import type { StepContent } from '../game/types.ts'
import { puzzleTypes } from '../puzzles/index.ts'

// answerHashes: node tools/hash-answer.mjs step<n> "<answer>"
export const steps: StepContent[] = [
  // Riddle 1, the attic's little train (puzzles-2): the fingerprints of its 5 normalized forms only.
  {
    id: 'step1',
    puzzle: {
      type: 'text',
      config: {
        prompt: 'Le petit train de The Devil mesure 100 m à l\'échelle du grenier. Il met 30 secondes à traverser le pont de 400 m, de l\'instant où la locomotive s\'engage sur le pont à celui où le dernier wagon en sort.',
        question: 'À quelle vitesse roule-t-il, en km/h ?',
        drawing: 'train',
      },
    },
    answerHashes: [
      'c3867af77385bdab2444c333aa20caa8144260c7df1047001e1951af6a848dad',
      '02d897b5390ecfd47ea351624f4afb02e031d1c7b188e607200699af648c85da',
      '70327f8496025397a7b4cd5d696a8ebad46a4e07b4cbbf77fa45e9d28fdf1332',
      '1168ad90a8e8f8b60f000a4fc3581728749414e4a2ac0394e9f3cca76923b885',
      '3f46896df698e5d930c33d9db0fe144e809478b3f2ec94686ee92b893ee017b2',
    ],
    hints: [
      'Mrrr… Tu cherches compliqué. C\'est un problème de train, pas de chat. Reste simple.',
      'Le train ne parcourt pas que 400 m : il doit sortir en entier. 500 m, donc.',
      'Un demi-kilomètre en une demi-minute. Et en une heure entière ? Même moi je sais, et je ne compte jamais mes croquettes.',
    ],
  },
  // Riddle 2, the kitchen's broken scales (puzzles-2): the fingerprints of its 5 normalized forms only.
  {
    id: 'step2',
    puzzle: {
      type: 'text',
      config: {
        prompt: 'Deux balances pèsent chacune un tas de sucre. Leurs écrans ont le même segment cassé, celui en bas à gauche. Celle de gauche affiche 1 g de trop, celle de droite 1 g de trop peu. Elles affichent 9 et 5.',
        question: 'Quel est le poids réel de tout le sucre, en grammes ?',
        drawing: 'scales',
      },
    },
    answerHashes: [
      '1f6297dc9bfae310aac65695403a7e97c5cb349a3ffb513bc78af6e3218dd71d',
      '938de143f763bb555c613ed9aa8f09a897a58cbfad5214d97b32e1397ff1baa7',
      '8e5e9d562f38c98245e66fe6af91ea80615853747fdfea7817417b1dd4ba00fe',
      '8db2b08e798dcf281cf8a46eb5a50a7cd32795744bfbd660e74deda00711926a',
      '689f9f3f2c8604e23da26b5f28cefda563124f336a25575a4de0c03f0138b78f',
    ],
    hints: [
      'Un segment éteint ne fait pas disparaître un chiffre, il le déguise. Lesquels peut-il transformer ?',
      'Le segment en bas à gauche ne sert qu\'à quatre chiffres : 0, 2, 6 et 8. Les autres s\'en moquent, comme moi de tes problèmes.',
      'Sans lui, un 8 ressemble à un 9, et un 6 à un 5. Miaou.',
    ],
  },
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
        prompt: 'Relie chaque vanne à sa sortie : A à A′, B à B′, C à C′. Deux liaisons ne partagent jamais un tuyau ni une jonction ; elles peuvent se croiser là où un tuyau enjambe l\'autre. Une seule passe par le toit : laquelle ? Colorie les tuyaux pour essayer, puis choisis ta réponse.',
      },
    },
    answerHashes: ['338557bf6ab5488ea3c527b84e829cd01b7492c12ab162b2da4beca967cce9da'],
    hints: [
      'Mrrr… A n\'a qu\'une sortie : elle grimpe le long du mur de droite jusqu\'à mi-hauteur. Et C, elle, part vers la gauche, pas vers le haut.',
      'B′ s\'atteint par la droite, en passant sur un pont. C′, elle, s\'atteint par le haut, miaou.',
      'C ne passe pas par le toit : elle remonte la colonne de gauche par deux ponts, traverse presque tout en haut du plan, puis redescend sur C′. Avec elle en place, il ne reste plus qu\'un chemin à chacune des deux autres.',
    ],
  },
  // Riddle 5, the duel against The Devil at the living room's table (puzzles-6): a won game checks 'won'; a lost or tied
  // one gets his line devil.win, then "Rejouer"
  {
    id: 'step5',
    puzzle: { type: 'wallgo', config: { loseLineId: 'devil.win' } },
    answerHashes: ['3d1a4c426a32d277e131e88349b7a5abcf70f27d4f07aac19046257c7de19a8f'],
    hints: [
      'Mrrr… Ne cours pas après ses pions. Ferme d\'abord un grand coin pour toi, avec tes murs.',
      'Chaque mur compte double : il agrandit ta zone et rétrécit la sienne. Construis là où il voudrait passer.',
      'Garde tes pions proches : deux pions qui se soutiennent ferment une zone bien plus vite. Moi, je retourne dormir.',
    ],
  },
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
