import { expect, test } from 'vitest'
import type { StepContent } from '../game/types.ts'
import { steps, validateSteps } from './steps.ts'

const copy = () => structuredClone(steps)
const refused = (list: StepContent[]) => expect(() => validateSteps(list)).toThrow(/^steps: /)

test('the five test puzzles are valid', () => {
  expect(steps).toHaveLength(5)
  expect(() => validateSteps(steps)).not.toThrow()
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
  list[1].puzzle.type = 'balance'
  expect(() => validateSteps(list)).toThrow('steps: step2 has an unknown puzzle type balance')
})

test('a config without prompt is refused', () => {
  const list = copy()
  list[0].puzzle.config = {}
  expect(() => validateSteps(list)).toThrow('steps: step1: text puzzle: config needs a prompt')
})

test('a hash that is not 64 hex digits is refused', () => {
  const list = copy()
  list[4].answerHashes = ['abc']
  refused(list)
})
