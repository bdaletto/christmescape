import { useState } from 'react'
import { t } from '../content/texts.ts'
import { checkRescue, normalize } from '../game/answer.ts'

/**
 * Under a puzzle without an answer field: a discreet "J'ai un code" link opens a small field for Benjamin's rescue code.
 * It compares to the rescue code only, never to the puzzle's answer (decision-log 2026-12-16 18:16, choice 1).
 */
export function RescueField({ rescueHash, onSolve }: { rescueHash: string; onSolve(): void }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!open) {
    return (
      <button className="link" type="button" onClick={() => setOpen(true)}>
        {t('ui.rescue-open')}
      </button>
    )
  }
  const submit = async () => {
    if (busy || !normalize(value)) return
    setBusy(true)
    // a check that throws (crypto.subtle is missing outside https) counts as a wrong answer, never a locked button
    const ok = await checkRescue(value, rescueHash).catch(() => false)
    setBusy(false)
    if (ok) onSolve()
    else setWrong(true)
  }
  return (
    <div className="stack">
      <input
        className={wrong ? 'field is-error' : 'field'}
        type="text"
        value={value}
        placeholder={t('ui.rescue-placeholder')}
        aria-label={t('ui.rescue-placeholder')}
        aria-invalid={wrong || undefined}
        autoComplete="off"
        autoFocus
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
  )
}
