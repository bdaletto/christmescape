import { steps } from '../content/steps.ts'
import type { Progress } from './progress.ts'
import type { StepId } from './types.ts'

export type Screen = 'home' | 'intro' | 'puzzle' | 'solved' | 'final'

export interface GameState {
  screen: Screen
  done: number
  hints: Partial<Record<StepId, number>>
  /** the solved screen of the last step done is open: a reload shows its dialogue again */
  solved: boolean
}

export type GameAction =
  | { type: 'start' }
  | { type: 'solve' }
  | { type: 'next' }
  | { type: 'showHint' } // game-engine-5: one more hint of the current step

/** The game opens on the home screen, with the saved progress. */
export const initialState = ({ done, hints, solved }: Progress): GameState => ({ screen: 'home', done, hints, solved: solved === true })

/** Nothing saved yet (no step done, no hint seen): a first visit, before the chalet; otherwise the home screen resumes. */
export const isFresh = ({ done, hints }: Pick<GameState, 'done' | 'hints'>) => done === 0 && !Object.values(hints).some(n => (n ?? 0) > 0)

/** The game state machine; an action that does not fit the screen changes nothing (a double "solve" counts once). */
export function reducer(state: GameState, action: GameAction): GameState {
  const allDone = (done: number) => done >= steps.length
  switch (action.type) {
    case 'start':
      // a first visit reads The Devil's note first; the resume does not play the entry again
      if (state.screen !== 'home') return state
      if (state.solved) return { ...state, screen: 'solved' }
      return { ...state, screen: allDone(state.done) ? 'final' : isFresh(state) ? 'intro' : 'puzzle' }
    case 'solve':
      return state.screen === 'puzzle' ? { ...state, screen: 'solved', done: state.done + 1, solved: true } : state
    case 'next':
      if (state.screen === 'intro') return { ...state, screen: 'puzzle' }
      return state.screen === 'solved' ? { ...state, screen: allDone(state.done) ? 'final' : 'puzzle', solved: false } : state
    case 'showHint': {
      if (state.screen !== 'puzzle') return state
      const step = steps[state.done]
      const seen = state.hints[step.id] ?? 0
      return seen < step.hints.length ? { ...state, hints: { ...state.hints, [step.id]: seen + 1 } } : state
    }
  }
}
