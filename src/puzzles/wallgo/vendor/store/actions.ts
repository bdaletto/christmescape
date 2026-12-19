/*! From Wall Go, https://github.com/schaoss/wall-go/blob/e4858fb/src/store/actions.ts — (c) 2025 Gary Chu, MIT License (vendor/LICENSE) */
import { playerHasMove } from '../utils/player.ts'
import type { Player, Cell } from '../lib/types.ts'

export function placingTurnIndex(totalPlaced: number, playerCount: number) {
  const round = Math.floor(totalPlaced / playerCount)
  const idx = totalPlaced % playerCount
  return round % 2 === 0 ? idx : playerCount - 1 - idx
}

export function advanceTurn(board: Cell[][], current: Player, PLAYERS: Player[]) {
  let idx = PLAYERS.indexOf(current)
  for (let i = 0; i < PLAYERS.length; i++) {
    idx = (idx + 1) % PLAYERS.length
    const p = PLAYERS[idx]
    if (playerHasMove(board, p)) {
      return { turn: p }
    }
  }
  return { turn: current, skipReason: 'allBlocked' as const }
}
