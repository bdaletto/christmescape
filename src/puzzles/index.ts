import type { PuzzleType } from '../game/types.ts'
import { BalanceType } from './balance/balanceType.ts'
import { MazePuzzleType } from './maze/mazePuzzleType.ts'
import { TextPuzzleType } from './textPuzzleType.ts'
import { WallGoType } from './wallgo/wallGoType.ts'

/** The puzzle types, by the key that the content writes in puzzle.type (any: each type has its own config). */
export const puzzleTypes: Record<string, PuzzleType<any>> = { text: TextPuzzleType, balance: BalanceType, maze: MazePuzzleType, wallgo: WallGoType }
