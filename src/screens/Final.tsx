import { useEffect, useRef, useState } from 'react'
import { Confetti } from '../components/Confetti.tsx'
import { Dialogue } from '../components/Dialogue.tsx'
import { GiftSlot } from '../components/GiftSlot.tsx'
import { t } from '../content/texts.ts'

/**
 * The final screen (design/mockups/final.html), in three times: Doudou, free, speaks; the gift; Pipoune answers.
 * The camera, the hidden boots, Doudou and the garland come from App.
 */
export function Final() {
  const [time, setTime] = useState<1 | 2 | 3>(1)
  const next = useRef<HTMLButtonElement>(null)

  // the gift takes the focus from the closing dialogue, so Enter or Space shows Pipoune's answer
  useEffect(() => {
    if (time === 2) next.current?.focus()
  }, [time])

  const toPipoune = () => setTime(3)
  return (
    <main>
      {/* one burst when the gift arrives, still falling if Pipoune answers within its 5 s */}
      {time > 1 && <Confetti />}
      {time === 1 && (
        <>
          {/* a dark band across the chalet: the title no longer sits on the roof, its lights and its window */}
          <div className="final-band">
            <h1 className="game-title final-title">{t('final.title')}</h1>
          </div>
          <Dialogue
            lines={[
              { lineId: 'final.text', text: [t('final.text')] },
              { lineId: 'final.doudou', text: [t('final.doudou')] },
            ]}
            onDone={() => setTime(2)}
          />
        </>
      )}
      {time === 2 && (
        <>
          <div className="vn-dim" onClick={toPipoune} />
          <div className="reveal" data-probe="interactive" onClick={toPipoune}>
            <div className="rays" aria-hidden="true" />
            <div className="glass">
              <GiftSlot />
            </div>
            <div className="reveal-actions">
              <button ref={next} className="btn" type="button">
                {t('ui.next')}
              </button>
            </div>
          </div>
        </>
      )}
      {/* the end: no button, the gift and the scene stay */}
      {time === 3 && (
        <>
          <div className="reveal small" data-probe="interactive">
            <div className="rays" aria-hidden="true" />
            <div className="glass">
              <GiftSlot />
            </div>
          </div>
          <Dialogue lines={[{ lineId: 'final.pipoune', text: [t('final.pipoune')] }]} />
        </>
      )}
    </main>
  )
}
