import type { DoudouSlot } from '../scene/scene.ts'
import { t } from '../content/texts.ts'
import { assetUrl } from './assets.ts'

/** The k of Doudou's image doudou-<k>.webp: one step further out of the flue per step done, 0 to 5. */
export function doudouImage(done: number): number {
  return Math.min(5, Math.max(0, done))
}

// the opaque part of each doudou-<k>.webp (alpha > 128), measured on the images of 2026-12-18: x y w h
const BOXES = [[270, 78, 455, 868], [214, 71, 535, 883], [180, 78, 647, 868], [166, 110, 777, 831], [138, 92, 700, 841], [94, 113, 849, 837]] as const

/** Doudou's slot in the fireplace: his image, or his label and "(image à venir)" while it is missing. */
export function doudouSlot(done: number): DoudouSlot {
  const k = doudouImage(done)
  const label = t('ui.doudou-label', { k })
  const image = assetUrl(`doudou-${k}.webp`)
  return image ? { label, image, box: BOXES[k] } : { label: `${label} ${t('ui.image-missing')}` }
}
