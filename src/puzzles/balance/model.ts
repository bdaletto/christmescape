// The cellar balance: eight wheels, one hollow (lighter), two weighings.
// The hollow wheel is never fixed: The Devil answers each weighing with the outcome that keeps the most
// wheels possible (an adversary), so a wheel is right only once the weighings leave no other choice.

export const WHEELS = [1, 2, 3, 4, 5, 6, 7, 8]
export const MAX_WEIGHINGS = 2

/** left / right: that plate is lighter and goes up; balance: the beam stays level. */
export type Outcome = 'left' | 'right' | 'balance'

export interface Weighing {
  left: number[]
  right: number[]
  outcome: Outcome
}

export interface BalanceState {
  /** the wheels that can still be the hollow one */
  candidates: number[]
  weighings: Weighing[]
}

export type WeighRefusal = 'empty' | 'unequal' | 'locked'

export const start = (): BalanceState => ({ candidates: [...WHEELS], weighings: [] })

/** The next state, or why the weighing is refused. random: ties are drawn (injected by the tests). */
export function weigh(state: BalanceState, left: number[], right: number[], random = Math.random): BalanceState | WeighRefusal {
  if (state.weighings.length >= MAX_WEIGHINGS) return 'locked'
  if (!left.length || !right.length) return 'empty'
  if (left.length !== right.length) return 'unequal'
  if (left.some(w => right.includes(w))) throw new Error('balance: a wheel cannot be on both plates')
  const kept: Record<Outcome, number[]> = {
    left: state.candidates.filter(c => left.includes(c)),
    right: state.candidates.filter(c => right.includes(c)),
    balance: state.candidates.filter(c => !left.includes(c) && !right.includes(c)),
  }
  const most = Math.max(...Object.values(kept).map(k => k.length))
  const ties = (Object.keys(kept) as Outcome[]).filter(o => kept[o].length === most)
  const outcome = ties[Math.min(ties.length - 1, Math.floor(random() * ties.length))]
  return { candidates: kept[outcome], weighings: [...state.weighings, { left: [...left], right: [...right], outcome }] }
}

/** proved: the weighings leave only this wheel; not-yet: a weighing is left; wrong: none left and not proved. */
export function verdict(state: BalanceState, wheel: number): 'proved' | 'not-yet' | 'wrong' {
  if (state.candidates.length === 1 && state.candidates[0] === wheel) return 'proved'
  return state.weighings.length < MAX_WEIGHINGS ? 'not-yet' : 'wrong'
}
