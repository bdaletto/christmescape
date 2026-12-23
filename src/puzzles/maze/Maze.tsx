import { useRef, useState, type PointerEvent } from 'react'
import { t } from '../../content/texts.ts'
import type { PuzzleProps } from '../../game/types.ts'
import type { MazeConfig } from './mazePuzzleType.ts'
import { plan, type Junction, type Letter } from './plan.ts'

const LETTERS = Object.keys(plan.links) as Letter[]
// the drawing, in SVG units: S between junctions, M around the grid, TOP above it for the roof (as tight as the labels allow)
const S = 48, M = 30, TOP = 60
const W = 2 * M + (plan.cols - 1) * S
const FLOOR = TOP + (plan.rows - 1) * S + 22 // bottom of the house, just under the valves
const H = FLOOR + 16 // room for « cave » under the house, where no pipe goes

const xy = (j: Junction): [number, number] => {
  if (j === 'roof') return [W / 2, TOP - 52]
  const [c, r] = j.split(',').map(Number)
  return [M + c * S, TOP + r * S]
}
const key = (a: Junction, b: Junction) => (a < b ? `${a}|${b}` : `${b}|${a}`)
const pipeAt = new Map(plan.pipes.map(([a, b], i) => [key(a, b), i]))
/** a bridge's upper pipe: horizontal and two cells long */
const isOver = ([a, b]: [Junction, Junction]) => a !== 'roof' && b !== 'roof' && xy(a)[1] === xy(b)[1] && Math.abs(xy(a)[0] - xy(b)[0]) === 2 * S
const junctions = [...new Set(plan.pipes.flat())]
const next = new Map<Junction, Junction[]>()
for (const [a, b] of plan.pipes) {
  next.set(a, [...(next.get(a) ?? []), b])
  next.set(b, [...(next.get(b) ?? []), a])
}
const ends = new Map<Junction, Letter>(LETTERS.flatMap(l => plan.links[l].map(j => [j, l] as [Junction, Letter])))

type Paths = Record<Letter, Junction[]>
const empty = (): Paths => ({ A: [], B: [], C: [] })

/** The path of `l` once the finger reaches `j`: one pipe more, one less (going back), or unchanged (refused). */
function extend(paths: Paths, l: Letter, j: Junction): Junction[] {
  const path = paths[l]
  const last = path[path.length - 1]
  if (j === last) return path
  if (j === path[path.length - 2]) return path.slice(0, -1)
  if (last === plan.links[l][1] || !pipeAt.has(key(last, j))) return path
  if (LETTERS.some(o => paths[o].includes(j))) return path // a junction takes one colour only
  if (ends.has(j) && ends.get(j) !== l) return path // nor another link's valve or exit
  return [...path, j]
}

/**
 * Like extend, but a fast finger or mouse may skip a corner: a junction two pipes away, through exactly one
 * junction the path could take, takes both pipes (and two back, going back).
 */
function reach(paths: Paths, l: Letter, j: Junction): Junction[] {
  const path = paths[l]
  const once = extend(paths, l, j)
  if (once !== path) return once
  if (j === path[path.length - 3]) return path.slice(0, -2)
  const last = path[path.length - 1]
  const via = (next.get(last) ?? []).filter(k => next.get(k)?.includes(j) && extend(paths, l, k) !== path)
  if (via.length !== 1) return path
  const step = extend(paths, l, via[0])
  const twice = extend({ ...paths, [l]: step }, l, j)
  return twice === step ? path : twice
}

