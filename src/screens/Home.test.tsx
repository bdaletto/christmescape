import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Home } from './Home.tsx'

afterEach(cleanup)

test('Home in resume shows the garland, the resume text and "Reprendre la mission"', () => {
  const onStart = vi.fn()
  const { container } = render(<Home onStart={onStart} resume={{ done: 1, total: 5 }} />)
  expect(container.querySelectorAll('.garland .on')).toHaveLength(1)
  expect(container.querySelector('.progress-text')?.textContent).toBe(t('ui.progress', { done: 1, total: 5 }))
  expect(container.querySelector('.glass p')?.textContent).toBe(t('ui.resume'))
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(onStart).toHaveBeenCalledOnce()
})

test('Home shows the title and the start button only, which calls onStart', () => {
  const onStart = vi.fn()
  const { container } = render(<Home onStart={onStart} />)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Par une froide nuit d\'hiver, le Père Noël Doudou s\'apprête à passer\u00a0!')
  // textContent, not getByText: its default normalizer collapses the non-breaking spaces
  expect(container.querySelector('.glass')).toBeNull() // intro.text comes inside the chalet (game-engine-7)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  expect(onStart).toHaveBeenCalledOnce()
})
