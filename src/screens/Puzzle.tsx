import { useEffect, useRef } from 'react'
import { t } from '../content/texts.ts'
import { checkAnswer } from '../game/answer.ts'
import type { StepContent } from '../game/types.ts'
import { puzzleTypes } from '../puzzles/index.ts'

/** The puzzle screen: the step's title and intro, then its puzzle type (view 1 of design/mockups/puzzle.html). */
export function Puzzle({ step, onSolve }: { step: StepContent; onSolve(): void }) {
  const type = puzzleTypes[step.puzzle.type]
  const check = async (candidate: string) => {
    const ok = await checkAnswer(step, candidate)
    if (ok) onSolve()
    return ok
  }
  return (
    <main className="panel glass">
      <h2>{t(`${step.id}.title`)}</h2>
      <p>{t(`${step.id}.intro`)}</p>
      <div className="stack">
        <type.Component stepId={step.id} config={type.parse(step.puzzle.config)} check={check} />
      </div>
    </main>
  )
}

/** The step solved: Doudou's line and "Continuer" (game-engine-5 turns it into his dialogue). */
export function Solved({ step, onNext }: { step: StepContent; onNext(): void }) {
  const next = useRef<HTMLButtonElement>(null)
  useEffect(() => next.current?.focus(), [])
  return (
    <main className="panel glass">
      <p>{t(`${step.id}.success`)}</p>
      <button ref={next} className="btn" type="button" onClick={onNext}>{t('ui.next')}</button>
    </main>
  )
}