/** The cellar's pipe plan: colour the links with a finger or the mouse, then answer A, B or C. */
export function Maze({ config, check }: PuzzleProps<MazeConfig>) {
  const [paths, setPaths] = useState<Paths>(empty)
  const [active, setActive] = useState<Letter | null>(null)
  const [wrong, setWrong] = useState(false)
  const [busy, setBusy] = useState(false)
  const drawing = useRef<Letter | null>(null)
  const checking = useRef(false)

  const owner = new Map<number, Letter>()
  for (const l of LETTERS) paths[l].forEach((j, k) => k && owner.set(pipeAt.get(key(paths[l][k - 1], j))!, l))

  const svgRef = useRef<SVGSVGElement>(null)
  /** The junction nearest to a point of the screen, the roof included, within 0.6 of a cell. */
  const junctionAt = (x: number, y: number) => {
    const m = svgRef.current?.getScreenCTM()
    if (!m) return undefined
    // the plan is only scaled and moved, never turned
    const px = (x - m.e) / m.a, py = (y - m.f) / m.d
    let best: Junction | undefined, d = 0.6 * S
    for (const j of junctions) {
      const [jx, jy] = xy(j)
      const dj = Math.hypot(jx - px, jy - py)
      if (dj < d) [best, d] = [j, dj]
    }
    return best
  }

  const down = (e: PointerEvent<SVGSVGElement>) => {
    const j = junctionAt(e.clientX, e.clientY)
    if (!j) return
    // a valve, or the end of a coloured path, picks that colour up
    const l = LETTERS.find(o => (paths[o].length ? paths[o][paths[o].length - 1] === j : plan.links[o][0] === j))
    if (!l) return
    setActive(l)
    drawing.current = l
    if (!paths[l].length) setPaths(p => ({ ...p, [l]: [j] }))
  }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const l = drawing.current
    if (!l) return
    // a mouse let go off the plan sent no pointerup here: no button held ends the drawing
    if (e.buttons === 0) {
      drawing.current = null
      return
    }
    // the nearest junction, not the element under the finger: a corner cut short still counts
    const j = junctionAt(e.clientX, e.clientY)
    if (j) setPaths(p => ({ ...p, [l]: reach(p, l, j) }))
  }
  const up = () => {
    drawing.current = null
  }

  const answer = async (l: Letter) => {
    if (checking.current) return
    checking.current = true
    setBusy(true)
    setWrong(false)
    // a check that throws (crypto.subtle is missing outside https) counts as a wrong answer, never a locked button
    const ok = await check(l).catch(() => false)
    checking.current = false
    if (!ok) {
      setWrong(true)
      setBusy(false)
    }
  }

  /** One coat on every pipe, or on the coloured ones only: each coat covers the whole plan before the next, so the joints stay open. */
  const coat = (name: string, colouredOnly = false) =>
    plan.pipes.map(([a, b], i) => {
      const [x1, y1] = xy(a), [x2, y2] = xy(b)
      const l = owner.get(i)
      if (colouredOnly && !l) return null
      const paint = name === 'maze-paint' && l
      return <line key={`${name}${i}`} className={paint ? `${name} maze-${l.toLowerCase()}` : name} data-pipe={paint ? i : undefined} x1={x1} y1={y1} x2={x2} y2={y2} />
    })
  /** The middle of a bridge, drawn again: its upper pipe cuts the one below it, colour included. */
  const bridge = ([a, b]: [Junction, Junction], i: number) => {
    const l = owner.get(i)
    const mx = (xy(a)[0] + xy(b)[0]) / 2, y = xy(a)[1]
    const layers = ['maze-cut', 'maze-edge', 'maze-pipe', 'maze-shine', ...(l ? ['maze-casing', `maze-over maze-${l.toLowerCase()}`] : [])]
    // each layer a little longer than the one before, to cover its blurred ends: no thin line across the pipe
    return <g key={i} className="maze-bridge">{layers.map((c, k) => <line key={c} className={c} x1={mx - 13 - 1.5 * k} y1={y} x2={mx + 13 + 1.5 * k} y2={y} />)}</g>
  }

  return (
    <div className="maze">
      <p className="maze-prompt">{config.prompt}</p>
      <div className="maze-body">
        <div className="maze-inner">
          <svg
            data-probe="interactive"
            ref={svgRef}
          className="maze-plan"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={t('step4.title')}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <rect className="maze-house" x={M - 20} y={TOP - 20} width={W - 2 * M + 40} height={FLOOR - TOP + 20} rx={8} />
            <line className="maze-floor" x1={M - 20} y1={TOP + (plan.rows - 1.5) * S} x2={W - M + 20} y2={TOP + (plan.rows - 1.5) * S} />
            <text className="maze-label" x={W / 2} y={TOP - 26}>{t('ui.maze-roof')}</text>
            <text className="maze-label" x={W / 2} y={H - 3}>{t('ui.maze-cellar')}</text>
            {coat('maze-edge')}
            {coat('maze-pipe')}
            {coat('maze-shine')}
            {coat('maze-casing', true)}
            {coat('maze-paint', true)}
            {plan.pipes.map((p, i) => (isOver(p) ? bridge(p, i) : null))}
            {LETTERS.map(l =>
              plan.links[l].map((j, k) => {
                const [cx, cy] = xy(j)
                return (
                  <g key={j} className={`maze-end maze-${l.toLowerCase()}${k ? ' is-exit' : ''}${!k && active === l ? ' is-active' : ''}`}>
                    <circle cx={cx} cy={cy} r={15} />
                    <text x={cx} y={cy + 6}>{k ? `${l}′` : l}</text>
                  </g>
                )
              }),
            )}
            {/* touch targets, 44 units wide, on top of everything */}
            {junctions.map(j => {
              const [cx, cy] = xy(j)
              return <circle key={j} className="maze-hit" data-j={j} cx={cx} cy={cy} r={22} />
            })}
          </svg>
          <div className="maze-controls">
            <button className="btn btn-ghost" type="button" disabled={!active} onClick={() => active && setPaths(p => ({ ...p, [active]: [] }))}>
              {t('ui.maze-clear')}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setPaths(empty())}>
              {t('ui.maze-clear-all')}
            </button>
          </div>
          {/* the answer apart from the tools, each letter as its valve on the plan, whatever is coloured */}
          <div className="maze-answer" role="group" aria-labelledby="maze-answer">
            <span id="maze-answer">{t('ui.answer-placeholder')}</span>
            {LETTERS.map(l => (
              <button key={l} className={`btn btn-ghost maze-${l.toLowerCase()}`} type="button" disabled={busy} onClick={() => void answer(l)}>
                <span>{l}</span>
              </button>
            ))}
            {wrong && <p className="wrong" role="alert">{t('ui.wrong')}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
