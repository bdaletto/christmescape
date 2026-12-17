import { Garland } from '../components/Garland.tsx'
import { t } from '../content/texts.ts'

/**
 * The home screen: the « Première visite » view of design/mockups/home.html (without intro.text, game-engine-7),
 * or its « Reprise » view when `resume` is given (a progress was saved).
 */
export function Home({ onStart, resume }: { onStart(): void; resume?: { done: number; total: number } }) {
  return (
    <>
      {resume && <Garland lit={resume.done} done={resume.done} total={resume.total} />}
      <main className={resume ? 'hero hero-resume' : 'hero'}>
        <h1 className="game-title">{t('intro.title')}</h1>
        {/* a first visit shows the title and the button only: intro.text comes once inside the chalet */}
        {resume && (
          <div className="glass">
            <p>{t('ui.resume')}</p>
          </div>
        )}
        <div className="hero-actions">
          <button className="btn btn-hero" type="button" onClick={onStart}>{t(resume ? 'ui.continue' : 'ui.start')}</button>
        </div>
      </main>
    </>
  )
}
