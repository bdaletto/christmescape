import type { PuzzleType } from '../../game/types.ts'
import { Balance } from './Balance.tsx'

// Apart from Balance.tsx, which then exports its component only (fast refresh).

/** The cellar balance: its prompt (the wheels, plates and texts are the same for any step). */
export interface BalanceConfig {
  prompt: string
}

function parse(config: unknown): BalanceConfig {
  const c = config as Partial<BalanceConfig> | null
  if (typeof c?.prompt !== 'string' || !c.prompt) throw new Error('balance puzzle: config needs a prompt')
  return { prompt: c.prompt }
}

export const BalanceType: PuzzleType<BalanceConfig> = { Component: Balance, parse }
