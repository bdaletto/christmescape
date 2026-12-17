import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App.tsx'
import { t } from './content/texts.ts'

// no vitest globals: Testing Library does not clean up by itself
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})

const KEY = 'christmescape.progress'
const saved = (done: number) => localStorage.setItem(KEY, JSON.stringify({ v: 1, done, hints: {} }))

// a first visit: Sauver Doudou, then The Devil's note, then the first puzzle
const enter = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  fireEvent.click(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
}

const answer = async (text: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Ta réponse' }), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
}

test('App renders without error', () => {
  const { container } = render(<App />)
  expect(container).toBeTruthy()
})

test('the whole game: five test puzzles, then the final title', async () => {
  const { container } = render(<App />)
  enter()
  for (let n = 1; n <= 5; n++) {
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t(`step${n}.title`))
    await answer('test')
    fireEvent.click(await screen.findByRole('button', { name: 'Continuer' }))
  }
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t('final.title'))
  expect(container.querySelectorAll('.garland .on')).toHaveLength(5)
})

test('a wrong answer shows the message, keeps the value, and a right one passes', async () => {
  const { container } = render(<App />)
  enter()
  await answer('raclette')
  expect((await screen.findByRole('alert')).textContent).toBe(t('ui.wrong'))
  const field = screen.getByRole('textbox', { name: 'Ta réponse' })
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect((field as HTMLInputElement).value).toBe('raclette')
  await answer('Test')
  await screen.findByRole('button', { name: 'Continuer' })
  expect(container.querySelector('.progress-text')?.textContent).toBe(t('ui.progress', { done: 1, total: 5 }))
  // the slot and the save follow in effects, which an async update may flush after the button shows
  await waitFor(() => expect(container.querySelector('.doudou-slot')?.getAttribute('aria-label')).toBe('Doudou — étape 1 (image à venir)'))
})

test('a solved step is saved at once', async () => {
  render(<App />)
  enter()
  await answer('test')
  await screen.findByRole('button', { name: 'Continuer' })
  await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 1, hints: {} }))
})

test('after one step and a reload, the home screen resumes at the next puzzle', () => {
  saved(1)
  const { container } = render(<App />)
  expect(container.querySelector('.glass p')?.textContent).toBe(t('ui.resume'))
  expect(container.querySelector('.progress-text')?.textContent).toBe(t('ui.progress', { done: 1, total: 5 }))
  expect(container.querySelector('.doudou-slot')).toBeNull()
  expect(container.querySelector('.depth.facade')?.classList.contains('is-hidden')).toBe(true) // the resume stays in the living room
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step2.title'))
})

test('a first visit has no resume and starts before the chalet, seen from afar', () => {
  const { container } = render(<App />)
  expect(container.querySelector('.depth.facade')?.classList.contains('is-hidden')).toBe(false)
  expect(screen.getByRole('button', { name: 'Sauver Doudou' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Reprendre la mission' })).toBeNull()
})

test('after the last step and a reload, the resume leads to the final screen', () => {
  saved(5)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t('final.title'))
})

test('?reset=1 clears the progress and leaves the address', () => {
  saved(3)
  history.replaceState(null, '', '/christmescape/?reset=1')
  const { container } = render(<App />)
  expect(location.search).toBe('')
  expect(container.querySelector('.depth.facade')?.classList.contains('is-hidden')).toBe(false) // back before the chalet
  expect(screen.getByRole('button', { name: 'Sauver Doudou' })).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 0, hints: {} })
})

test('a storage that throws: the game plays without resume', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new DOMException('denied', 'SecurityError') })
  }
  render(<App />)
  enter()
  await answer('test')
  fireEvent.click(await screen.findByRole('button', { name: 'Continuer' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step2.title'))
})

test('a first visit enters the living room: the note, without the slot of Doudou nor the garland, then the first puzzle', () => {
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  expect(container.querySelector('.intro-arrival p')?.textContent).toBe(t('intro.text'))
  expect(container.querySelector('.doudou-slot')).toBeNull()
  expect(container.querySelector('.garland')).toBeNull()
  expect(container.querySelector('.coffee-table .envelope')).not.toBeNull()
  fireEvent.click(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))
  expect(container.querySelector('.note-sign')?.textContent).toBe('— The Devil')
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step1.title'))
  expect(container.querySelector('.doudou-slot')).not.toBeNull()
})

test('a reload on the note, before the first puzzle, plays the entry again', () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  cleanup()
  render(<App />)
  expect(screen.getByRole('button', { name: 'Sauver Doudou' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Reprendre la mission' })).toBeNull()
})
