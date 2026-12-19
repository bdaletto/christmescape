import { useState } from 'react'
import { t } from '../../content/texts.ts'
import { Scene } from '../../scene/Scene.tsx'
import { WallGo } from './WallGo.tsx'

/**
 * The test page of the duel (?puzzle=wallgo, read by main.tsx): the scene and a puzzle panel with the Wall Go board,
 * no progress read or written. puzzles-6 removes it, with its two lines in main.tsx.
 */
export function TestPage() {
  const [won, setWon] = useState(false)
  const check = async (candidate: string) => {
    setWon(candidate === 'won')
    return candidate === 'won'
  }
  return (
    <>
      <Scene camera="puzzle" />
      <main className="panel glass">
        <h2>{t('step5.title')}</h2>
        <div className="stack">
          <WallGo stepId="step5" config={{}} check={check} />
          {won && <p role="status">gagné</p>}
        </div>
      </main>
    </>
  )
}
