import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.tsx'
import { t } from './content/texts.ts'
import { play, setPlace, unlock } from './game/sound.ts'

// the sound engine has its own test (src/game/sound.test.ts): here, only where the game calls it
vi.mock('./game/sound.ts', () => ({ unlock: vi.fn(), setPlace: vi.fn(), play: vi.fn(), isMuted: () => false, setMuted: vi.fn() }))

// the made-up rescue code of App.test.tsx, which also solves riddle 1
vi.mock('./content/steps.ts', async importOriginal => ({
  ...(await importOriginal<typeof import('./content/steps.ts')>()),
  rescueHash: 'd66f13867a1cc2a2f32301849a6826d5763c255a406c8899bcbb776dc71e6ef4',
}))
vi.mock('./screens/arrival.ts', () => ({ LOOK_MS: 0, TITLE_MS: 0, FLIGHT_MS: 0 }))

const media = window.matchMedia
beforeEach(() => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: q.includes('prefers-reduced-motion') }))
})
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.restoreAllMocks()
  localStorage.clear()
})

const answer = (text: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Ta réponse' }), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
}

test('Sauver Doudou unlocks the sound outside, then the living room; the note, the answers and the hint have their sounds', async () => {
  render(<App />)
  expect(setPlace).toHaveBeenLastCalledWith('outside')
  expect(unlock).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  expect(unlock).toHaveBeenCalledTimes(1)
  expect(setPlace).toHaveBeenLastCalledWith('living')

  fireEvent.click(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))
  expect(play).toHaveBeenLastCalledWith('note')
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  expect(setPlace).toHaveBeenLastCalledWith('attic')

  fireEvent.click(screen.getByRole('button', { name: t('ui.hint') }))
  expect(play).toHaveBeenLastCalledWith('hint')
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))

  answer('raclette')
  await waitFor(() => expect(play).toHaveBeenLastCalledWith('wrong'))
  answer('secours-de-test')
  await waitFor(() => expect(play).toHaveBeenLastCalledWith('right'))
})

test('Reprendre la mission unlocks the sound too', () => {
  localStorage.setItem('christmescape.progress', JSON.stringify({ v: 1, done: 1, hints: {} }))
  render(<App />)
  expect(setPlace).toHaveBeenLastCalledWith('living')
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(unlock).toHaveBeenCalledTimes(1)
  expect(setPlace).toHaveBeenLastCalledWith('kitchen')
})

test('the duel has its own ambience, and the living room comes back once The Devil has run away', async () => {
  localStorage.setItem('christmescape.progress', JSON.stringify({ v: 1, done: 5, hints: {}, solved: true }))
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(setPlace).toHaveBeenLastCalledWith('duel') // his defeat, in the dark room
  while (!screen.queryByRole('button', { name: 'Continuer' })) fireEvent.click(document.querySelector('.vn')!)
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  await waitFor(() => expect(setPlace).toHaveBeenLastCalledWith('living'))
})
