import { useEffect, useReducer } from 'react'
import { Garland } from './components/Garland.tsx'
import { steps } from './content/steps.ts'
import { doudouSlot } from './game/doudou.ts'
import { initialState, reducer } from './game/game.ts'
import { load, resetFromUrl, save } from './game/progress.ts'
import type { CameraName } from './scene/scene.ts'
import { Scene } from './scene/Scene.tsx'
import { Final } from './screens/Final.tsx'
import { Home } from './screens/Home.tsx'
import { Puzzle, Solved } from './screens/Puzzle.tsx'

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    resetFromUrl()
    return initialState(load())
  })
  const { screen, done, hints } = state
  useEffect(() => save({ v: 1, done, hints }), [done, hints])

  const camera: CameraName = screen === 'home' ? 'home' : screen === 'final' ? 'final' : 'puzzle'
  const total = steps.length
  // a saved progress (a step done or a hint seen) turns the home screen into the resume
  const resume = done > 0 || Object.values(hints).some(n => n > 0) ? { done, total } : undefined
  return (
    <>
      {/* no Doudou slot on the home screen nor the resume, as in design/mockups/home.html (decision-log 2026-12-16 18:16) */}
      <Scene camera={camera} boots={screen !== 'final'} doudou={screen === 'home' ? undefined : doudouSlot(done)} />
      {screen !== 'home' && <Garland lit={screen === 'final' ? total : done} done={done} total={total} showText={screen !== 'final'} />}
      {screen === 'home' && <Home onStart={() => dispatch({ type: 'start' })} resume={resume} />}
      {screen === 'puzzle' && (
        <Puzzle
          key={steps[done].id}
          step={steps[done]}
          hintsSeen={hints[steps[done].id] ?? 0}
          onSolve={() => dispatch({ type: 'solve' })}
          onHint={() => dispatch({ type: 'showHint' })}
        />
      )}
      {screen === 'solved' && <Solved step={steps[done - 1]} onNext={() => dispatch({ type: 'next' })} />}
      {screen === 'final' && <Final />}
    </>
  )
}
