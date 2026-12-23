import { type ReactNode, useEffect, useState } from 'react'
import { Dialogue, type DialogueLine } from '../components/Dialogue.tsx'
import { HintRow } from '../components/HintRow.tsx'
import { RescueField } from '../components/RescueField.tsx'
import { rescueHash } from '../content/steps.ts'
import { t } from '../content/texts.ts'
import { checkAnswer } from '../game/answer.ts'
import { assetUrl, preload } from '../game/assets.ts'
import { doudouSlot } from '../game/doudou.ts'
import { play } from '../game/sound.ts'
import type { StepContent } from '../game/types.ts'
import { puzzleTypes } from '../puzzles/index.ts'
import { SLIDE_MS, SLIDE_OUT_MS } from '../scene/scene.ts'
import { FLIGHT_MS, LOOK_MS, TITLE_MS } from './arrival.ts'

/** A dialogue line whose text is the scenario text of the same id. */
const said = (lineId: string): DialogueLine => ({ lineId, text: [t(lineId)] })

// The Devil waits at step 5: his arrival is told before the puzzle, which then shows its title only.
const DEVIL_STEP = 'step5'
// The Devil seated across the table, and running away (decision-log 2026-12-20 13:54); undefined while an image is missing
const DEVIL_SEATED = assetUrl('devil-assis.webp')
const DEVIL_RUNNING = assetUrl('devil-fuite.webp')

/**
 * The Devil seated across the coffee table, in the duel's dark room (game-engine-13): the lamp over him, his chair, and the
 * table in front of him, where the board lies; placed by the --duel-* variables of game.css, shared with the board.
 */
function DuelStage({ running = false, entering = false }: { running?: boolean; entering?: boolean }) {
  return (
    <div className={entering ? 'duel-stage is-entering' : 'duel-stage'} aria-hidden="true">
      <div className="duel-lamp" />
      {/* his run leaves from his chair (hidden under reduced motion by its CSS) */}
      {running
        ? DEVIL_RUNNING && <img className="devil-flight" src={DEVIL_RUNNING} alt="" />
        : DEVIL_SEATED && <img className="duel-seat" src={DEVIL_SEATED} alt="" />}
      <div className="duel-table" />
    </div>
  )
}

/**
 * The puzzle screen: first the room alone, then "ÉNIGME n" (a tap, Enter or Space skips both), then the step's title and
 * intro, its puzzle type and Mimoune's hints (view 1 of design/mockups/puzzle.html).
 */
export function Puzzle({ step, number, hintsSeen, onSolve, onHint }: { step: StepContent; number: number; hintsSeen: number; onSolve(): void; onHint(): void }) {
  const devil = step.id === DEVIL_STEP
  // once per opening, like The Devil's arrival: a wrong answer does not play it again
  const [stage, setStage] = useState<'look' | 'title' | 'done'>(LOOK_MS > 0 ? 'look' : 'done')
  useEffect(() => {
    if (stage === 'done') return
    // Doudou slides in first (out only, before the duel), then the room alone (game-engine-18)
    const slide = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : devil ? SLIDE_OUT_MS : SLIDE_MS
    const timer = setTimeout(() => setStage(stage === 'look' ? 'title' : 'done'), stage === 'look' ? slide + LOOK_MS : TITLE_MS)
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') setStage('done')
    }
    window.addEventListener('keydown', skip)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', skip)
    }
  }, [stage, devil])
  // in the cache before they show: Doudou's image once this step is solved (it changes at the solve itself), and The Devil's
  useEffect(() => {
    preload(doudouSlot(number).image)
    if (devil) for (const url of [DEVIL_SEATED, DEVIL_RUNNING]) preload(url)
  }, [number, devil])
  // once per opening (the screen is keyed by step): not played again after a wrong answer
  const [arrived, setArrived] = useState(!devil)
  const type = puzzleTypes[step.puzzle.type]
  const doudou = doudouSlot(number - 1).image
  const check = async (candidate: string) => {
    const ok = await checkAnswer(step, candidate, rescueHash)
    // a lost game of the duel does not call check: no sound for it
    if (ok) onSolve()
    else play('wrong')
    return ok
  }
  // The Devil is already seated when Pipoune comes in (step5.intro), and stays there until his defeat
  const stageOf = (screen: ReactNode) => (devil ? <><DuelStage entering />{screen}</> : screen)
  if (stage !== 'done') {
    return stageOf(
      <div className="arrival" onClick={() => setStage('done')}>
        {/* the title and what a tap does, together in the title's place (game-engine-14, review #14) */}
        {stage === 'title' && (
          <div className="arrival-card">
            <h2 className="game-title arrival-title">{t('puzzle.number', { n: number })}</h2>
            <p className="arrival-hint">{t('ui.tap-continue')}</p>
          </div>
        )}
      </div>,
    )
  }
  if (!arrived) return stageOf(<Dialogue lines={[said('step5.intro'), said('step5.devil')]} onDone={() => setArrived(true)} />)
  return stageOf(
    <main className="panel glass">
      {/* Doudou in sight during the puzzle, his image of the step cut to his face; not beside The Devil's title */}
      {!devil && doudou ? (
        <div className="panel-head">
          <span className="panel-doudou"><img src={doudou} alt="" /></span>
          <h2>{t(`${step.id}.title`)}</h2>
        </div>
      ) : (
        // The Devil in person is the title of the duel: read, not shown
        <h2 className={devil ? 'sr-only' : undefined}>{t(`${step.id}.title`)}</h2>
      )}
      {!devil && <p>{t(`${step.id}.intro`)}</p>}
      <div className="stack">
        <type.Component stepId={step.id} config={type.parse(step.puzzle.config)} check={check} />
        <HintRow hints={step.hints} seen={hintsSeen} onHint={onHint} />
        {/* a typed answer takes the rescue code itself; any other puzzle type gets the discreet link */}
        {step.puzzle.type !== 'text' && rescueHash !== undefined && <RescueField rescueHash={rescueHash} onSolve={onSolve} />}
      </div>
    </main>,
  )
}

/**
 * The step solved: Doudou speaks, then Pipoune answers (view 4 of design/mockups/puzzle.html), and "Continuer" goes on.
 * At step 5, The Devil first shouts his defeat, then runs away across the screen; once he is gone, onDevilGone frees the boots (puzzles-6).
 */
export function Solved({ step, onNext, onDevilGone = () => {} }: { step: StepContent; onNext(): void; onDevilGone?: () => void }) {
  const [stage, setStage] = useState<'defeat' | 'flight' | 'done'>(step.id === DEVIL_STEP ? 'defeat' : 'done')
  useEffect(() => {
    if (stage !== 'flight') return
    const still = !DEVIL_RUNNING || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => {
      onDevilGone()
      setStage('done')
    }, still ? 0 : FLIGHT_MS)
    return () => clearTimeout(timer)
    // onDevilGone left out: a new callback at each render of App would restart the run
  }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps
  // his defeat said seated at the table, then his run from his chair, in the duel's room
  if (stage === 'defeat') {
    return (
      <>
        <DuelStage />
        <Dialogue
          key="defeat"
          lines={[said('devil.defeat')]}
          onDone={() => setStage('flight')}
        />
      </>
    )
  }
  if (stage === 'flight') return <DuelStage running />
  return <Dialogue key="success" lines={[said(`${step.id}.success`), said(`${step.id}.pipoune`)]} onDone={onNext} />
}
