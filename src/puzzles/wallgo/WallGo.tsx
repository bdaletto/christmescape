import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { t } from '../../content/texts.ts'
import type { PuzzleProps } from '../../game/types.ts'
import { applyPlayerAction, buildWall, canBuildWall, makeInitialState, moveTo, placeStone, selectStone, type GameSnapshot, type PlayerAction, type Pos, type WallDir } from './rules.ts'
import { getLegalActions, getRandomAction } from './vendor/utils/ai.ts'
import type { WallGoConfig } from './wallGoType.ts'

/** The computer's side: Pipoune plays R and starts. */
const AI = 'B'
const SIZE = 7
const DIRS: WallDir[] = ['top', 'left', 'right', 'bottom']
const CELLS = Array.from({ length: SIZE * SIZE }, (_, i) => ({ x: i % SIZE, y: Math.floor(i / SIZE) }))

export type Opponent = (state: GameSnapshot) => Promise<PlayerAction>

/** A position on the board as CSS variables (--x, --y in cells), for the walls laid over the grid. */
const at = (x: number, y: number) => ({ '--x': x, '--y': y }) as CSSProperties

/** The duel at Wall Go against the computer, which thinks in a Web Worker (`opponent` replaces it in the tests). */
export function WallGo({ opponent }: PuzzleProps<WallGoConfig> & { opponent?: Opponent }) {
  const [state, setState] = useState<GameSnapshot>(makeInitialState)
  const [rulesOpen, setRulesOpen] = useState(false)
  const worker = useRef<Worker | null>(null)
  // the request for the state being thought about: StrictMode's second effect run reuses it
  const pending = useRef<{ state: GameSnapshot; action: Promise<PlayerAction> } | null>(null)

  useEffect(
    () => () => {
      worker.current?.terminate()
      worker.current = null
    },
    [],
  )

  useEffect(() => {
    if (state.phase === 'finished' || state.turn !== AI) return
    if (pending.current?.state !== state) {
      const ask: Opponent =
        opponent ??
        (s =>
          new Promise((resolve, reject) => {
            const w = (worker.current ??= new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' }))
            w.onmessage = (e: MessageEvent<{ action?: PlayerAction; error?: string }>) => (e.data.action ? resolve(e.data.action) : reject(new Error(e.data.error)))
            w.onerror = e => reject(new Error(e.message))
            w.postMessage({ ...s, legal: [...s.legal] })
          }))
      // a worker that fails still plays: a random legal move rather than a game stuck on "thinking"
      pending.current = { state, action: ask(state).catch(() => getRandomAction(getLegalActions(state))!) }
    }
    let live = true
    void pending.current.action.then(action => live && setState(s => (s === state ? applyPlayerAction(s, action) : s)))
    return () => {
      live = false
    }
  }, [state, opponent])

  const finished = state.phase === 'finished'
  const myTurn = !finished && state.turn !== AI
  const { selected } = state

  const touch = ({ x, y }: Pos) => {
    if (state.phase === 'placing') return setState(placeStone(state, { x, y }))
    if (state.board[y][x].stone === state.turn) return setState(selectStone(state, { x, y }))
    if (selected) setState(moveTo(state, { x, y }))
  }

  const status = finished
    ? t('ui.wallgo-score', { me: state.result?.score?.R ?? 0, them: state.result?.score?.B ?? 0 })
    : !myTurn
      ? t('ui.wallgo-thinking')
      : state.phase === 'placing'
        ? t('ui.wallgo-place')
        : selected && state.stepsTaken > 0
          ? t('ui.wallgo-wall')
          : t('ui.wallgo-move')

  return (
    <div className="wallgo">
      <div className="wallgo-board" data-probe="interactive" role="group" aria-label={t('step5.title')}>
        {CELLS.map(({ x, y }) => {
          const stone = state.board[y][x].stone
          const isSelected = selected?.x === x && selected.y === y
          const name = t('ui.wallgo-cell', { row: y + 1, col: x + 1 })
          return (
            <button
              key={`${x},${y}`}
              type="button"
              className={`wallgo-cell${state.legal.has(`${x},${y}`) ? ' is-legal' : ''}${isSelected ? ' is-selected' : ''}`}
              disabled={!myTurn}
              aria-label={stone ? `${name}, ${t(stone === AI ? 'ui.wallgo-theirs' : 'ui.wallgo-mine')}` : name}
              aria-pressed={isSelected}
              onClick={() => touch({ x, y })}
            >
              {stone && <span className={`wallgo-stone ${stone === AI ? 'is-theirs' : 'is-mine'}`} />}
            </button>
          )
        })}
        {CELLS.flatMap(({ x, y }) => {
          const { wallTop, wallLeft } = state.board[y][x]
          return [
            wallTop && <span key={`t${x},${y}`} className={`wallgo-wall is-h ${wallTop === AI ? 'is-theirs' : 'is-mine'}`} style={at(x, y)} />,
            wallLeft && <span key={`l${x},${y}`} className={`wallgo-wall is-v ${wallLeft === AI ? 'is-theirs' : 'is-mine'}`} style={at(x, y)} />,
          ]
        })}
        {myTurn &&
          selected &&
          DIRS.filter(dir => canBuildWall(state, selected, dir)).map(dir => (
            <button
              key={dir}
              type="button"
              className={`wallgo-build ${dir === 'top' || dir === 'bottom' ? 'is-h' : 'is-v'}`}
              style={at(selected.x + (dir === 'right' ? 1 : 0), selected.y + (dir === 'bottom' ? 1 : 0))}
              aria-label={t(`ui.wallgo-wall-${dir}`)}
              onClick={() => setState(buildWall(state, selected, dir))}
            />
          ))}
      </div>
      <p className="wallgo-credits">{t('ui.wallgo-credits')}</p>
      <p className="wallgo-status" role="status">
        {status}
      </p>
      <button className="btn btn-ghost wallgo-rules-toggle" type="button" aria-expanded={rulesOpen} onClick={() => setRulesOpen(o => !o)}>
        {t('ui.wallgo-rules')}
      </button>
      {rulesOpen && (
        <ul className="wallgo-rules">
          {[1, 2, 3].map(n => (
            <li key={n}>{t(`ui.wallgo-rules-${n}`)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
