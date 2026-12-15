import { useState } from 'react'
import { Scene } from './scene/Scene.tsx'
import { Home } from './screens/Home.tsx'

type Screen = 'home' | 'puzzle'

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  return (
    <>
      <Scene camera={screen === 'home' ? 'home' : 'puzzle'} />
      {/* after the start, the camera glides to the fireplace; the puzzle comes with game-engine-4 */}
      {screen === 'home' && <Home onStart={() => setScreen('puzzle')} />}
    </>
  )
}
