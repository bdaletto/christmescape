import { t } from '../content/texts.ts'

/** The home screen, as the « Première visite » view of design/mockups/home.html. */
export function Home({ onStart }: { onStart(): void }) {
  return (
    <main className="hero">
      <h1 className="game-title">{t('intro.title')}</h1>
      <div className="glass">
        <p>{t('intro.text')}</p>
      </div>
      <div className="hero-actions">
        <button className="btn btn-hero" type="button" onClick={onStart}>{t('ui.start')}</button>
      </div>
    </main>
  )
}
