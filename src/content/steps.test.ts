import { expect, test } from 'vitest'
import { checkAnswer, hashAnswer } from '../game/answer.ts'
import type { StepContent } from '../game/types.ts'
import { steps, validateSteps } from './steps.ts'

const copy = () => structuredClone(steps)
const refused = (list: StepContent[]) => expect(() => validateSteps(list)).toThrow(/^steps: /)

test('the five puzzles are valid', () => {
  expect(steps).toHaveLength(5)
  expect(() => validateSteps(steps)).not.toThrow()
})

test('step 3 is the balance, with three hints and the fingerprint of a proof', async () => {
  const step = steps[2]
  expect(step.puzzle.type).toBe('balance')
  expect(step.hints).toHaveLength(3)
  expect(step.answerHashes).toEqual([await hashAnswer('step3', 'proved')])
})

test('step 5 is the duel: The Devil says devil.win when he wins, a won game checks won, and Mimoune has 3 hints', async () => {
  const step = steps[4]
  expect(step.puzzle).toEqual({ type: 'wallgo', config: { loseLineId: 'devil.win' } })
  expect(step.hints).toHaveLength(3)
  expect(step.answerHashes).toEqual([await hashAnswer('step5', 'won')])
})

test('four steps are refused', () => {
  refused(copy().slice(0, 4))
})

test('ids out of order are refused', () => {
  const list = copy()
  ;[list[0], list[1]] = [list[1], list[0]]
  refused(list)
})

test('four hints are refused', () => {
  const list = copy()
  list[2].hints.push('one more')
  refused(list)
})

test('an unknown puzzle type is refused', () => {
  const list = copy()
  list[1].puzzle.type = 'nope'
  expect(() => validateSteps(list)).toThrow('steps: step2 has an unknown puzzle type nope')
})

test('a config without prompt is refused', () => {
  const list = copy()
  list[0].puzzle.config = {}
  expect(() => validateSteps(list)).toThrow('steps: step1: text puzzle: config needs a prompt')
})

test('riddle 1 shows the train, and an unknown drawing is refused', () => {
  expect((steps[0].puzzle.config as { drawing?: string }).drawing).toBe('train')
  const list = copy()
  list[0].puzzle.config = { prompt: 'Énoncé', drawing: 'nope' }
  expect(() => validateSteps(list)).toThrow('steps: step1: text puzzle: unknown drawing nope')
})

test('a hash that is not 64 hex digits is refused', () => {
  const list = copy()
  list[4].answerHashes = ['abc']
  refused(list)
})

test('riddle 4 is the maze: exactly one of A, B, C is right, and Mimoune has 3 hints', async () => {
  const step4 = steps[3]
  expect(step4.puzzle.type).toBe('maze')
  expect(step4.hints).toHaveLength(3)
  const right = await Promise.all(['A', 'B', 'C'].map(async l => step4.answerHashes.includes(await hashAnswer('step4', l))))
  expect(right.filter(Boolean)).toHaveLength(1)
})

test('a text puzzle whose question is empty or no text is refused', () => {
  for (const question of ['', 3]) {
    const list = copy()
    list[0].puzzle.config = { prompt: 'Énoncé', question }
    expect(() => validateSteps(list)).toThrow('steps: step1: text puzzle: question must be a text')
  }
})

test('a maze config without prompt is refused', () => {
  const list = copy()
  list[3].puzzle.config = {}
  expect(() => validateSteps(list)).toThrow('steps: step4: maze puzzle: config needs a prompt')
})

test('riddles 1 and 2: five accepted forms each, three hints, and near misses refused', async () => {
  const [step1, step2] = steps
  for (const step of [step1, step2]) {
    expect(step.answerHashes).toHaveLength(5)
    expect(new Set(step.answerHashes).size).toBe(5)
    expect(step.hints).toHaveLength(3)
  }
  // wrong answers with nothing to do with any solution
  for (const wrong of ['raclette', 'sapin', 'xyz']) expect(await checkAnswer(step1, wrong)).toBe(false)
  for (const wrong of ['raclette', 'sapin', 'xyz']) expect(await checkAnswer(step2, wrong)).toBe(false)
})

test('riddles 1 and 2: a unit never starts a line (no-break space after each number)', () => {
  for (const step of steps.slice(0, 2)) {
    const { prompt, question } = step.puzzle.config as { prompt: string; question: string }
    const texts = [prompt, question, ...step.hints]
    for (const text of texts) expect(text).not.toMatch(/\d (m|g|km\/h|secondes)\b/)
  }
})
