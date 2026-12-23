import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { t } from '../../content/texts.ts'
import { Balance } from './Balance.tsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
// ties go to the first outcome: left plate lighter, then the left wheel of a 1 against 1
beforeEach(() => vi.spyOn(Math, 'random').mockReturnValue(0))

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement
const wheel = (n: number) => button(t('ui.balance-wheel', { n }))
const put = (plate: 'left' | 'right', ...wheels: number[]) =>
  wheels.forEach(n => {
    fireEvent.click(wheel(n))
    fireEvent.click(button(t(`ui.balance-plate-${plate}`)))
  })
// a touch sends a wheel back from its plate, selected; a second touch drops it
const backToShelf = (...wheels: number[]) => wheels.forEach(n => [1, 2].forEach(() => fireEvent.click(wheel(n))))
const weigh = () => fireEvent.click(button(t('ui.balance-weigh')))
const choose = async (n: number) => {
  fireEvent.click(wheel(n))
  await act(async () => fireEvent.click(button(t('ui.balance-choose'))))
}
const counter = () => document.querySelector('.balance-counter')?.textContent
const shelf = () => screen.getByRole('group', { name: t('ui.balance-shelf') })

const setup = (check = vi.fn().mockResolvedValue(true)) => {
  render(<Balance stepId="step3" config={{ prompt: 'Énoncé' }} check={check} />)
  return check
}

test('Peser is inactive while a plate is empty, and unequal plates are refused', () => {
  setup()
  expect(button(t('ui.balance-weigh')).disabled).toBe(true)
  put('left', 1, 2)
  expect(button(t('ui.balance-weigh')).disabled).toBe(true)
  put('right', 3)
  weigh()
  expect(screen.getByRole('alert').textContent).toBe(t('ui.balance-unequal'))
  expect(counter()).toBe(t('ui.balance-counter', { n: 1 }))
})

test('the help says what the inactive button waits for: the plates, then, the two weighings done, the wheel', () => {
  setup()
  const help = document.querySelector('.balance-help')!
  expect(help.textContent).toBe(t('ui.balance-help-weigh'))
  expect(button(t('ui.balance-weigh')).getAttribute('aria-describedby')).toBe(help.id)
  put('left', 1)
  put('right', 2)
  expect(help.textContent).toBe('') // ready to weigh: nothing to choose yet
  weigh()
  expect(help.textContent).toBe('')
  weigh()
  expect(help.textContent).toBe(t('ui.balance-help-choose'))
  expect(button(t('ui.balance-choose')).getAttribute('aria-describedby')).toBe(help.id)
  fireEvent.click(wheel(3))
  expect(help.textContent).toBe('')
})

test('3 against 3, then 1 against 1 among the candidates: the proved wheel checks "proved"', async () => {
  const check = setup()
  put('left', 1, 2, 3)
  put('right', 4, 5, 6)
  weigh()
  expect(screen.getByRole('status').textContent).toBe(t('ui.balance-left', { n: 1, left: '1 2 3', right: '4 5 6' }))
  expect(counter()).toBe(t('ui.balance-counter', { n: 2 }))
  backToShelf(1, 2, 3, 4, 5, 6)
  put('left', 1)
  put('right', 2)
  weigh()
  expect(counter()).toBe(t('ui.balance-locked'))
  expect(button(t('ui.balance-weigh')).disabled).toBe(true)
  await choose(1)
  expect(check).toHaveBeenCalledTimes(1)
  expect(check).toHaveBeenCalledWith('proved')
})

test('a guess after 4 against 4 is not proved yet, and nothing is checked', async () => {
  const check = setup()
  put('left', 1, 2, 3, 4)
  put('right', 5, 6, 7, 8)
  weigh()
  await choose(1)
  expect(screen.getByRole('alert').textContent).toBe(t('ui.balance-not-yet'))
  expect(check).not.toHaveBeenCalled()
})

