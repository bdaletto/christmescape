import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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

const answer = async (text: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Ta réponse' }), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
}

// step 3: 3 against 3, then 1 against 1 between two candidates; ties go to the left plate (Math.random 0)
const proveOnTheBalance = async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const put = (plate: string, ...wheels: number[]) =>
    wheels.forEach(n => {
      fireEvent.click(screen.getByRole('button', { name: `Meule ${n}` }))
      fireEvent.click(screen.getByRole('button', { name: `Plateau de ${plate}` }))
    })
  put('gauche', 1, 2, 3)
  put('droite', 4, 5, 6)
  fireEvent.click(screen.getByRole('button', { name: 'Peser' }))
  for (const n of [1, 2, 3, 4, 5, 6]) for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole('button', { name: `Meule ${n}` }))
  put('gauche', 1)
  put('droite', 2)
  fireEvent.click(screen.getByRole('button', { name: 'Peser' }))
  fireEvent.click(screen.getByRole('button', { name: 'Meule 1' }))
  fireEvent.click(screen.getByRole('button', { name: t('ui.balance-choose') }))
}

test('App renders without error', () => {
  const { container } = render(<App />)
  expect(container).toBeTruthy()
})

test('the whole game: the puzzles, the balance at step 3, then the final title', async () => {
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  for (let n = 1; n <= 5; n++) {
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t(`step${n}.title`))
    await (n === 3 ? proveOnTheBalance() : answer('test'))
    fireEvent.click(await screen.findByRole('button', { name: 'Continuer' }))
  }
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t('final.title'))
  expect(container.querySelectorAll('.garland .on')).toHaveLength(5)
})

test('a wrong answer shows the message, keeps the value, and a right one passes', async () => {
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  await answer('raclette')
  expect((await screen.findByRole('alert')).textContent).toBe(t('ui.wrong'))
  const field = screen.getByRole('textbox', { name: 'Ta réponse' })
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect((field as HTMLInputElement).value).toBe('raclette')
  await answer('Test')
  await screen.findByRole('button', { name: 'Continuer' })
  expect(container.querySelector('.progress-text')?.textContent).toBe(t('ui.progress', { done: 1, total: 5 }))
  expect(container.querySelector('.doudou-slot')?.getAttribute('aria-label')).toBe('Doudou — étape 1 (image à venir)')
})

test('a solved step is saved at once', async () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  await answer('test')
  await screen.findByRole('button', { name: 'Continuer' })
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 1, hints: {} })
})

test('after one step and a reload, the home screen resumes at the next puzzle', () => {
  saved(1)
  const { container } = render(<App />)
  expect(container.querySelector('.glass p')?.textContent).toBe(t('ui.resume'))
  expect(container.querySelector('.progress-text')?.textContent).toBe(t('ui.progress', { done: 1, total: 5 }))
  expect(container.querySelector('.doudou-slot')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step2.title'))
})

test('a first visit has no resume', () => {
  render(<App />)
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
  render(<App />)
  expect(location.search).toBe('')
  expect(screen.getByRole('button', { name: 'Sauver Doudou' })).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 0, hints: {} })
})

test('a storage that throws: the game plays without resume', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new DOMException('denied', 'SecurityError') })
  }
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  await answer('test')
  fireEvent.click(await screen.findByRole('button', { name: 'Continuer' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step2.title'))
})
