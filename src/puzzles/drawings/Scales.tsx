import { DIGITS, SEGMENTS, type Segment } from './segments.ts'

// Each segment's box in a 60 x 110 digit, 10 thick.
const BOX: Record<Segment, [number, number, number, number]> = {
  a: [10, 0, 40, 10],
  b: [50, 10, 10, 40],
  c: [50, 60, 10, 40],
  d: [10, 100, 40, 10],
  e: [0, 60, 10, 40],
  f: [0, 10, 10, 40],
  g: [10, 50, 40, 10],
}

/** One kitchen scale with its mound of sugar, its display showing the digit read; e, dead, drawn hollow. */
function Scale({ cx, shown, sugar }: { cx: number; shown: number; sugar: number }) {
  const lit = DIGITS[shown]
  return (
    <g>
      <path className="drawing-snow" d={`M${cx - sugar} 132Q${cx} ${132 - sugar * 1.2} ${cx + sugar} 132Z`} />
      <rect className="drawing-rock" x={cx - 90} y="130" width="180" height="14" rx="7" />
      <rect className="drawing-wood-dark" x={cx - 8} y="144" width="16" height="10" />
      <rect className="drawing-scale" x={cx - 100} y="152" width="200" height="118" rx="18" />
      <rect className="drawing-screen" x={cx - 52} y="164" width="104" height="96" rx="8" />
      <g transform={`translate(${cx - 34} 170) scale(0.76)`}>
        {SEGMENTS.map(s => {
          const [x, y, w, h] = BOX[s]
          const cls = s === 'e' ? 'drawing-seg-dead' : lit.includes(s) ? 'drawing-seg-on' : 'drawing-seg-off'
          return <rect key={s} className={cls} x={x} y={y} width={w} height={h} rx="4" />
        })}
      </g>
      <text className="drawing-seg-unit" x={cx + 34} y="252">g</text>
    </g>
  )
}

/** The two kitchen scales of riddle 2, both with a dead bottom-left segment, reading 9 and 5 (puzzles-2). */
export function Scales() {
  return (
    <svg viewBox="0 80 520 220" role="img" aria-label="Deux balances de cuisine, chacune avec un tas de sucre. Celle de gauche affiche 9 g, celle de droite 5 g. Sur les deux afficheurs, le segment en bas à gauche est éteint, cassé.">
      <rect className="drawing-wood" x="0" y="270" width="520" height="30" />
      <Scale cx={130} shown={9} sugar={62} />
      <Scale cx={390} shown={5} sugar={50} />
    </svg>
  )
}
