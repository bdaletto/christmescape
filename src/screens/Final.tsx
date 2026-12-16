import { t } from '../content/texts.ts'

/** Provisional: the title of the final screen only (game-engine-6 completes it). */
export function Final() {
  return (
    <main className="hero">
      <h1 className="game-title">{t('final.title')}</h1>
    </main>
  )
}
