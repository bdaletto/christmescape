import { expect, test } from 'vitest'
import { broken, DIGITS } from './segments.ts'

test('without e, 8 lights the segments of 9, and 6 those of 5 (hint 3 of riddle 2)', () => {
  expect(broken(8)).toBe(DIGITS[9])
  expect(broken(6)).toBe(DIGITS[5])
})

test('only 0, 2, 6 and 8 use e, so only they change when it dies', () => {
  const changed = Object.keys(DIGITS).map(Number).filter(d => broken(d) !== DIGITS[d])
  expect(changed).toEqual([0, 2, 6, 8])
})
