import { expect, test } from 'vitest'
import { doudouImage, doudouSlot } from './doudou.ts'

test('Doudou image k follows the steps done, from 0 to 5', () => {
  expect([0, 1, 2, 3, 4, 5].map(doudouImage)).toEqual([0, 1, 2, 3, 4, 5])
  expect(doudouImage(-1)).toBe(0)
  expect(doudouImage(6)).toBe(5)
})

test('the slot shows the label and Doudou\'s image', () => {
  // doudou-0.webp to doudou-5.webp are in design/assets since puzzles-1
  expect(doudouSlot(2)).toEqual({ label: 'Doudou — étape 2', image: expect.stringContaining('doudou-2'), box: [180, 78, 647, 868] })
})
