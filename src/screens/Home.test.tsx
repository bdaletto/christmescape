import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Home } from './Home.tsx'

test('Home shows the title, the intro and the start button, which calls onStart', () => {
  const onStart = vi.fn()
  const { container } = render(<Home onStart={onStart} />)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Doudou est coincé\u00a0!')
  // textContent, not getByText: its default normalizer collapses the non-breaking spaces
  expect(container.querySelector('.glass p')?.textContent).toBe(t('intro.text'))
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  expect(onStart).toHaveBeenCalledOnce()
})
