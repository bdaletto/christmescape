import { useEffect, useRef, useState } from 'react'
import { t } from '../content/texts.ts'

/**
 * The arrival in the living room (game-engine-7): intro.text and "Ouvrir l'enveloppe", once the camera is in
 * (the panel fades in after the 2.3 s entry, game.css), then The Devil's note on paper and "Continuer".
 */
export function Intro({ onNext }: { onNext(): void }) {
  const [open, setOpen] = useState(false)
  const next = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (open) next.current?.focus() }, [open])
  if (!open) {
    return (
      <main className="panel glass intro-arrival">
        <p>{t('intro.text')}</p>
        <button className="btn" type="button" onClick={() => setOpen(true)}>{t('ui.open-note')}</button>
      </main>
    )
  }
  // the signature, after the last dash of intro.note, gets its own line
  const note = t('intro.note'), cut = note.lastIndexOf('—')
  return (
    <main className="note-screen">
      <div className="note">
        <article className="note-paper">
          <span className="note-seal" aria-hidden="true" />
          <p>{cut < 0 ? note : note.slice(0, cut).trim()}</p>
          {cut >= 0 && <p className="note-sign">{note.slice(cut)}</p>}
          <div className="note-actions">
            <button ref={next} className="btn" type="button" onClick={onNext}>{t('ui.next')}</button>
          </div>
        </article>
      </div>
    </main>
  )
}
