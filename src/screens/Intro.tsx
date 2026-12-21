import { useEffect, useRef, useState } from 'react'
import { t } from '../content/texts.ts'
import { play } from '../game/sound.ts'

/**
 * The arrival in the living room (game-engine-7): intro.text and "Ouvrir l'enveloppe", once the camera is in
 * (the panel fades in after the 2.3 s entry, game.css), then The Devil's note on paper and "Continuer".
 */
export function Intro({ onNext }: { onNext(): void }) {
  // the arrival panel stays inert while it is invisible; with reduced motion it has no animation, so no animationend
  const [ready, setReady] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [open, setOpen] = useState(false)
  const openButton = useRef<HTMLButtonElement>(null)
  const paper = useRef<HTMLElement>(null)
  const panel = useRef<HTMLElement>(null)
  // a native listener: React maps onAnimationEnd to a prefixed event where the browser (jsdom) lacks AnimationEvent
  useEffect(() => {
    const el = panel.current, done = () => setReady(true)
    el?.addEventListener('animationend', done)
    return () => el?.removeEventListener('animationend', done)
  }, [open])
  useEffect(() => { if (ready && !open) openButton.current?.focus() }, [ready, open])
  useEffect(() => { if (open) paper.current?.focus() }, [open])
  if (!open) {
    return (
      <main className="panel glass intro-arrival" ref={panel} inert={!ready}>
        <p>{t('intro.text')}</p>
        <button ref={openButton} className="btn" type="button" onClick={() => {
          play('note')
          setOpen(true)
        }}>{t('ui.open-note')}</button>
      </main>
    )
  }
  // the signature, after the last dash of intro.note, gets its own line
  const note = t('intro.note'), cut = note.lastIndexOf('—')
  return (
    <main className="note-screen">
      <div className="note">
        {/* focused when it opens, so the note is read first and "Continuer" comes next */}
        <article ref={paper} className="note-paper" tabIndex={-1}>
          <span className="note-seal" aria-hidden="true" />
          <p>{cut < 0 ? note : note.slice(0, cut).trim()}</p>
          {cut >= 0 && <p className="note-sign">{note.slice(cut)}</p>}
          <div className="note-actions">
            <button className="btn" type="button" onClick={onNext}>{t('ui.next')}</button>
          </div>
        </article>
      </div>
    </main>
  )
}
