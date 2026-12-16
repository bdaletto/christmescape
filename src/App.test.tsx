import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import App from './App.tsx'
import { t } from './content/texts.ts'

// no vitest globals: Testing Library does not clean up by itself
afterEach(() => {
  cleanup()
  localStorage.clear()
})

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
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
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
  expect(JSON.parse(localStorage.getItem('christmescape.progress')!)).toEqual({ v: 1, done: 1, hints: {} })
})
