import { t } from '../content/texts.ts'
import { assetUrl } from '../game/assets.ts'

/**
 * The gift of the final screen: its picture once Benjamin drops it in design/assets/ (one of gift.png, .webp, .jpg),
 * else a parcel drawn like gift() of design/mockups/scene.js, in a dashed frame (decision-log 2026-12-19 17:04).
 */
export function GiftSlot() {
  const image = assetUrl('gift.png') ?? assetUrl('gift.webp') ?? assetUrl('gift.jpg')
  if (image)
    return (
      <div className="gift-slot">
        <img src={image} alt={t('final.image-alt')} />
      </div>
    )
  return (
    <div className="gift-slot is-drawn" role="img" aria-label={t('final.image-alt')}>
      {/* gift(0, 26, 34, 26) of scene.js: the box, the two ribbons and the bow */}
      <svg viewBox="-2 -14 38 42" aria-hidden="true">
        <rect className="gift-box" x="0" y="0" width="34" height="26" rx="2" />
        <rect className="gift-ribbon" x="14" y="0" width="6" height="26" />
        <rect className="gift-ribbon" x="0" y="9.88" width="34" height="5" />
        <path className="gift-ribbon" d="M17 0 q-12 -12 -14 -2 q4 6 14 2 q10 4 14 -2 q-2 -10 -14 2Z" />
      </svg>
    </div>
  )
}
