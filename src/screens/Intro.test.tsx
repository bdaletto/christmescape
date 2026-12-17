import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Intro } from './Intro.tsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('the arrival panel is inert until its fade ends, then "Ouvrir l\'enveloppe" takes the focus', () => {
  const { container } = render(<Intro onNext={() => {}} />)
  const panel = container.querySelector('.intro-arrival')!
  // textContent, not getByText: its default normalizer collapses the non-breaking spaces
  expect(panel.querySelector('p')?.textContent).toBe(t('intro.text'))
  expect(panel.hasAttribute('inert')).toBe(true)
  expect(document.activeElement).toBe(document.body)
  fireEvent.animationEnd(panel)
  expect(panel.hasAttribute('inert')).toBe(false)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))
})

test('with reduced motion (no animation, no animationend) the arrival panel is ready at once', () => {
  const real = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({ ...real(query), matches: true }))
  const { container } = render(<Intro onNext={() => {}} />)
  expect(container.querySelector('.intro-arrival')?.hasAttribute('inert')).toBe(false)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))
})

test('the note, signed by The Devil, takes the focus, then "Continuer" calls onNext', () => {
  const onNext = vi.fn()
  const { container } = render(<Intro onNext={onNext} />)
  fireEvent.animationEnd(container.querySelector('.intro-arrival')!)
  fireEvent.click(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))

  const paper = container.querySelector('.note-paper')!
  expect(document.activeElement).toBe(paper)
  const lines = [...paper.querySelectorAll('p')].map(p => p.textContent)
  expect(lines).toHaveLength(2)
  expect(lines[1]).toBe('— The Devil')
  expect(`${lines[0]} ${lines[1]}`).toBe(t('intro.note'))
  expect(container.querySelector('.intro-arrival')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  expect(onNext).toHaveBeenCalledOnce()
})
