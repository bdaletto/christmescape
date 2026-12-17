import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { t } from '../../content/texts.ts'
import { Maze } from './Maze.tsx'

// The finger is reported at the junction "c,r" when clientX = c and clientY = r (jsdom has no layout).
let container: HTMLElement
const hit = (j: string) => container.querySelector(`[data-j="${j}"]`)!
beforeEach(() => {
  document.elementFromPoint = (x: number, y: number) => container.querySelector(`[data-j="${x},${y}"]`)
})
afterEach(cleanup)

const setup = (check = vi.fn().mockResolvedValue(false)) => {
  container = render(<Maze stepId="step4" config={{ prompt: 'Énoncé' }} check={check} />).container
  return check
}
const svg = () => container.querySelector('svg')!
/** Put the finger down on `from`, slide it through `to`, lift it. */
const drag = (from: string, ...to: string[]) => {
  fireEvent.pointerDown(hit(from))
  for (const j of to) {
    const [c, r] = j.split(',').map(Number)
    fireEvent.pointerMove(svg(), { clientX: c, clientY: r })
  }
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
