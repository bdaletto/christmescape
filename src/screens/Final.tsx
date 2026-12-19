import { useState } from 'react'
import { Dialogue } from '../components/Dialogue.tsx'
import { t } from '../content/texts.ts'

/**
 * The final screen (design/mockups/final.html), in three times: Doudou, free, speaks; the gift; Pipoune answers.
 * The camera, the hidden boots, Doudou and the garland come from App.
 */
export function Final() {
  const [time, setTime] = useState<1 | 2 | 3>(1)
  return (
    <main>
      {time === 1 && (
        <>
          <h1 className="game-title final-title">{t('final.title')}</h1>
          <Dialogue
            lines={[
              { lineId: 'final.text', text: [t('final.text')] },
              { lineId: 'final.doudou', text: [t('final.doudou')] },
            ]}
            onDone={() => setTime(2)}
          />
        </>
      )}
    </main>
  )
}
