import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { steps } from '../content/steps.ts'
import { t } from '../content/texts.ts'
import { SLIDE_MS, SLIDE_OUT_MS } from '../scene/scene.ts'
import { LOOK_MS, TITLE_MS } from './arrival.ts'
import { Puzzle, Solved } from './Puzzle.tsx'

// reduced motion: the dialogues show their lines whole
const media = window.matchMedia
beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: q.includes('prefers-reduced-motion') }))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const open = (n: number) => render(<Puzzle step={steps[n - 1]} number={n} hintsSeen={0} onSolve={() => {}} onHint={() => {}} />)
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const panel = () => document.querySelector('.panel')

test('the room alone, then "ÉNIGME 2", then the puzzle', () => {
  open(2)
  expect(panel()).toBeNull()
  expect(screen.queryByRole('heading')).toBeNull()
  wait(LOOK_MS - 1)
  expect(screen.queryByRole('heading')).toBeNull()
  wait(1)
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('puzzle.number', { n: 2 }))
  // what a tap does, under the number (game-engine-14)
  expect(screen.getByText(t('ui.tap-continue'))).not.toBeNull()
  expect(panel()).toBeNull()
  wait(TITLE_MS)
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step2.title'))
})

test('a tap skips the arrival', () => {
  open(1)
  fireEvent.click(document.querySelector('.arrival')!)
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step1.title'))
})

test('Enter skips it too, during the number', () => {
  open(3)
  wait(LOOK_MS)
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step3.title'))
})

test('Space skips it, during the room alone', () => {
  open(4)
  fireEvent.keyDown(window, { key: ' ' })
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step4.title'))
})

test('a puzzle opened again (the resume) plays the arrival again; the solved screen has none', () => {
  const { unmount } = open(1)
  fireEvent.click(document.querySelector('.arrival')!)
  unmount()
  open(1)
  expect(document.querySelector('.arrival')).not.toBeNull()
  cleanup()
  render(<Solved step={steps[0]} onNext={() => {}} />)
  expect(document.querySelector('.arrival')).toBeNull()
  expect(document.querySelector('.vn')).not.toBeNull()
})

test('in motion, the room alone lasts as long once Doudou has slid in, or out before the duel', () => {
  vi.mocked(window.matchMedia).mockImplementation(q => ({ ...media(q), matches: false }))
  for (const [n, slide] of [[2, SLIDE_MS], [5, SLIDE_OUT_MS]]) {
    open(n)
    wait(slide + LOOK_MS - 1)
    expect(screen.queryByRole('heading')).toBeNull()
    wait(1)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('puzzle.number', { n }))
    cleanup()
  }
})

test('a wrong answer does not play the arrival again', async () => {
  open(1)
  wait(LOOK_MS)
  wait(TITLE_MS)
  fireEvent.change(screen.getByRole('textbox', { name: 'Ta réponse' }), { target: { value: 'pas ça' } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
  await act(async () => {
    await vi.runAllTimersAsync()
  })
  expect(document.querySelector('.arrival')).toBeNull()
  expect(panel()).not.toBeNull()
})

test('step 5: the table, "ÉNIGME 5", then The Devil arrives', () => {
  open(5)
  wait(LOOK_MS)
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('puzzle.number', { n: 5 }))
  wait(TITLE_MS)
  expect(document.querySelector('.vn')).not.toBeNull()
})
