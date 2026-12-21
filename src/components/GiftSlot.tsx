import { t } from '../content/texts.ts'
import { assetUrl } from '../game/assets.ts'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The gift of the final screen as a voucher of the game's world (game-engine-15): cream paper, a gold ribbon and bow,
 * "Bon cadeau", the photo as a print, Benjamin's caption and who it is from.
 * The photo is the picture in design/assets/ (one of gift.png, .webp, .jpg), else a parcel drawn like gift() of
 * design/mockups/scene.js, in a dashed frame (decision-log 2026-12-19 17:04).
 * `wrapped`: the wrapping paper opens over it, unless the player asked for reduced motion (it would stay shut).
 */
export function GiftSlot({ wrapped = false }: { wrapped?: boolean }) {
  const image = assetUrl('gift.png') ?? assetUrl('gift.webp') ?? assetUrl('gift.jpg')
  return (
    <div className="voucher">
      {wrapped && !reducedMotion() && (
        <div className="voucher-wrap" aria-hidden="true">
          <span className="voucher-wrap-half left" />
          <span className="voucher-wrap-half right" />
        </div>
      )}
      <div className="voucher-ribbon" aria-hidden="true" />
      <svg className="voucher-bow" viewBox="-16 -14 32 16" aria-hidden="true">
        <path d="M0 0 q-12 -12 -14 -2 q4 6 14 2 q10 4 14 -2 q-2 -10 -14 2Z" />
      </svg>
      <p className="voucher-kicker">{t('final.voucher')}</p>
      {image ? (
        <div className="gift-slot">
          <img src={image} alt={t('final.image-alt')} />
        </div>
      ) : (
        <div className="gift-slot is-drawn" role="img" aria-label={t('final.image-alt')}>
          {/* gift(0, 26, 34, 26) of scene.js: the box, the two ribbons and the bow */}
          <svg viewBox="-2 -14 38 42" aria-hidden="true">
            <rect className="gift-box" x="0" y="0" width="34" height="26" rx="2" />
            <rect className="gift-ribbon" x="14" y="0" width="6" height="26" />
            <rect className="gift-ribbon" x="0" y="9.88" width="34" height="5" />
            <path className="gift-ribbon" d="M17 0 q-12 -12 -14 -2 q4 6 14 2 q10 4 14 -2 q-2 -10 -14 2Z" />
          </svg>
        </div>
      )}
      <p className="voucher-caption">{t('final.caption')}</p>
      <p className="voucher-from">{t('final.from')}</p>
    </div>
  )
}
