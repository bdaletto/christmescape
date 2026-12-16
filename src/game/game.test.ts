import { expect, test } from 'vitest'
import { initialState, reducer, type GameState } from './game.ts'

const home = (done = 0): GameState => initialState({ v: 1, done, hints: {} })

test('start goes from home to the puzzle, or to the final screen when every step is done', () => {
  expect(reducer(home(0), { type: 'start' })).toEqual({ screen: 'puzzle', done: 0, hints: {} })
  expect(reducer(home(2), { type: 'start' }).screen).toBe('puzzle')
  expect(reducer(home(5), { type: 'start' }).screen).toBe('final')
})

test('solve counts the step once, next goes to the following puzzle', () => {
  const solved = reducer(reducer(home(0), { type: 'start' }), { type: 'solve' })
  expect(solved).toEqual({ screen: 'solved', done: 1, hints: {} })
  expect(reducer(solved, { type: 'solve' })).toBe(solved)
  expect(reducer(solved, { type: 'next' })).toEqual({ screen: 'puzzle', done: 1, hints: {} })
})

test('next after the last step goes to the final screen', () => {
  const last: GameState = { screen: 'solved', done: 5, hints: {} }
  expect(reducer(last, { type: 'next' }).screen).toBe('final')
})

test('the whole game: start, then five solve and next, ends on the final screen', () => {
  let s = reducer(home(), { type: 'start' })
  for (let i = 0; i < 5; i++) s = reducer(reducer(s, { type: 'solve' }), { type: 'next' })
  expect(s).toEqual({ screen: 'final', done: 5, hints: {} })
})

test('showHint counts the hints of the current step, 3 at most', () => {
  let s = reducer(home(1), { type: 'start' })
  for (let i = 0; i < 4; i++) s = reducer(s, { type: 'showHint' })
  expect(s.hints).toEqual({ step2: 3 })
  expect(reducer(home(), { type: 'showHint' }).hints).toEqual({})
})
