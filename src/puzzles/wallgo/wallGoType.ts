import type { PuzzleType } from '../../game/types.ts'
import { WallGo } from './WallGo.tsx'

// Apart from WallGo.tsx, which then exports its component only (fast refresh).

/** The duel at Wall Go: loseLineId, a dialogue line said on a lost or tied game instead of the plain message (puzzles-6). */
export interface WallGoConfig {
  loseLineId?: string
}

function parse(config: unknown): WallGoConfig {
  const c = (config ?? {}) as Partial<WallGoConfig>
  if (c.loseLineId !== undefined && typeof c.loseLineId !== 'string') throw new Error('wallgo puzzle: loseLineId must be a text id')
  return c.loseLineId === undefined ? {} : { loseLineId: c.loseLineId }
}

export const WallGoType: PuzzleType<WallGoConfig> = { Component: WallGo, parse }
