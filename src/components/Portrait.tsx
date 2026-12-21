import type { Who } from '../content/dialogues.ts'
import { t } from '../content/texts.ts'
import { assetUrl } from '../game/assets.ts'
import { Silhouette } from './silhouettes.tsx'

/** A character's dialogue portrait for an emotion (design/assets/portraits/<who>-<emotion>.webp), or their silhouette. */
export function Portrait({ who, emotion, role }: { who: Who; emotion: string; role: 'speaker' | 'listener' }) {
  const image = assetUrl(`portraits/${who}-${emotion}.webp`)
  return (
    <div className={`portrait ${role}`} data-who={who} role="img" aria-label={t(`name.${who}`)}>
      {image ? <img src={image} alt="" /> : <Silhouette who={who} />}
    </div>
  )
}
