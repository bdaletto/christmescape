import { useRef, useState } from 'react'
import { t } from '../../content/texts.ts'
import type { PuzzleProps } from '../../game/types.ts'
import type { BalanceConfig } from './balanceType.ts'
import { MAX_WEIGHINGS, type Outcome, WHEELS, start, verdict, weigh } from './model.ts'

type Place = 'shelf' | 'left' | 'right'
type Message = 'unequal' | 'not-yet' | 'wrong'

const allOnShelf = (): Record<number, Place> => Object.fromEntries(WHEELS.map(w => [w, 'shelf']))
const MESSAGES: Record<Message, string> = { unequal: 'ui.balance-unequal', 'not-yet': 'ui.balance-not-yet', wrong: 'ui.wrong' }
const RESULTS: Record<Outcome, string> = { left: 'ui.balance-left', right: 'ui.balance-right', balance: 'ui.balance-level' }

/** Riddle 3: wheels moved from the shelf to the plates, two weighings, then the hollow wheel designated. */
export function Balance({ config, check }: PuzzleProps<BalanceConfig>) {
  const [state, setState] = useState(start)
  const [places, setPlaces] = useState(allOnShelf)
  const [selected, setSelected] = useState<number | null>(null)
  // the beam shows the last outcome until a wheel moves
  const [tilt, setTilt] = useState<Outcome | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  const [busy, setBusy] = useState(false)
  const checking = useRef(false) // a second click in the same tick must not check twice

  const on = (place: Place) => WHEELS.filter(w => places[w] === place)
  const left = on('left')
  const right = on('right')
  const locked = state.weighings.length >= MAX_WEIGHINGS
  const last = state.weighings.at(-1)

  const move = (wheel: number, place: Place) => {
    setPlaces(p => ({ ...p, [wheel]: place }))
    setTilt(null)
    setMessage(null)
  }

  const touchWheel = (wheel: number) => {
    setMessage(null)
    const place = places[wheel]
    // with a wheel in hand, a wheel on a plate stands for its plate
    if (place !== 'shelf' && selected !== null && places[selected] === 'shelf') return touchPlate(place)
    if (place !== 'shelf') move(wheel, 'shelf') // a wheel on a plate goes back, and stays selected
    else if (selected === wheel) return setSelected(null)
    setSelected(wheel)
  }

  const touchPlate = (plate: 'left' | 'right') => {
    if (selected === null) return
    move(selected, plate)
    setSelected(null)
  }

  const restart = () => {
    setState(start())
    setPlaces(allOnShelf())
    setSelected(null)
    setTilt(null)
  }

  const doWeigh = () => {
    const next = weigh(state, left, right)
    if (typeof next === 'string') return setMessage(next === 'unequal' ? 'unequal' : null)
    setState(next)
    setTilt(next.weighings.at(-1)!.outcome)
    setMessage(null)
  }

  const choose = async () => {
    if (selected === null || checking.current) return
    const v = verdict(state, selected)
    if (v === 'not-yet') return setMessage('not-yet')
    if (v === 'wrong') {
      restart()
      return setMessage('wrong')
    }
    checking.current = true
    setBusy(true)
    const ok = await check('proved')
    checking.current = false
    if (!ok) {
      setBusy(false)
      setMessage('wrong')
    }
  }

  const wheel = (w: number) => (
    <button
      key={w}
      className={selected === w ? 'balance-wheel is-selected' : 'balance-wheel'}
      type="button"
      aria-label={t('ui.balance-wheel', { n: w })}
      aria-pressed={selected === w}
      onClick={() => touchWheel(w)}
    >
      {w}
    </button>
  )

  const pan = (plate: 'left' | 'right', wheels: number[]) => (
    <div className={`balance-pan balance-pan-${plate}`}>
      <button
        className="balance-plate"
        type="button"
        aria-label={t(`ui.balance-plate-${plate}`)}
        onClick={() => touchPlate(plate)}
      />
      <div className="balance-pan-wheels">{wheels.map(wheel)}</div>
    </div>
  )

  return (
    <div className="balance">
      <p className="balance-prompt">{config.prompt}</p>
      <p className="balance-counter">
        {locked ? t('ui.balance-locked') : t('ui.balance-counter', { n: state.weighings.length + 1 })}
      </p>
      <div className="balance-scale" data-tilt={tilt ?? 'level'}>
        <div className="balance-post" aria-hidden="true" />
        <div className="balance-beam" aria-hidden="true" />
        {pan('left', left)}
        {pan('right', right)}
      </div>
      <p className="balance-result" role="status">
        {last &&
          t(RESULTS[last.outcome], { n: state.weighings.length, left: last.left.join(' '), right: last.right.join(' ') })}
      </p>
      <div className="balance-shelf" role="group" aria-label={t('ui.balance-shelf')}>
        {on('shelf').map(wheel)}
      </div>
      {message && <p className="wrong" role="alert">{t(MESSAGES[message])}</p>}
      <div className="balance-actions">
        <button className="btn" type="button" disabled={locked || !left.length || !right.length} onClick={doWeigh}>
          {t('ui.balance-weigh')}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => { restart(); setMessage(null) }}>
          {t('ui.balance-reset')}
        </button>
      </div>
      <button className="btn btn-block" type="button" disabled={busy || selected === null} onClick={() => void choose()}>
        {t('ui.balance-choose')}
      </button>
    </div>
  )
}
