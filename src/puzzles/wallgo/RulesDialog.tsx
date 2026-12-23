import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../../content/texts.ts'

const C = 40 // a cell of the drawings
const P = 8 // the board's frame
const cx = (x: number) => P + x * C + C / 2
const cy = (y: number) => P + y * C + C / 2

/** A small board in the duel's colours (.wallgo-board), cols x rows cells, with its pieces. */
function Board({ cols, rows, label, children }: { cols: number; rows: number; label: string; children: ReactNode }) {
  const w = cols * C + 2 * P
  const h = rows * C + 2 * P
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
      <defs>
        <marker id="wallgo-rules-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
          <path className="r-gold" d="M0 0L10 5L0 10z" />
        </marker>
      </defs>
      <rect className="r-wood" x="1.5" y="1.5" width={w - 3} height={h - 3} rx="6" />
      {Array.from({ length: cols * rows }, (_, i) => (
        <rect key={i} className="r-cell" x={P + (i % cols) * C} y={P + Math.floor(i / cols) * C} width={C} height={C} />
      ))}
      {children}
    </svg>
  )
}

const Stone = ({ x, y, mine }: { x: number; y: number; mine?: boolean }) => <circle className={mine ? 'r-mine' : 'r-theirs'} cx={cx(x)} cy={cy(y)} r={C * 0.35 - 1.5} />
const Dot = ({ x, y }: { x: number; y: number }) => <circle className="r-legal" cx={cx(x)} cy={cy(y)} r={C * 0.13} />
const Selected = ({ x, y }: { x: number; y: number }) => <rect className="r-selected" x={P + x * C} y={P + y * C} width={C} height={C} />
/** A built wall on the top (h) or left (v) edge of cell x, y. */
const Wall = ({ x, y, v, mine }: { x: number; y: number; v?: boolean; mine?: boolean }) => (
  <rect className={mine ? 'r-wall-mine' : 'r-wall-theirs'} x={P + x * C - (v ? 4 : 0)} y={P + y * C - (v ? 0 : 4)} width={v ? 8 : C} height={v ? C : 8} rx="3" />
)
/** A wall the stone can build, as the game's dashed bars (.wallgo-build). */
const Build = ({ x, y, v }: { x: number; y: number; v?: boolean }) => (
  <rect className="r-build" x={P + x * C + (v ? -6 : C * 0.1)} y={P + y * C + (v ? C * 0.1 : -6)} width={v ? 12 : C * 0.8} height={v ? C * 0.8 : 12} rx="3" />
)
const Path = ({ pts, trail }: { pts: [number, number][]; trail?: boolean }) => (
  <polyline className={trail ? 'r-trail' : 'r-path'} points={pts.map(([x, y]) => `${cx(x)},${cy(y)}`).join(' ')} markerEnd={trail ? undefined : 'url(#wallgo-rules-head)'} />
)
const Count = ({ x, y, n, mine }: { x: number; y: number; n: number; mine?: boolean }) => (
  <g className="r-count">
    <rect className={mine ? 'is-mine' : undefined} x={x - 20} y={y - 15} width="40" height="30" rx="15" />
    <text x={x} y={y + 7}>
      {n}
    </text>
  </g>
)

/** The four drawings, true to rules.ts: a move is two orthogonal steps at most, stopped by walls and stones. */
const ART = [
  () => (
    <Board cols={4} rows={4} label={t('ui.wallgo-rules-art-1')}>
      <Stone x={0} y={0} mine />
      <Stone x={3} y={0} />
      <Stone x={3} y={3} />
      <circle className="r-ghost" cx={cx(1)} cy={cy(2)} r={C * 0.35} />
      <path className="r-path" d={`M${cx(1)} ${cy(0) + 4}v${C - 14}`} markerEnd="url(#wallgo-rules-head)" />
    </Board>
  ),
  () => (
    <Board cols={4} rows={4} label={t('ui.wallgo-rules-art-2')}>
      <Selected x={1} y={2} />
      <Wall x={1} y={2} />
      <Stone x={2} y={2} />
      <Stone x={1} y={2} mine />
      {[[0, 1], [0, 2], [0, 3], [1, 3], [2, 3]].map(([x, y]) => (
        <Dot key={`${x},${y}`} x={x} y={y} />
      ))}
      <Path pts={[[1, 2], [1, 3], [2, 3]]} />
    </Board>
  ),
  () => (
    <Board cols={5} rows={4} label={t('ui.wallgo-rules-art-3')}>
      <Path pts={[[2, 3], [2, 2], [2, 1]]} trail />
      <Selected x={2} y={1} />
      <Stone x={3} y={0} />
      <Stone x={0} y={0} mine />
      <Build x={2} y={1} />
      <Build x={2} y={2} />
      <Build x={2} y={1} v />
      <Stone x={2} y={1} mine />
      <Wall x={3} y={1} v mine />
    </Board>
  ),
  () => (
    <Board cols={5} rows={4} label={t('ui.wallgo-rules-art-4')}>
      <rect className="r-zone-mine" x={P} y={P} width={3 * C} height={4 * C} />
      <rect className="r-zone-theirs" x={P + 3 * C} y={P} width={2 * C} height={4 * C} />
      <Wall x={3} y={0} v mine />
      <Wall x={3} y={1} v />
      <Wall x={3} y={2} v mine />
      <Wall x={3} y={3} v />
      <Stone x={0} y={1} mine />
      <Stone x={2} y={3} mine />
      <Stone x={4} y={0} />
      <Stone x={3} y={3} />
      <Count x={cx(1)} y={P + 2 * C} n={12} mine />
      <Count x={P + 4 * C} y={P + 2 * C} n={8} />
    </Board>
  ),
]

