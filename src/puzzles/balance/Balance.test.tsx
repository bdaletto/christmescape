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
