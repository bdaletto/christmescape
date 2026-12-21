import { useEffect, useRef, useState } from 'react'
import { Confetti } from '../components/Confetti.tsx'
import { Dialogue } from '../components/Dialogue.tsx'
import { GiftSlot } from '../components/GiftSlot.tsx'
import { t } from '../content/texts.ts'

/**
 * The final screen (design/mockups/final.html), in four times: Doudou, free, speaks; the gift; Pipoune answers;
 * the end, from which "Revoir le cadeau" shows the gift again (game-engine-15).
 * The camera, the hidden boots, Doudou and the garland come from App.
 */
export function Final() {
  const [time, setTime] = useState<1 | 2 | 3 | 4>(1)
  // the gift seen again from the end: no paper, and back to the end without Pipoune's answer
  const [again, setAgain] = useState(false)
  const next = useRef<HTMLButtonElement>(null)
  const replay = useRef<HTMLButtonElement>(null)

  // the gift takes the focus from the closing dialogue, so Enter or Space goes on; the end puts it on "Revoir le cadeau"
  useEffect(() => {
    if (time === 2) next.current?.focus()
    if (time === 4) replay.current?.focus()
  }, [time])

  const afterGift = () => setTime(again ? 4 : 3)
  return (
    <main>
      {/* one burst when the gift arrives, mounted from then on: seeing the gift again rains no more */}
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
          <div className="vn-dim" onClick={afterGift} />
          <div className="reveal" data-probe="interactive" onClick={afterGift}>
            <div className="rays" aria-hidden="true" />
            <GiftSlot wrapped={!again} />
            <div className="reveal-actions">
              <button ref={next} className="btn" type="button">
                {t('ui.next')}
              </button>
            </div>
          </div>
        </>
      )}
      {time === 3 && (
        <>
          <div className="reveal small" data-probe="interactive">
            <div className="rays" aria-hidden="true" />
            <GiftSlot />
          </div>
          <Dialogue lines={[{ lineId: 'final.pipoune', text: [t('final.pipoune')] }]} onDone={() => setTime(4)} />
        </>
      )}
      {/* the end, below Doudou: the lower half darkened, as under a dialogue */}
      {time === 4 && (
        <section className="the-end" data-probe="interactive" aria-labelledby="the-end-title">
          <h1 id="the-end-title" className="game-title the-end-title">
            {t('final.end')}
          </h1>
          <p className="the-end-text">{t('final.end-text')}</p>
          <div className="the-end-actions">
            <button
              ref={replay}
              className="btn"
              type="button"
              onClick={() => {
                setAgain(true)
                setTime(2)
              }}
            >
              {t('final.replay-gift')}
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
