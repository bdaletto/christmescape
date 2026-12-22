import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { t } from '../../content/texts.ts'
import { Maze } from './Maze.tsx'

// jsdom has no layout: the plan sits at the top left of the screen, unscaled, so a point of the screen is a point of the plan
let container: HTMLElement
beforeEach(() => {
  SVGSVGElement.prototype.getScreenCTM = () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) as DOMMatrix
})
afterEach(cleanup)

const setup = (check = vi.fn().mockResolvedValue(false)) => {
  container = render(<Maze stepId="step4" config={{ prompt: 'Énoncé' }} check={check} />).container
  return check
}
const svg = () => container.querySelector('svg')!
/** Where a junction is drawn (its touch target), as a pointer position; `dx`, `dy`: a little off it. */
const at = (j: string, dx = 0, dy = 0) => {
  const c = container.querySelector(`[data-j="${j}"]`)!
  return { clientX: Number(c.getAttribute('cx')) + dx, clientY: Number(c.getAttribute('cy')) + dy }
}
/** Put the finger down on `from`, slide it through `to`, lift it. */
const drag = (from: string, ...to: string[]) => {
  fireEvent.pointerDown(svg(), at(from))
  for (const j of to) fireEvent.pointerMove(svg(), { ...at(j), buttons: 1 }) // a button held, as a finger or a pressed mouse
  fireEvent.pointerUp(svg())
}
const painted = (l: string) => container.querySelectorAll(`.maze-paint.maze-${l}`).length

test('the prompt shows, and sliding from a valve colours its pipes one by one', () => {
  setup()
  expect(screen.getByText('Énoncé')).toBeTruthy()
  drag('3,10', '3,9')
  expect(painted('c')).toBe(1)
  drag('3,9', '5,9') // from the end of its path, across a bridge
  expect(painted('c')).toBe(2)
})

test('a finger set down elsewhere than a valve or a path end draws nothing', () => {
  setup()
  drag('3,9', '5,9')
  expect(container.querySelectorAll('.maze-paint')).toHaveLength(0)
})

test('going back uncolours the last pipe', () => {
  setup()
  drag('3,10', '3,9', '3,10')
  expect(painted('c')).toBe(0)
})

test('a junction taken by another colour refuses', () => {
  setup()
  drag('4,10', '5,10', '5,9')
  expect(painted('b')).toBe(2)
  drag('3,10', '3,9', '5,9')
  expect(painted('c')).toBe(1)
})

test('two colours cross at a bridge, one on each pipe', () => {
  setup()
  drag('4,10', '4,8') // under the bridge at 4,9
  drag('3,10', '3,9', '5,9') // over it
  expect(painted('b')).toBe(1)
  expect(painted('c')).toBe(2)
})

test('Effacer empties the colour in hand, Tout effacer empties them all', () => {
  setup()
  const clear = screen.getByRole('button', { name: t('ui.maze-clear') }) as HTMLButtonElement
  expect(clear.disabled).toBe(true)
  drag('4,10', '4,8')
  drag('3,10', '3,9')
  fireEvent.click(clear)
  expect(painted('c')).toBe(0)
  expect(painted('b')).toBe(1)
  fireEvent.click(screen.getByRole('button', { name: t('ui.maze-clear-all') }))
  expect(container.querySelectorAll('.maze-paint')).toHaveLength(0)
})

test('each letter checks that letter; a wrong one shows the message', async () => {
  const check = setup()
  for (const l of ['A', 'B', 'C']) {
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: l }))
    })
  }
  expect(check.mock.calls.map(c => c[0])).toEqual(['A', 'B', 'C'])
  expect(screen.getByRole('alert').textContent).toBe(t('ui.wrong'))
})

test('the three letters sit in the answer group, apart from the clear buttons, the same whatever is coloured', () => {
  setup()
  const group = screen.getByRole('group', { name: t('ui.answer-placeholder') })
  expect(within(group).getAllByRole('button').map(b => b.textContent)).toEqual(['A', 'B', 'C'])
  const before = group.innerHTML
  drag('4,10', '4,8', '4,6')
  expect(painted('b')).toBe(2)
  expect(group.innerHTML).toBe(before)
})

test('a slide that cuts a corner still colours both pipes, and near a junction is enough', () => {
  setup()
  fireEvent.pointerDown(svg(), at('3,10'))
  fireEvent.pointerMove(svg(), { ...at('2,9', 10, -8), buttons: 1 }) // skips 2,10, the corner, and lands off centre
  fireEvent.pointerUp(svg())
  expect(painted('c')).toBe(2)
})

test('a link goes over the roof, even one the solution does not need there', () => {
  setup()
  drag('3,10', '3,9', '3,7', '5,7', '5,5', '5,4', '5,2', '5,0', '6,0', 'roof', '0,0')
  expect(painted('c')).toBe(10)
  expect([...container.querySelectorAll('.maze-paint.maze-c')].some(p => p.getAttribute('y2') === at('roof').clientY.toString())).toBe(true)
})

test('a wrong way can be coloured too: nothing checks the path against the answer', () => {
  setup()
  drag('4,10', '4,8', '4,6', '6,6')
  expect(painted('b')).toBe(3)
})

test('a mouse released off the plan stops the drawing: a move without a button colours nothing', () => {
  setup()
  fireEvent.pointerDown(svg(), at('3,10'))
  // the button was let go outside the plan, so no pointerup reached it
  fireEvent.pointerMove(svg(), { ...at('3,9'), buttons: 0 })
  expect(painted('c')).toBe(0)
  fireEvent.pointerMove(svg(), { ...at('3,9'), buttons: 1 }) // the drawing is over: a later move with a button does not resume it
  expect(painted('c')).toBe(0)
})
