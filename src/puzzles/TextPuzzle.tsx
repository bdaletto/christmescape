import { useEffect, useRef, useState } from 'react'
import { t } from '../content/texts.ts'
import { normalize } from '../game/answer.ts'
import { assetUrl } from '../game/assets.ts'
import type { PuzzleProps } from '../game/types.ts'
import { drawings } from './drawings/index.ts'
import type { TextConfig } from './textPuzzleType.ts'

/** The prompt, the answer field and "Valider", as views 1 and 3 of design/mockups/puzzle.html. */
export function TextPuzzle({ config, check }: PuzzleProps<TextConfig>) {
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)
  const [busy, setBusy] = useState(false)
  const checking = useRef(false) // a second click in the same tick must not check twice
  const field = useRef<HTMLInputElement>(null)
  const image = config.image ? assetUrl(config.image) : undefined
  const Drawing = config.drawing && drawings[config.drawing]

  // focus the field on a computer, not on a phone (no keyboard popping up at once)
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) field.current?.focus()
  }, [])

  const submit = async () => {
    if (checking.current || !normalize(value)) return
    checking.current = true
    setBusy(true)
    // a check that throws (crypto.subtle is missing outside https) counts as a wrong answer, never a locked button
    const ok = await check(value).catch(() => false)
    checking.current = false
    if (!ok) {
      setWrong(true)
      setBusy(false)
    }
  }

  return (
    <>
      {Drawing && (
        <figure className="text-drawing" data-probe="interactive">
          <Drawing />
        </figure>
      )}
      <div className="puzzle-box">
        <p>{config.prompt}</p>
        {config.question && <p className="puzzle-question">{config.question}</p>}
        {image && <img src={image} alt="" />}
      </div>
      {/* the answer bar: on a phone it sticks to the bottom of the panel (game-engine-14) */}
      <div className="answer">
        <input
          ref={field}
          className={wrong ? 'field is-error' : 'field'}
          type="text"
          value={value}
          placeholder={t('ui.answer-placeholder')}
          aria-label={t('ui.answer-placeholder')}
          aria-invalid={wrong || undefined}
          autoComplete="off"
          enterKeyHint="done"
          onChange={e => {
            setValue(e.target.value)
            setWrong(false)
          }}
          onKeyDown={e => {
            if (e.key === 'Enter') void submit()
          }}
        />
        {wrong && <p className="wrong" role="alert">{t('ui.wrong')}</p>}
        <button className="btn btn-block" type="button" disabled={busy || !normalize(value)} onClick={() => void submit()}>
          {t('ui.submit')}
        </button>
      </div>
    </>
  )
}
