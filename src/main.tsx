import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/playfair-display/700.css'
import '@fontsource/playfair-display/700-italic.css'
import '../design/tokens.css'
import './scene/scene.css'
import './styles/game.css'
import App from './App.tsx'
import { TestPage } from './puzzles/wallgo/TestPage.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* the duel's test page, until puzzles-6 puts it at step 5 */}
    {new URLSearchParams(location.search).get('puzzle') === 'wallgo' ? <TestPage /> : <App />}
  </StrictMode>,
)
