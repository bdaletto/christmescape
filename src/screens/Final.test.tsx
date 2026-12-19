import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Final } from './Final.tsx'

// reduced motion: the dialogue shows its lines whole
const media = window.matchMedia
beforeEach(() => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: q.includes('prefers-reduced-motion') }))
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const spoken = () => document.querySelector('.vn .sr-only')?.textContent

test('time 1: the title, then the stage direction and Doudou, in that order', () => {
  const { container } = render(<Final />)
  expect(container.querySelector('h1.final-title')?.textContent).toBe(t('final.title'))
  expect(spoken()).toBe(t('final.text'))
  expect(container.querySelector('.vn-name')).toBeNull() // a stage direction: no name
  fireEvent.click(container.querySelector('.vn')!)
  expect(spoken()).toBe(t('final.doudou'))
  expect(container.querySelector('.vn-name')?.textContent).toBe(t('name.doudou'))
  expect(screen.getByRole('button', { name: t('ui.next') })).toBeTruthy()
})