test('two weighings that prove nothing: the usual wrong message, and the balance starts again', async () => {
  const check = setup()
  put('left', 1, 2, 3, 4)
  put('right', 5, 6, 7, 8)
  weigh()
  backToShelf(1, 2, 3, 4, 5, 6, 7, 8)
  put('left', 1, 2)
  put('right', 3, 4)
  weigh()
  await choose(1)
  expect(screen.getByRole('alert').textContent).toBe(t('ui.wrong'))
  expect(check).not.toHaveBeenCalled()
  expect(counter()).toBe(t('ui.balance-counter', { n: 1 }))
  expect(shelf().querySelectorAll('button')).toHaveLength(8)
})

test('Tout remettre puts every wheel back and the weighings to zero', () => {
  setup()
  put('left', 1)
  put('right', 2)
  weigh()
  fireEvent.click(button(t('ui.balance-reset')))
  expect(shelf().querySelectorAll('button')).toHaveLength(8)
  expect(counter()).toBe(t('ui.balance-counter', { n: 1 }))
  expect(screen.getByRole('status').textContent).toBe('')
})

test('with a wheel in hand, touching a wheel on a plate puts it on that plate', () => {
  setup()
  put('left', 1)
  fireEvent.click(wheel(2))
  fireEvent.click(wheel(1))
  expect(shelf().querySelectorAll('button')).toHaveLength(6)
})

test('a wheel is selected by a touch and a plate takes it; every wheel and plate is a button', () => {
  setup()
  fireEvent.click(wheel(5))
  expect(wheel(5).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(button(t('ui.balance-plate-right')))
  expect(shelf().querySelectorAll('button')).toHaveLength(7)
  expect(wheel(5).getAttribute('aria-pressed')).toBe('false')
})

// drag and drop: jsdom has no layout, so the element under the pointer is given by the test
const pan = (plate: 'left' | 'right') => document.querySelector(`[data-zone="${plate}"]`)!
const dragTo = (n: number, under: Element | null) => {
  document.elementsFromPoint = () => (under ? [wheel(n), under] : [wheel(n)])
  const w = wheel(n)
  fireEvent.pointerDown(w, { pointerId: 1, button: 0, clientX: 10, clientY: 10 })
  fireEvent.pointerMove(w, { pointerId: 1, clientX: 60, clientY: -80 })
  const moving = w.classList.contains('is-dragging')
  fireEvent.pointerUp(w, { pointerId: 1, clientX: 60, clientY: -80 })
  fireEvent.click(w) // the browser's click after the release
  return moving
}

test('a wheel dragged onto a pan lands there, and dragged onto the shelf comes back', () => {
  setup()
  expect(dragTo(3, pan('left'))).toBe(true)
  expect(pan('left').querySelectorAll('.balance-wheel')).toHaveLength(1)
  expect(wheel(3).getAttribute('aria-pressed')).toBe('false') // a drag is not a tap
  dragTo(3, shelf())
  expect(shelf().querySelectorAll('button')).toHaveLength(8)
})

test('a wheel dropped anywhere else goes back where it was', () => {
  setup()
  dragTo(4, pan('right'))
  dragTo(4, document.body)
  dragTo(4, null)
  expect(pan('right').querySelectorAll('.balance-wheel')).toHaveLength(1)
  expect(wheel(4).classList.contains('is-dragging')).toBe(false)
})

test('a press without moving stays a tap', () => {
  setup()
  const w = wheel(2)
  fireEvent.pointerDown(w, { pointerId: 1, button: 0, clientX: 10, clientY: 10 })
  fireEvent.pointerMove(w, { pointerId: 1, clientX: 12, clientY: 11 })
  fireEvent.pointerUp(w, { pointerId: 1, clientX: 12, clientY: 11 })
  fireEvent.click(w)
  expect(w.getAttribute('aria-pressed')).toBe('true')
})

test('after the two weighings the balance is locked: a drag does nothing', () => {
  setup()
  put('left', 1)
  put('right', 2)
  weigh()
  put('left', 3)
  put('right', 4)
  weigh()
  expect(dragTo(5, pan('left'))).toBe(false)
  expect(shelf().querySelectorAll('button')).toHaveLength(4)
})
