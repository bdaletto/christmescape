import { expect, test } from 'vitest'
import { doudouImage, doudouSlot } from './doudou.ts'

test('Doudou image k follows the steps done, from 0 to 5', () => {
  expect([0, 1, 2, 3, 4, 5].map(doudouImage)).toEqual([0, 1, 2, 3, 4, 5])
  expect(doudouImage(-1)).toBe(0)
  expect(doudouImage(6)).toBe(5)
})

test('without an image, the slot shows the label and "(image à venir)"', () => {
  // no image in design/assets yet (seen on 2026-12-16)
  expect(doudouSlot(2)).toEqual({ label: 'Doudou — étape 2 (image à venir)' })
})
