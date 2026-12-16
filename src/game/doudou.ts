import type { DoudouSlot } from '../scene/scene.ts'
import { t } from '../content/texts.ts'
import { assetUrl } from './assets.ts'

/** The k of Doudou's image doudou-<k>.png: one step further out of the flue per step done, 0 to 5. */
export function doudouImage(done: number): number {
  return Math.min(5, Math.max(0, done))
}

/** Doudou's slot in the fireplace: his image, or his label and "(image à venir)" while it is missing. */
export function doudouSlot(done: number): DoudouSlot {
  const k = doudouImage(done)
  const label = t('ui.doudou-label', { k })
  const image = assetUrl(`doudou-${k}.png`)
  return image ? { label, image } : { label: `${label} ${t('ui.image-missing')}` }
}
