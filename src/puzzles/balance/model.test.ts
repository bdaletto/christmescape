import { expect, test } from 'vitest'
import { type BalanceState, start, verdict, weigh } from './model.ts'

const ok = (r: BalanceState | string): BalanceState => {
  if (typeof r === 'string') throw new Error(`refused: ${r}`)
  return r
}
const first = () => 0 // always the first tie
const last = () => 0.999

test('3 against 3 keeps three wheels, then 1 against 1 among them proves one', () => {
  for (const random of [first, last]) {
    const one = ok(weigh(start(), [1, 2, 3], [4, 5, 6], random))
    expect(one.candidates).toHaveLength(3)
    expect(verdict(one, one.candidates[0])).toBe('not-yet')
    const [a, b] = one.candidates
    const two = ok(weigh(one, [a], [b], random))
    expect(two.candidates).toHaveLength(1)
    expect(verdict(two, two.candidates[0])).toBe('proved')
    const other = one.candidates.find(c => c !== two.candidates[0])!
    expect(verdict(two, other)).toBe('wrong')
  }
})

test('the tie is drawn: 3 against 3 can come out on either side', () => {
  expect(ok(weigh(start(), [1, 2, 3], [4, 5, 6], first)).weighings[0].outcome).toBe('left')
  expect(ok(weigh(start(), [1, 2, 3], [4, 5, 6], last)).weighings[0].outcome).toBe('right')
})

test('3 against 3, then 1 against 1 outside the candidates proves nothing', () => {
  const one = ok(weigh(start(), [1, 2, 3], [4, 5, 6], first))
  const outside = [1, 2, 3, 4, 5, 6, 7, 8].filter(w => !one.candidates.includes(w))
  const two = ok(weigh(one, [outside[0]], [outside[1]], first))
  expect(two.candidates).toEqual(one.candidates)
  for (const w of [1, 2, 3, 4, 5, 6, 7, 8]) expect(verdict(two, w)).toBe('wrong')
})

test('4 against 4, then 2 against 2 proves nothing', () => {
  const one = ok(weigh(start(), [1, 2, 3, 4], [5, 6, 7, 8], first))
  expect(one.candidates).toHaveLength(4)
  const [a, b, c, d] = one.candidates
  const two = ok(weigh(one, [a, b], [c, d], first))
  expect(two.candidates).toHaveLength(2)
  for (const w of [1, 2, 3, 4, 5, 6, 7, 8]) expect(verdict(two, w)).toBe('wrong')
})

test('a guess after one weighing is not proved yet', () => {
  const one = ok(weigh(start(), [1, 2, 3, 4], [5, 6, 7, 8], first))
  for (const w of [1, 2, 3, 4, 5, 6, 7, 8]) expect(verdict(one, w)).toBe('not-yet')
})

test('plates of different sizes, or an empty plate, are refused', () => {
  expect(weigh(start(), [1, 2], [3])).toBe('unequal')
  expect(weigh(start(), [], [3])).toBe('empty')
  expect(weigh(start(), [1], [])).toBe('empty')
})

test('a third weighing is refused', () => {
  const two = ok(weigh(ok(weigh(start(), [1], [2], first)), [3], [4], first))
  expect(weigh(two, [5], [6])).toBe('locked')
})
