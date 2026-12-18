import { expect, test } from 'vitest'
import { initialState, isFresh, reducer, type GameState } from './game.ts'

const home = (done = 0): GameState => initialState({ v: 1, done, hints: {} })

test('start goes from home to the note on a first visit, to the puzzle on a resume, or to the final screen when every step is done', () => {
  expect(reducer(home(0), { type: 'start' })).toEqual({ screen: 'intro', done: 0, hints: {}, solved: false })
  expect(reducer(initialState({ v: 1, done: 0, hints: { step1: 1 } }), { type: 'start' }).screen).toBe('puzzle') // a hint seen: a resume
  expect(reducer(home(2), { type: 'start' }).screen).toBe('puzzle')
  expect(reducer(home(5), { type: 'start' }).screen).toBe('final')
})

test('next goes from the note to the first puzzle, and nothing else moves on the note', () => {
  const intro = reducer(home(0), { type: 'start' })
  expect(reducer(intro, { type: 'solve' })).toBe(intro)
  expect(reducer(intro, { type: 'showHint' })).toBe(intro)
  expect(reducer(intro, { type: 'next' })).toEqual({ screen: 'puzzle', done: 0, hints: {}, solved: false })
})

test('isFresh: no step done and no hint seen', () => {
  expect(isFresh({ done: 0, hints: {} })).toBe(true)
  expect(isFresh({ done: 0, hints: { step1: 0 } })).toBe(true)
  expect(isFresh({ done: 0, hints: { step1: 1 } })).toBe(false)
  expect(isFresh({ done: 1, hints: {} })).toBe(false)
})

test('solve counts the step once, next goes to the following puzzle', () => {
  const solved = reducer(reducer(reducer(home(0), { type: 'start' }), { type: 'next' }), { type: 'solve' })
  expect(solved).toEqual({ screen: 'solved', done: 1, hints: {}, solved: true })
  expect(reducer(solved, { type: 'solve' })).toBe(solved)
  expect(reducer(solved, { type: 'next' })).toEqual({ screen: 'puzzle', done: 1, hints: {}, solved: false })
})

test('next after the last step goes to the final screen', () => {
  const last: GameState = { screen: 'solved', done: 5, hints: {}, solved: true }
  expect(reducer(last, { type: 'next' }).screen).toBe('final')
})

test('the whole game: start, the note, then five solve and next, ends on the final screen', () => {
  let s = reducer(reducer(home(), { type: 'start' }), { type: 'next' })
  for (let i = 0; i < 5; i++) s = reducer(reducer(s, { type: 'solve' }), { type: 'next' })
  expect(s).toEqual({ screen: 'final', done: 5, hints: {}, solved: false })
})

test('showHint counts the hints of the current step, 3 at most', () => {
  let s = reducer(home(1), { type: 'start' })
  for (let i = 0; i < 4; i++) s = reducer(s, { type: 'showHint' })
  expect(s.hints).toEqual({ step2: 3 })
  expect(reducer(home(), { type: 'showHint' }).hints).toEqual({})
})

test('a reload on the solved screen resumes there, and next leaves it', () => {
  const back = reducer(initialState({ v: 1, done: 2, hints: {}, solved: true }), { type: 'start' })
  expect(back).toEqual({ screen: 'solved', done: 2, hints: {}, solved: true })
  expect(reducer(back, { type: 'next' })).toEqual({ screen: 'puzzle', done: 2, hints: {}, solved: false })
  // the last step: its dialogue first, then the final screen
  const last = reducer(initialState({ v: 1, done: 5, hints: {}, solved: true }), { type: 'start' })
  expect(last.screen).toBe('solved')
  expect(reducer(last, { type: 'next' }).screen).toBe('final')
})
