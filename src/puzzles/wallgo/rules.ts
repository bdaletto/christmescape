/*! Adapted from Wall Go, https://github.com/schaoss/wall-go/blob/e4858fb/src/store/index.ts (placeStone, selectStone, moveTo, buildWall, without zustand nor undo) — (c) 2025 Gary Chu, MIT License (vendor/LICENSE) */
import { PLAYER_LIST, type GameSnapshot, type PlayerAction, type Pos, type WallDir } from './vendor/lib/types.ts'
import { advanceTurn, placingTurnIndex } from './vendor/store/actions.ts'
import { snapshotFromState } from './vendor/store/gameState.ts'
import { checkGameEnd } from './vendor/utils/game.ts'
import { isLegalMove } from './vendor/utils/move.ts'

export { makeInitialState } from './vendor/store/gameState.ts'
export type { GameSnapshot, Player, PlayerAction, Pos, WallDir } from './vendor/lib/types.ts'

const PLAYERS = [...PLAYER_LIST]

/** The cells a stone at `from` can reach with `steps` steps at most, as "x,y" keys. */
function reachable(state: GameSnapshot, from: Pos, steps: number): Set<string> {
  const legal = new Set<string>()
  for (let y = 0; y < state.board.length; y++)
    for (let x = 0; x < state.board.length; x++)
      if (isLegalMove(from, { x, y }, state.board, steps)) legal.add(`${x},${y}`)
  return legal
}

/** Placing phase: the player whose turn it is (R, B, B, R) puts a stone on a free cell. An illegal call returns `state`. */
export function placeStone(state: GameSnapshot, pos: Pos): GameSnapshot {
  if (state.phase !== 'placing' || state.board[pos.y][pos.x].stone) return state
  const total = Object.values(state.stonesPlaced).reduce((a, b) => a + b, 0)
  const player = state.players[placingTurnIndex(total, state.players.length)]
  const next = snapshotFromState(state)
  next.board[pos.y][pos.x].stone = player
  next.stonesPlaced[player]++
  next.turn = next.players[placingTurnIndex(total + 1, next.players.length)]
  if (Object.values(next.stonesPlaced).every(c => c === next.stonesLimit)) {
    next.phase = 'playing'
    next.turn = next.players[0] // R plays first, as in the original setPlayers
  }
  next.selected = undefined
  next.legal = new Set()
  next.stepsTaken = 0
  return next
}

/** Playing phase, before any step: select one of the player's stones and list where it can go. */
export function selectStone(state: GameSnapshot, pos: Pos): GameSnapshot {
  if (state.phase !== 'playing' || state.stepsTaken > 0 || state.board[pos.y][pos.x].stone !== state.turn) return state
  return { ...state, selected: pos, legal: reachable(state, pos, 2), stepsTaken: 0, skipReason: undefined }
}

/** Move the selected stone to a legal cell; with steps left, it may move again before its wall. */
export function moveTo(state: GameSnapshot, to: Pos): GameSnapshot {
  const { selected } = state
  if (state.phase !== 'playing' || !selected || !state.legal.has(`${to.x},${to.y}`)) return state
  const next = snapshotFromState(state)
  next.board[to.y][to.x].stone = next.board[selected.y][selected.x].stone
  next.board[selected.y][selected.x].stone = null
  next.stepsTaken = state.stepsTaken + Math.abs(to.x - selected.x) + Math.abs(to.y - selected.y)
  next.selected = to
  next.legal = next.stepsTaken < 2 ? reachable(next, to, 2 - next.stepsTaken) : new Set()
  next.skipReason = undefined
  return next
}

/** True when a wall can be built on side `dir` of `pos`: inside the board and not built yet. */
export function canBuildWall(state: GameSnapshot, pos: Pos, dir: WallDir): boolean {
  const { board } = state
  if (dir === 'top') return pos.y > 0 && board[pos.y][pos.x].wallTop === null
  if (dir === 'left') return pos.x > 0 && board[pos.y][pos.x].wallLeft === null
  if (dir === 'right') return pos.x + 1 < board.length && board[pos.y][pos.x + 1].wallLeft === null
  return pos.y + 1 < board.length && board[pos.y + 1][pos.x].wallTop === null
}

/** The mandatory wall beside the selected stone; ends the turn, the game, or skips a blocked player. */
export function buildWall(state: GameSnapshot, pos: Pos, dir: WallDir): GameSnapshot {
  const { selected, turn } = state
  if (state.phase !== 'playing' || !selected || selected.x !== pos.x || selected.y !== pos.y) return state
  if (!canBuildWall(state, pos, dir)) return state
  const next = snapshotFromState(state)
  if (dir === 'top') next.board[pos.y][pos.x].wallTop = turn
  else if (dir === 'left') next.board[pos.y][pos.x].wallLeft = turn
  else if (dir === 'right') next.board[pos.y][pos.x + 1].wallLeft = turn
  else next.board[pos.y + 1][pos.x].wallTop = turn
  next.selected = undefined
  next.legal = new Set()
  next.stepsTaken = 0
  next.skipReason = undefined
  const end = checkGameEnd(next.board, PLAYERS)
  if (end.finished) return { ...next, phase: 'finished', result: end }
  const { turn: nextTurn, skipReason } = advanceTurn(next.board, turn, PLAYERS)
  if (skipReason === 'allBlocked') return { ...next, phase: 'finished', result: { ...end, finished: true, tie: true } }
  return { ...next, turn: nextTurn, skipReason: nextTurn === turn ? 'skipped' : undefined }
}

/** Plays a whole action of an agent (the AI): a placement, a wall without moving, or a move and its wall. */
export function applyPlayerAction(state: GameSnapshot, action: PlayerAction): GameSnapshot {
  if (action.type === 'place') return placeStone(state, action.pos)
  if (action.type === 'wall' && action.dir) return buildWall(selectStone(state, action.from ?? action.pos), action.pos, action.dir)
  if (action.type === 'move' && action.from) {
    const moved = moveTo(selectStone(state, action.from), action.pos)
    return action.followUp ? applyPlayerAction(moved, action.followUp) : moved
  }
  return state
}