const LAST = ART.length - 1

/**
 * The duel's rules, one step at a time over the game (aria-modal): arrows between the steps, "J'ai compris" on the last,
 * Escape, the backdrop or the cross close it; the whole screen on a phone. The opener gets the focus back (onClose).
 */
export function RulesDialog({ onClose }: { onClose(): void }) {
  const [step, setStep] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const prev = useRef<HTMLButtonElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const done = useRef<HTMLButtonElement>(null)

  useEffect(() => box.current?.focus(), [])
  // an arrow that hides at an end hands its focus on (the browser drops it during the render): to "J'ai compris" at the last step, to the right arrow at the first
  const arrowFocused = useRef(false)
  useLayoutEffect(() => {
    if (!arrowFocused.current) return
    arrowFocused.current = false
    if (step === LAST) done.current?.focus()
    if (step === 0) next.current?.focus()
  }, [step])
  const go = (to: number, arrow: HTMLButtonElement) => {
    arrowFocused.current = document.activeElement === arrow
    setStep(to)
  }

  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return onClose()
    if (e.key !== 'Tab' || !box.current) return
    // the focus stays in the window
    const all = [...box.current.querySelectorAll<HTMLElement>('button')].filter(b => b.tabIndex >= 0)
    const [first, last] = [all[0], all[all.length - 1]]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  // out of the panel: its backdrop-filter would hold a fixed window inside it
  return createPortal(
    <div className="wallgo-rules-backdrop" onMouseDown={e => e.target === e.currentTarget && e.preventDefault()} onClick={e => e.target === e.currentTarget && e.detail < 2 && onClose()}>
      <div ref={box} className="wallgo-rules" role="dialog" aria-modal="true" aria-labelledby="wallgo-rules-title" tabIndex={-1} onKeyDown={keys}>
        <div className="wallgo-rules-head">
          <h2 id="wallgo-rules-title">{t('ui.wallgo-rules-title')}</h2>
          <button className="wallgo-rules-icon is-close" type="button" aria-label={t('ui.wallgo-rules-close')} onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="wallgo-rules-stage">
          {/* hidden rather than removed at the ends: the drawing does not move from one step to the next */}
          <button ref={prev} className={`wallgo-rules-icon${step === 0 ? ' is-hidden' : ''}`} type="button" aria-label={t('ui.wallgo-rules-prev')} aria-hidden={step === 0} tabIndex={step === 0 ? -1 : undefined} onClick={e => go(Math.max(0, step - 1), e.currentTarget)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <div className="wallgo-rules-art">{ART[step]()}</div>
          <button ref={next} className={`wallgo-rules-icon${step === LAST ? ' is-hidden' : ''}`} type="button" aria-label={t('ui.wallgo-rules-next')} aria-hidden={step === LAST} tabIndex={step === LAST ? -1 : undefined} onClick={e => go(Math.min(LAST, step + 1), e.currentTarget)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <p className="wallgo-rules-text" aria-live="polite">
          {t(`ui.wallgo-rules-${step + 1}`)}
        </p>
        <div className="wallgo-rules-foot">
          <ol className="wallgo-rules-dots" aria-hidden="true">
            {ART.map((_, i) => (
              <li key={i} className={i === step ? 'is-on' : undefined} />
            ))}
          </ol>
          <button ref={done} className={`btn${step === LAST ? '' : ' is-hidden'}`} type="button" aria-hidden={step !== LAST} tabIndex={step === LAST ? undefined : -1} onClick={onClose}>
            {t('ui.wallgo-rules-done')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
