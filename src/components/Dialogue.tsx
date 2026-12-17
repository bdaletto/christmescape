import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { lineStyle } from '../content/dialogues.ts'
import { t } from '../content/texts.ts'
import { Portrait } from './Portrait.tsx'

// The typing of design/mockups/ui.js: 350 ms before, 16 ms a letter, 250 ms between two paragraphs.
const BEFORE = 350
const LETTER = 16
const BETWEEN = 250

export interface DialogueLine {
  /** a line of the "Émotions des dialogues" table: who speaks, who listens */
  lineId: string
  /** its paragraphs, already through t() */
  text: string[]
}

/** When each paragraph starts typing, and when the whole line is typed (ms from the line's start). */
function timing(text: string[]) {
  let at = BEFORE
  const starts = text.map(p => {
    const start = at
    at += p.length * LETTER + BETWEEN
    return start
  })
  return { starts, end: at - BETWEEN }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The visual novel dialogue box (views 2 and 4 of design/mockups/puzzle.html): the speaker's portrait, the listener dimmed,
 * the lines typed letter by letter. A tap or Enter while typing shows the whole line, after it goes to the next line;
 * the last line shows "Continuer" when onDone is given, else it stays (the final screen).
 */
export function Dialogue({ lines, onDone }: { lines: DialogueLine[]; onDone?: () => void }) {
  const [index, setIndex] = useState(0)
  const [elapsed, setElapsed] = useState(() => (reducedMotion() ? Infinity : 0))
  const box = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)

  const line = lines[index]
  const style = lineStyle(line.lineId)
  const { starts, end } = timing(line.text)
  const typed = elapsed >= end
  const last = index === lines.length - 1

  // the typing clock of the current line, from its start (elapsed is 0 then)
  useEffect(() => {
    if (typed) return
    const began = Date.now()
    const timer = setInterval(() => setElapsed(Date.now() - began), LETTER)
    return () => clearInterval(timer)
  }, [index, typed])

  // focus on the box when it opens, back to where it was when it closes (if that is still on the page)
  useEffect(() => {
    const origin = document.activeElement as HTMLElement | null
    box.current?.focus()
    return () => {
      if (origin?.isConnected) origin.focus()
    }
  }, [])

  useEffect(() => {
    if (typed && last) next.current?.focus()
  }, [typed, last])

  const advance = () => {
    if (!typed) setElapsed(Infinity)
    else if (!last) {
      setIndex(index + 1)
      setElapsed(reducedMotion() ? Infinity : 0)
    }
  }
  const onEnter = useEffectEvent(advance)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Enter on "Continuer" is the button's own click
      if (e.key === 'Enter' && e.target !== next.current) onEnter()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const shown = (p: string, i: number) => p.slice(0, Math.max(0, Math.floor((elapsed - starts[i]) / LETTER) + 1))

  return (
    <>
      <div className="vn-dim" onClick={advance} />
      <section className="vn" onClick={advance}>
        {/* a stage direction: no one speaks it, so no portrait and no name */}
        {style.speaker !== 'narration' && (
          <div className="vn-stage">
            <Portrait key={`${index}-speaker`} who={style.speaker} emotion={style.emotion} role="speaker" />
            <Portrait who={style.listener} emotion={style.listenerEmotion} role="listener" />
          </div>
        )}
        <div className={style.speaker === 'narration' ? 'vn-box is-narration' : 'vn-box'} ref={box} tabIndex={-1}>
          {style.speaker !== 'narration' && <span className="vn-name">{t(`name.${style.speaker}`)}</span>}
          <span className="sr-only" aria-live="polite">{line.text.join(' ')}</span>
          {line.text.map((p, i) => (
            <p key={i} aria-hidden="true">{shown(p, i)}</p>
          ))}
          {typed && !last && <span className="vn-next" aria-hidden="true">▸</span>}
          {typed && last && onDone && (
            <div className="vn-actions">
              <button
                ref={next}
                className="btn"
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  onDone()
                }}
              >
                {t('ui.next')}
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
