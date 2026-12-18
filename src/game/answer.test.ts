import { expect, test } from 'vitest'
import { checkAnswer, checkRescue, hashAnswer, normalize } from './answer.ts'
import type { StepContent } from './types.ts'

// computed by: node tools/hash-answer.mjs step1 test
const STEP1_TEST = 'ac406546c545c0e2c9bc4a7ebb35fb5b4298fe9232fdb14c992de7593176847b'
// a made-up rescue code for the test (node tools/hash-answer.mjs rescue sesame), not the real one
const RESCUE = '93e9bbc30cc7c4a7e5ca13528fa6c0ccfef569e64d0b1b81f19d669a47da8100'

const step = (id: StepContent['id'], answerHashes: string[]): StepContent =>
  ({ id, puzzle: { type: 'text', config: { prompt: '' } }, answerHashes, hints: [] })

test('normalize drops case, accents, punctuation and extra spaces', () => {
  expect(normalize('Noël !')).toBe('noel')
  expect(normalize("L'âtre")).toBe('l atre')
  expect(normalize('  TEST ! ')).toBe('test')
  expect(normalize('Cœur')).toBe('coeur') // a ligature typed on a phone keyboard
  expect(normalize('ÆTHER')).toBe('aether')
  expect(normalize('')).toBe('')
})

test('hashAnswer gives the fingerprint of the script', async () => {
  expect(await hashAnswer('step1', 'test')).toBe(STEP1_TEST)
  expect(await hashAnswer('step1', 'Test !')).toBe(STEP1_TEST)
  expect(await hashAnswer('step2', 'test')).not.toBe(STEP1_TEST)
})

test('checkAnswer accepts the answer in any form and refuses the rest', async () => {
  const s = step('step1', [STEP1_TEST])
  for (const answer of ['Test', 'TEST !', '  test  ']) expect(await checkAnswer(s, answer)).toBe(true)
  for (const answer of ['raclette', '', ' !? ']) expect(await checkAnswer(s, answer)).toBe(false)
})

test('the rescue code solves any step, and only when given', async () => {
  for (const id of ['step1', 'step3', 'step5'] as const) {
    expect(await checkAnswer(step(id, [STEP1_TEST]), 'Sésame', RESCUE)).toBe(true)
  }
  expect(await checkAnswer(step('step1', [STEP1_TEST]), 'sesame')).toBe(false)
  expect(await checkAnswer(step('step1', [STEP1_TEST]), 'raclette', RESCUE)).toBe(false)
})

test('checkRescue takes the rescue code only, never the answer of the puzzle', async () => {
  expect(await checkRescue('Sésame !', RESCUE)).toBe(true)
  expect(await checkRescue('test', RESCUE)).toBe(false)
  expect(await checkRescue('', RESCUE)).toBe(false)
})
