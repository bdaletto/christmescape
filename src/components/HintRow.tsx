import { useState } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../content/texts.ts'
import { assetUrl } from '../game/assets.ts'
import { play } from '../game/sound.ts'
import { Dialogue, type DialogueLine } from './Dialogue.tsx'
import { Cat } from './silhouettes.tsx'

/** Mimoune's hints seen so far, one line each; the last one adds that she has nothing more when asked again. */
function hintLines(hints: string[], count: number, none: boolean): DialogueLine[] {
  const lines = hints.slice(0, count).map((hint, i) => ({ lineId: 'hint', text: [t('ui.hint-label', { n: i + 1 }), hint] }))
  if (none) lines[lines.length - 1].text.push(t('ui.hint-none'))
  return lines
}

/**
 * Under the puzzle: Mimoune's badge and the hint button (.hint-row of design/mockups/puzzle.html).
 * One more hint at each tap (onHint counts and saves it), then the hints seen can be read again; nothing for a puzzle without hints.
 */
export function HintRow({ hints, seen, onHint }: { hints: string[]; seen: number; onHint(): void }) {
  const [open, setOpen] = useState<{ count: number; none: boolean }>()
  if (!hints.length) return null
  const more = seen < hints.length
  const ask = () => {
    play('hint')
    if (more) onHint()
    setOpen({ count: more ? seen + 1 : seen, none: !more })
  }
  const image = assetUrl('mimoune.webp')
  return (
    <div className="hint-row">
      {/* while Mimoune speaks, her dialogue portrait takes the place of her badge */}
      {!open && (
        <div className="badge" role="img" aria-label={t('name.mimoune')}>
          {image ? <img src={image} alt="" /> : <Cat />}
        </div>
      )}
      <button className="btn btn-ghost" type="button" onClick={ask}>
        {t(more ? 'ui.hint' : 'ui.hint-again')}
      </button>
      {/* out of the panel: its backdrop-filter would hold the fixed dialogue inside it */}
      {open && createPortal(<Dialogue lines={hintLines(hints, open.count, open.none)} onDone={() => setOpen(undefined)} />, document.body)}
    </div>
  )
}
