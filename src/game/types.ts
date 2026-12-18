import type { ReactElement } from 'react'

export type StepId = 'step1' | 'step2' | 'step3' | 'step4' | 'step5'

export interface StepContent {
  id: StepId
  /** type: a key of puzzleTypes */
  puzzle: { type: string; config: unknown }
  /** hashAnswer(id, answer) for each accepted form ("60", "60 km/h") */
  answerHashes: string[]
  /** 0 to 3 hints, in order */
  hints: string[]
}

export interface PuzzleProps<C> {
  stepId: StepId
  config: C
  /** true: the step is solved (the engine moves on by itself) */
  check(candidate: string): Promise<boolean>
}

export interface PuzzleType<C> {
  Component: (props: PuzzleProps<C>) => ReactElement
  /** throws a readable Error when the config does not fit (checked when the content loads) */
  parse(config: unknown): C
}
