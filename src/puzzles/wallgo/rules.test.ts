import { describe, expect, test } from 'vitest'
import { applyPlayerAction, buildWall, makeInitialState, moveTo, placeStone, selectStone, type GameSnapshot } from './rules.ts'
import { advanceTurn } from './vendor/store/actions.ts'

/** The game after the four placements, R in (0,3) and (6,3), B in (3,0) and (3,6). */
function afterPlacing(): GameSnapshot {
  let s = makeInitialState()
  for (const pos of [{ x: 0, y: 3 }, { x: 3, y: 0 }, { x: 3, y: 6 }, { x: 6, y: 3 }]) s = placeStone(s, pos)
  return s
}

/**
 * R in (6,2), B in (0,4), a wall under row 2 with a gap under (6,2), R to play: R closes the gap with its wall.
 * With `sealRow6`, row 6 is walled off and empty (no one's): 21 cells each, a tie.
 */
function nearEnd(sealRow6: boolean): GameSnapshot {
  const s = makeInitialState()
  s.board.forEach(row => row.forEach(cell => { cell.stone = null }))
  s.board[2][6].stone = 'R'
  s.board[4][0].stone = 'B'
  for (let x = 0; x < 6; x++) s.board[3][x].wallTop = 'B'
  if (sealRow6) for (let x = 0; x < 7; x++) s.board[6][x].wallTop = 'B'
  return { ...s, phase: 'playing', turn: 'R' }
}

describe('Wall Go rules', () => {
  test('two more stones each, in the order R, B, B, R, then R plays first', () => {
    let s = makeInitialState()
    const placed: string[] = []
    for (const pos of [{ x: 0, y: 3 }, { x: 3, y: 0 }, { x: 3, y: 6 }, { x: 6, y: 3 }]) {
      placed.push(s.turn)
      s = placeStone(s, pos)
    }
    expect(placed).toEqual(['R', 'B', 'B', 'R'])
    expect(s.board[0][3].stone).toBe('B')
    expect(s.board[3][6].stone).toBe('R')
    expect(s.phase).toBe('playing')
    expect(s.turn).toBe('R')
  })

  test('a stone cannot be placed on another one', () => {
    const s = makeInitialState()
    expect(placeStone(s, { x: 1, y: 1 })).toBe(s)
  })

  test('a stone moves two cells at most', () => {
    const s = selectStone(afterPlacing(), { x: 1, y: 1 })
    expect(s.legal.has('1,3')).toBe(true)
    expect(s.legal.has('1,4')).toBe(false)
    expect(moveTo(s, { x: 1, y: 4 })).toBe(s)
    expect(moveTo(s, { x: 1, y: 3 }).board[3][1].stone).toBe('R')
  })

  test('only the player whose turn it is selects a stone', () => {
    const s = afterPlacing()
    expect(selectStone(s, { x: 5, y: 1 })).toBe(s)
  })

  test('the wall is mandatory after the move: the turn changes only with it', () => {
    let s = moveTo(selectStone(afterPlacing(), { x: 1, y: 1 }), { x: 1, y: 3 })
    expect(s.turn).toBe('R')
    expect(s.legal.size).toBe(0)
    expect(selectStone(s, { x: 5, y: 5 })).toBe(s)
    expect(buildWall(s, { x: 2, y: 2 }, 'top')).toBe(s)
    s = buildWall(s, { x: 1, y: 3 }, 'right')
    expect(s.board[3][2].wallLeft).toBe('R')
    expect(s.turn).toBe('B')
  })

  test('a wall without moving, and a move of one cell then another', () => {
    let s = buildWall(selectStone(afterPlacing(), { x: 1, y: 1 }), { x: 1, y: 1 }, 'top')
    expect(s.board[1][1].wallTop).toBe('R')
    expect(s.turn).toBe('B')
    s = moveTo(selectStone(s, { x: 5, y: 1 }), { x: 5, y: 2 })
    expect(s.legal.has('5,3')).toBe(true)
    s = moveTo(s, { x: 5, y: 3 })
    expect(s.stepsTaken).toBe(2)
  })

  test('a wall cannot go on the edge of the board nor twice', () => {
    const s = selectStone(afterPlacing(), { x: 0, y: 3 })
    expect(buildWall(s, { x: 0, y: 3 }, 'left')).toBe(s)
    const walled = buildWall(s, { x: 0, y: 3 }, 'top')
    const again = selectStone({ ...walled, turn: 'R' }, { x: 0, y: 3 })
    expect(buildWall(again, { x: 0, y: 3 }, 'top')).toBe(again)
  })

  test('a blocked player passes its turn; two blocked players end in a tie', () => {
    const { board } = makeInitialState()
    board.forEach(row => row.forEach(cell => { cell.stone = null }))
    board[0][0].stone = 'B'
    board[0][1].wallLeft = 'R'
    board[1][0].wallTop = 'R'
    board[6][6].stone = 'R'
    expect(advanceTurn(board, 'R', ['R', 'B'])).toEqual({ turn: 'R' })
    board[6][6].wallTop = 'B'
    board[6][6].wallLeft = 'B'
    expect(advanceTurn(board, 'R', ['R', 'B'])).toEqual({ turn: 'R', skipReason: 'allBlocked' })
  })

  test('the game ends when every closed zone holds one colour only; the most cells wins', () => {
    const s = applyPlayerAction(nearEnd(false), { type: 'wall', from: { x: 6, y: 2 }, pos: { x: 6, y: 2 }, dir: 'bottom' })
    expect(s.phase).toBe('finished')
    expect(s.result).toMatchObject({ finished: true, winner: 'B', score: { R: 21, B: 28 } })
  })

  test('equal zones end in a tie', () => {
    const before = nearEnd(true)
    expect(before.phase).toBe('playing')
    const s = applyPlayerAction(before, { type: 'wall', from: { x: 6, y: 2 }, pos: { x: 6, y: 2 }, dir: 'bottom' })
    expect(s.result).toMatchObject({ finished: true, tie: true, score: { R: 21, B: 21 } })
  })

  test('an agent move and its wall are played as one action', () => {
    const s = applyPlayerAction(afterPlacing(), {
      type: 'move', from: { x: 1, y: 1 }, pos: { x: 2, y: 2 },
      followUp: { type: 'wall', from: { x: 2, y: 2 }, pos: { x: 2, y: 2 }, dir: 'left' },
    })
    expect(s.board[2][2].stone).toBe('R')
    expect(s.board[2][2].wallLeft).toBe('R')
    expect(s.turn).toBe('B')
  })
})
