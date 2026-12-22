import { useEffect, useReducer, useState } from 'react'
import { Garland } from './components/Garland.tsx'
import { SoundToggle } from './components/SoundToggle.tsx'
import { steps } from './content/steps.ts'
import { doudouSlot } from './game/doudou.ts'
import { initialState, isFresh, reducer } from './game/game.ts'
import { load, resetFromUrl, save } from './game/progress.ts'
import { type Place, play, setPlace, unlock } from './game/sound.ts'
import type { CameraName } from './scene/scene.ts'
import { Scene } from './scene/Scene.tsx'
import { Final } from './screens/Final.tsx'
import { Home } from './screens/Home.tsx'
import { Intro } from './screens/Intro.tsx'
import { Puzzle, Solved } from './screens/Puzzle.tsx'

// the room of each step: the attic, the kitchen, the pantry, the cellar, then the duel in the living room, lights out (game-engine-13)
const ROOMS: CameraName[] = ['attic', 'kitchen', 'pantry', 'cellar', 'duel']

// the ambience of each camera (game-engine-12): a new camera must name its own
const PLACE: Record<CameraName, Place> = {
  outside: 'outside', home: 'living', puzzle: 'living', attic: 'attic', kitchen: 'kitchen', pantry: 'pantry', cellar: 'cellar', duel: 'duel', table: 'living', final: 'final',
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    resetFromUrl()
    return initialState(load())
  })
  const { screen, done, hints } = state
  // The Devil gone, Doudou's boots leave the flue (puzzles-6) and the fire goes out (game-engine-17); a reload on the
  // solved screen plays his defeat again
  const [devilGone, setDevilGone] = useState(false)
  const solved = screen === 'solved'
  useEffect(() => save(solved ? { v: 1, done, hints, solved } : { v: 1, done, hints }), [done, hints, solved])

  const total = steps.length
  // a saved progress (a step done or a hint seen) turns the home screen into the resume
  const resume = isFresh(state) ? undefined : { done, total }
  // a first visit starts before the chalet, seen from afar; the resume stays in the living room; The Devil's note is read
  // at the living room's table; each step is played in its room, and its solved screen too (game-engine-8)
  const camera: CameraName = screen === 'home' ? (resume ? 'home' : 'outside') : screen === 'final' ? 'final'
    : screen === 'intro' ? 'puzzle' : solved && devilGone ? 'table' // The Devil gone, the living room's lights again
    : ROOMS[solved ? done - 1 : done]
  useEffect(() => setPlace(PLACE[camera]), [camera])
  return (
    <>
      {/* no Doudou slot on the home screen nor the resume, as in design/mockups/home.html (decision-log 2026-12-16 18:16),
          nor on The Devil's note: the boots, the table and the envelope stay in sight, nor in the duel's room (no flue there); the garland comes with the first puzzle;
          on the final screen Doudou sits in the hearth, the fire out (game-engine-17) */}
      <Scene
        camera={camera}
        boots={screen !== 'final' && !devilGone}
        fire={screen !== 'final' && !devilGone}
        doudou={screen === 'home' || screen === 'intro' || camera === 'duel' ? undefined : { ...doudouSlot(done), hearth: screen === 'final' }}
      />
      {screen !== 'home' && screen !== 'intro' && <Garland lit={screen === 'final' ? total : done} done={done} total={total} showText={screen !== 'final'} />}
      {/* the first gesture starts the sound, before the camera leaves the place */}
      {screen === 'home' && <Home onStart={() => { unlock(); dispatch({ type: 'start' }) }} resume={resume} />}
      {screen === 'intro' && <Intro onNext={() => dispatch({ type: 'next' })} />}
      {screen === 'puzzle' && (
        <Puzzle
          key={steps[done].id}
          step={steps[done]}
          number={done + 1}
          hintsSeen={hints[steps[done].id] ?? 0}
          onSolve={() => {
            // every puzzle type and the rescue code come through here
            play('right')
            dispatch({ type: 'solve' })
          }}
          onHint={() => dispatch({ type: 'showHint' })}
        />
      )}
      {screen === 'solved' && <Solved step={steps[done - 1]} onNext={() => dispatch({ type: 'next' })} onDevilGone={() => setDevilGone(true)} />}
      {screen === 'final' && <Final />}
      <SoundToggle />
    </>
  )
}
