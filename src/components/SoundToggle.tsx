import { useState } from 'react'
import { t } from '../content/texts.ts'
import { isMuted, setMuted } from '../game/sound.ts'

/** The sound button, on every screen (game-engine-12): a speaker with its waves, or struck through when the sound is off. */
export function SoundToggle() {
  const [off, setOff] = useState(isMuted)
  const toggle = () => {
    setMuted(!off)
    setOff(!off)
  }
  return (
    <button className="sound-toggle glass" type="button" aria-label={t(off ? 'ui.sound-on' : 'ui.sound-off')} onClick={toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path className="speaker" d="M4 9h4l5-4v14l-5-4H4z" />
        {off ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}
      </svg>
    </button>
  )
}
