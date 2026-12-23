import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import type { StepContent } from '../game/types.ts'
import { puzzleTypes } from '../puzzles/index.ts'
import { Puzzle } from '../screens/Puzzle.tsx'

// a made-up rescue code for the test, never the real one: node tools/hash-answer.mjs rescue "secours-de-test"
vi.mock('../content/steps.ts', async importOriginal => ({
  ...(await importOriginal<typeof import('../content/steps.ts')>()),
  rescueHash: 'd66f13867a1cc2a2f32301849a6826d5763c255a406c8899bcbb776dc71e6ef4',
}))

// no arrival in the room (game-engine-10): its timing has its own test, src/screens/arrival.test.tsx
vi.mock('../screens/arrival.ts', () => ({ LOOK_MS: 0, TITLE_MS: 0 }))

afterEach(() => {
  cleanup()
  delete puzzleTypes.fake
})

// a puzzle type without an answer field, as an interactive one will be
const withoutField = (): StepContent => {
  puzzleTypes.fake = { Component: () => <p>Pièces à déplacer</p>, parse: c => c }
  // node tools/hash-answer.mjs step1 test
  return { id: 'step1', puzzle: { type: 'fake', config: {} }, answerHashes: ['ac406546c545c0e2c9bc4a7ebb35fb5b4298fe9232fdb14c992de7593176847b'], hints: [] }
}

const type = (text: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: t('ui.rescue-placeholder') }), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: t('ui.submit') }))
}

test('"J\'ai un code" opens the rescue field; the answer of the puzzle fails there, the rescue code passes', async () => {
  const onSolve = vi.fn()
  render(<Puzzle step={withoutField()} number={1} hintsSeen={0} onSolve={onSolve} onHint={() => {}} />)
  expect(screen.queryByRole('textbox')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: t('ui.rescue-open') }))
  type('test')
  expect((await screen.findByRole('alert', {}, { timeout: 5000 })).textContent).toBe(t('ui.wrong'))
  expect(onSolve).not.toHaveBeenCalled()
  type('Secours-de-test')
  await waitFor(() => expect(onSolve).toHaveBeenCalledOnce())
})

test('a typed-answer puzzle has no rescue link: its own field takes the code', () => {
  const step: StepContent = { ...withoutField(), puzzle: { type: 'text', config: { prompt: 'Énigme' } } }
  render(<Puzzle step={step} number={1} hintsSeen={0} onSolve={() => {}} onHint={() => {}} />)
  expect(screen.queryByRole('button', { name: t('ui.rescue-open') })).toBeNull()
})
