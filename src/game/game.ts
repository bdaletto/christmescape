import { steps } from '../content/steps.ts'
import type { Progress } from './progress.ts'
import type { StepId } from './types.ts'

export type Screen = 'home' | 'puzzle' | 'solved' | 'final'

export interface GameState {
  screen: Screen
  done: number
  hints: Partial<Record<StepId, number>>
}

export type GameAction =
  | { type: 'start' }
  | { type: 'solve' }
  | { type: 'next' }
  | { type: 'showHint' } // game-engine-5: one more hint of the current step

/** The game opens on the home screen, with the saved progress. */
export const initialState = ({ done, hints }: Progress): GameState => ({ screen: 'home', done, hints })

/** The game state machine; an action that does not fit the screen changes nothing (a double "solve" counts once). */
export function reducer(state: GameState, action: GameAction): GameState {
  const allDone = (done: number) => done >= steps.length
  switch (action.type) {
    case 'start':
      return state.screen === 'home' ? { ...state, screen: allDone(state.done) ? 'final' : 'puzzle' } : state
    case 'solve':
      return state.screen === 'puzzle' ? { ...state, screen: 'solved', done: state.done + 1 } : state
    case 'next':
      return state.screen === 'solved' ? { ...state, screen: allDone(state.done) ? 'final' : 'puzzle' } : state
    case 'showHint': {
      if (state.screen !== 'puzzle') return state
      const step = steps[state.done]
      const seen = state.hints[step.id] ?? 0
      return seen < step.hints.length ? { ...state, hints: { ...state.hints, [step.id]: seen + 1 } } : state
    }
  }
}
