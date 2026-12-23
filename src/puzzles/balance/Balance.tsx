import { type PointerEvent, useId, useRef, useState } from 'react'
import { t } from '../../content/texts.ts'
import type { PuzzleProps } from '../../game/types.ts'
import type { BalanceConfig } from './balanceType.ts'
import { MAX_WEIGHINGS, type Outcome, WHEELS, start, verdict, weigh } from './model.ts'

type Place = 'shelf' | 'left' | 'right'
type Message = 'unequal' | 'not-yet' | 'wrong'

const allOnShelf = (): Record<number, Place> => Object.fromEntries(WHEELS.map(w => [w, 'shelf']))
const MESSAGES: Record<Message, string> = { unequal: 'ui.balance-unequal', 'not-yet': 'ui.balance-not-yet', wrong: 'ui.wrong' }
const RESULTS: Record<Outcome, string> = { left: 'ui.balance-left', right: 'ui.balance-right', balance: 'ui.balance-level' }
const DRAG_THRESHOLD = 6 // px

/** The zone (a pan or the shelf) under the point, the dragged wheel left aside; null anywhere else. */
function zoneAt(x: number, y: number, dragged: Element): Place | null {
  for (const el of document.elementsFromPoint(x, y)) {
    if (dragged.contains(el)) continue
    const zone = el.closest<HTMLElement>('[data-zone]')?.dataset.zone
    if (zone) return zone as Place
  }
  return null
}

/** A raclette wheel seen from above and in front: its rind (the pantry's colours), its pale top, where the number goes. */
const Cheese = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path className="cheese-rind" d="M2 38V68A48 29 0 0 0 98 68V38Z" />
    <path className="cheese-shade" d="M2 60V68A48 29 0 0 0 98 68V60A48 29 0 0 1 2 60Z" />
    <path className="cheese-line" d="M2 52A48 29 0 0 0 98 52" />
    <ellipse className="cheese-rind" cx="50" cy="38" rx="48" ry="31" />
    <ellipse className="cheese-top" cx="50" cy="37" rx="42" ry="26" />
    <g className="cheese-hole"><circle cx="21" cy="34" r="3" /><circle cx="77" cy="28" r="2.5" /><circle cx="74" cy="48" r="3.5" /><circle cx="29" cy="50" r="2" /></g>
  </svg>
)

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
  const helpId = useId()
  const dragFrom = useRef<{ wheel: number; x: number; y: number } | null>(null)
  const dragged = useRef(false)
  const [drag, setDrag] = useState<{ wheel: number; dx: number; dy: number } | null>(null)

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
    // a check that throws (crypto.subtle is missing outside https) counts as a wrong answer, never a locked button
    const ok = await check('proved').catch(() => false)
    checking.current = false
    if (!ok) {
      setBusy(false)
      setMessage('wrong')
    }
  }

  // drag and drop: the wheel follows the pointer, the zone under it on release receives it, anywhere else it goes back
  const startDrag = (e: PointerEvent<HTMLButtonElement>, w: number) => {
    if (locked || e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragFrom.current = { wheel: w, x: e.clientX, y: e.clientY }
  }

  const followDrag = (e: PointerEvent<HTMLButtonElement>) => {
    const from = dragFrom.current
    if (!from) return
    const dx = e.clientX - from.x, dy = e.clientY - from.y
    // a few pixels of wobble stay a tap
    if (drag || Math.hypot(dx, dy) > DRAG_THRESHOLD) setDrag({ wheel: from.wheel, dx, dy })
  }

  const endDrag = (e: PointerEvent<HTMLButtonElement>) => {
    const from = dragFrom.current
    dragFrom.current = null
    if (!from || !drag) return
    setDrag(null)
    dragged.current = true // the click that follows the release is not a tap
    setTimeout(() => (dragged.current = false)) // nor is any later one, when no click came
    const zone = zoneAt(e.clientX, e.clientY, e.currentTarget)
    if (zone && zone !== places[from.wheel]) move(from.wheel, zone)
    setSelected(null)
  }

  const cancelDrag = () => {
    dragFrom.current = null
    setDrag(null)
  }

  const wheel = (w: number) => (
    <button
      key={w}
      className={['balance-wheel', selected === w && 'is-selected', drag?.wheel === w && 'is-dragging'].filter(Boolean).join(' ')}
      style={drag?.wheel === w ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
      type="button"
      aria-label={t('ui.balance-wheel', { n: w })}
      aria-pressed={selected === w}
      onPointerDown={e => startDrag(e, w)}
      onPointerMove={followDrag}
      onPointerUp={endDrag}
      onPointerCancel={cancelDrag}
      onClick={() => {
        if (dragged.current) dragged.current = false
        else touchWheel(w)
      }}
    >
      <Cheese />
      <span>{w}</span>
    </button>
  )

  const pan = (plate: 'left' | 'right', wheels: number[]) => (
    <div className={`balance-pan balance-pan-${plate}`} data-zone={plate}>
      <button
        className="balance-plate"
        type="button"
        aria-label={t(`ui.balance-plate-${plate}`)}
        onClick={() => touchPlate(plate)}
      />
      <div className="balance-pan-wheels">{wheels.map(wheel)}</div>
    </div>
  )

  // why a button is inactive, one line under them, shown on a computer only (game-engine-16)
  const help = locked ? (selected === null ? 'choose' : undefined) : !left.length || !right.length ? 'weigh' : undefined

  return (
    <div className="balance">
      <p className="balance-prompt">{config.prompt}</p>
      <p className="balance-counter">
        {locked ? t('ui.balance-locked') : t('ui.balance-counter', { n: state.weighings.length + 1 })}
      </p>
      {/* the drawing, its last result and the shelf: one block, on the left of a computer screen */}
      <div className="balance-stage" data-probe="interactive">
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
        <div className="balance-shelf" role="group" aria-label={t('ui.balance-shelf')} data-zone="shelf">
          {on('shelf').map(wheel)}
        </div>
      </div>
      {message && <p className="wrong" role="alert">{t(MESSAGES[message])}</p>}
      <div className="balance-actions">
        <button className="btn" type="button" disabled={locked || !left.length || !right.length} aria-describedby={help === 'weigh' ? helpId : undefined} onClick={doWeigh}>
          {t('ui.balance-weigh')}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => { restart(); setMessage(null) }}>
          {t('ui.balance-reset')}
        </button>
      </div>
      <button className="btn btn-block" type="button" disabled={busy || selected === null} aria-describedby={help === 'choose' ? helpId : undefined} onClick={() => void choose()}>
        {t('ui.balance-choose')}
      </button>
      <p id={helpId} className="balance-help">{help && t(`ui.balance-help-${help}`)}</p>
    </div>
  )
}
