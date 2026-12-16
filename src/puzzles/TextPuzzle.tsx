import { useEffect, useRef, useState } from 'react'
import { t } from '../content/texts.ts'
import { normalize } from '../game/answer.ts'
import { assetUrl } from '../game/assets.ts'
import type { PuzzleProps, PuzzleType } from '../game/types.ts'

/** A typed-answer puzzle: a prompt, an optional image (a file name in design/assets/). */
export interface TextConfig {
  prompt: string
  image?: string
}

function parse(config: unknown): TextConfig {
  const c = config as Partial<TextConfig> | null
  if (typeof c?.prompt !== 'string' || !c.prompt) throw new Error('text puzzle: config needs a prompt')
  if (c.image !== undefined && typeof c.image !== 'string') throw new Error('text puzzle: image must be a file name')
  return { prompt: c.prompt, image: c.image }
}

/** The prompt, the answer field and "Valider", as views 1 and 3 of design/mockups/puzzle.html. */
export function TextPuzzle({ config, check }: PuzzleProps<TextConfig>) {
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)
  const [busy, setBusy] = useState(false)
  const checking = useRef(false) // a second click in the same tick must not check twice
  const field = useRef<HTMLInputElement>(null)
  const image = config.image ? assetUrl(config.image) : undefined

  // focus the field on a computer, not on a phone (no keyboard popping up at once)
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) field.current?.focus()
  }, [])

  const submit = async () => {
    if (checking.current || !normalize(value)) return
    checking.current = true
    setBusy(true)
    const ok = await check(value)
    checking.current = false
    if (!ok) {
      setWrong(true)
      setBusy(false)
    }
  }

  return (
    <>
      <div className="puzzle-box">
        <span>{config.prompt}</span>
        {image && <img src={image} alt="" />}
      </div>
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
    </>
  )
}

export const TextPuzzleType: PuzzleType<TextConfig> = { Component: TextPuzzle, parse }
