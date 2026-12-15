import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Home } from './Home.tsx'

test('Home shows the title, the intro and the start button, which calls onStart', () => {
  const onStart = vi.fn()
  render(<Home onStart={onStart} />)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Doudou est coincé !')
  expect(screen.getByText(t('intro.text'))).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  expect(onStart).toHaveBeenCalledOnce()
})
