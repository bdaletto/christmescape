import { afterEach, expect, test, vi } from 'vitest'
import { clear, load, save } from './progress.ts'
import { markRulesSeen, rulesSeen } from './rulesSeen.ts'

const KEY = 'christmescape.progress'
const EMPTY = { v: 1, done: 0, hints: {} }

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

test('save then load gives the progress back, clear empties it', () => {
  save({ v: 1, done: 2, hints: { step3: 1 } })
  expect(load()).toEqual({ v: 1, done: 2, hints: { step3: 1 } })
  clear()
  expect(load()).toEqual(EMPTY)
})

test('a missing or invalid progress loads as empty', () => {
  expect(load()).toEqual(EMPTY)
  for (const raw of ['not json', '{"v":2,"done":1,"hints":{}}', '{"v":1,"done":6,"hints":{}}', '{"v":1,"done":-1}', '{"v":1,"done":1.5}', 'null']) {
    localStorage.setItem(KEY, raw)
    expect(load()).toEqual(EMPTY)
  }
})

test('a storage that throws: load gives empty, save and clear do not throw', () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new DOMException('denied', 'SecurityError') })
  }
  expect(load()).toEqual(EMPTY)
  expect(() => save({ v: 1, done: 1, hints: {} })).not.toThrow()
  expect(() => clear()).not.toThrow()
})

test('the rules of the duel, once seen, stay seen through the saves, and clear forgets them', () => {
  save({ v: 1, done: 4, hints: { step1: 2 } })
  expect(rulesSeen()).toBe(false)
  markRulesSeen()
  expect(load()).toEqual({ v: 1, done: 4, hints: { step1: 2 } })
  save({ v: 1, done: 4, hints: { step5: 1 } })
  expect(rulesSeen()).toBe(true)
  clear()
  expect(rulesSeen()).toBe(false)
  localStorage.setItem(KEY, 'not json')
  expect(rulesSeen()).toBe(false)
  expect(() => markRulesSeen()).not.toThrow()
})

test('solved is kept only when it is true, and an older save without it still loads', () => {
  save({ v: 1, done: 1, hints: {}, solved: true })
  expect(load()).toEqual({ v: 1, done: 1, hints: {}, solved: true })
  localStorage.setItem(KEY, '{"v":1,"done":1,"hints":{},"solved":"yes"}')
  expect(load()).toEqual({ v: 1, done: 1, hints: {} })
  localStorage.setItem(KEY, '{"v":1,"done":0,"hints":{},"solved":true}') // no step solved yet: nothing to show again
  expect(load()).toEqual({ v: 1, done: 0, hints: {} })
  localStorage.setItem(KEY, '{"v":1,"done":1,"hints":{}}')
  expect(load()).toEqual({ v: 1, done: 1, hints: {} })
})
