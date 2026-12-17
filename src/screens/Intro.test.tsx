import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Intro } from './Intro.tsx'

afterEach(cleanup)

test('Intro shows intro.text, then the note signed by The Devil, then calls onNext', () => {
  const onNext = vi.fn()
  const { container } = render(<Intro onNext={onNext} />)
  // textContent, not getByText: its default normalizer collapses the non-breaking spaces
  expect(container.querySelector('.intro-arrival p')?.textContent).toBe(t('intro.text'))
  expect(container.querySelector('.note-paper')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))

  const lines = [...container.querySelectorAll('.note-paper p')].map(p => p.textContent)
  expect(lines).toHaveLength(2)
  expect(lines[1]).toBe('— The Devil')
  expect(`${lines[0]} ${lines[1]}`).toBe(t('intro.note'))
  expect(container.querySelector('.intro-arrival')).toBeNull()
  const next = screen.getByRole('button', { name: 'Continuer' })
  expect(document.activeElement).toBe(next)
  fireEvent.click(next)
  expect(onNext).toHaveBeenCalledOnce()
})
