import { useEffect, useReducer } from 'react'
import { Garland } from './components/Garland.tsx'
import { steps } from './content/steps.ts'
import { doudouSlot } from './game/doudou.ts'
import { initialState, reducer } from './game/game.ts'
import { load, save } from './game/progress.ts'
import type { CameraName } from './scene/scene.ts'
import { Scene } from './scene/Scene.tsx'
import { Final } from './screens/Final.tsx'
import { Home } from './screens/Home.tsx'
import { Puzzle, Solved } from './screens/Puzzle.tsx'

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(load()))
  const { screen, done, hints } = state
  useEffect(() => save({ v: 1, done, hints }), [done, hints])

  const camera: CameraName = screen === 'home' ? 'home' : screen === 'final' ? 'final' : 'puzzle'
  const total = steps.length
  return (
    <>
      {/* no Doudou slot on the home screen, as in design/mockups/home.html (decision-log 2026-12-16 18:16) */}
      <Scene camera={camera} boots={screen !== 'final'} doudou={screen === 'home' ? undefined : doudouSlot(done)} />
      {screen !== 'home' && <Garland lit={screen === 'final' ? total : done} done={done} total={total} showText={screen !== 'final'} />}
      {screen === 'home' && <Home onStart={() => dispatch({ type: 'start' })} />}
      {screen === 'puzzle' && <Puzzle key={steps[done].id} step={steps[done]} onSolve={() => dispatch({ type: 'solve' })} />}
      {screen === 'solved' && <Solved step={steps[done - 1]} onNext={() => dispatch({ type: 'next' })} />}
      {screen === 'final' && <Final />}
    </>
  )
}
