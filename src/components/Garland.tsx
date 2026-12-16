import { t } from '../content/texts.ts'

// The bulbs' places on the cord, computed once in Edge by the algorithm of design/mockups/ui.js
// (getPointAtLength, which jsdom lacks), 2026-12-16.
const BULBS = [
  'translate(46.2 25.0) rotate(-8)',
  'translate(137.1 36.0) rotate(-4)',
  'translate(230.9 18.3) rotate(0)',
  'translate(322.8 36.0) rotate(4)',
  'translate(413.8 25.0) rotate(8)',
]

/** The progress: a garland of 5 bulbs, `lit` of them on, and its text "Doudou libéré : done sur total". */
export function Garland({ lit, done, total, showText = true }: { lit: number; done: number; total: number; showText?: boolean }) {
  return (
    <div className="garland">
      <svg viewBox="0 0 460 78" aria-hidden="true">
        <path className="cord" d="M0 6 C70 44 160 44 230 18 C300 44 390 44 460 6" />
        {BULBS.map((transform, i) => (
          <g key={i} transform={transform}>
            <rect className="cap" x="-5" y="0" width="10" height="9" rx="2" />
            <path className={i < lit ? 'on' : 'off'} d="M0 8 C-13 14 -14 34 0 44 C14 34 13 14 0 8Z" />
          </g>
        ))}
      </svg>
      {showText && <p className="progress-text">{t('ui.progress', { done, total })}</p>}
    </div>
  )
}
