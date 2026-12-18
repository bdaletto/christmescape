import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Dialogue } from './Dialogue.tsx'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const lines = [
  { lineId: 'step1.success', text: ['Bonjour.', 'Deux.'] },
  { lineId: 'step1.pipoune', text: ['Salut.'] },
]
const typedText = (c: HTMLElement) => [...c.querySelectorAll('.vn-box p')].map(p => p.textContent).join('|')
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

test('types the line letter by letter, then shows it whole', () => {
  const { container } = render(<Dialogue lines={lines} />)
  expect(typedText(container)).toBe('|')
  advance(350 + 16 * 3)
  const partial = typedText(container)
  expect(partial).toMatch(/^Bo\w*\|$/)
  expect(partial.length).toBeLessThan('Bonjour.|'.length)
  advance(2000)
  expect(typedText(container)).toBe('Bonjour.|Deux.')
  expect(container.querySelector('.vn-next')).not.toBeNull()
})

test('speaker, listener and name come from the line style; their portraits are shown', () => {
  const { container } = render(<Dialogue lines={lines} />)
  expect(container.querySelector('.portrait.speaker')?.getAttribute('aria-label')).toBe(t('name.doudou'))
  expect(container.querySelector('.portrait.listener')?.getAttribute('aria-label')).toBe(t('name.pipoune'))
  expect(container.querySelector('.vn-name')?.textContent).toBe(t('name.doudou'))
  // the portraits are in design/assets/portraits since puzzles-1
  expect(container.querySelectorAll('.portrait img')).toHaveLength(2)
  expect(container.textContent).not.toContain('portrait à venir')
})

test('a tap while typing shows the whole line at once, the next tap goes to the next line', () => {
  const { container } = render(<Dialogue lines={lines} />)
  advance(400)
  fireEvent.click(container.querySelector('.vn')!)
  expect(typedText(container)).toBe('Bonjour.|Deux.')
  fireEvent.click(container.querySelector('.vn')!)
  expect(container.querySelector('.vn-name')?.textContent).toBe(t('name.pipoune'))
  expect(typedText(container)).toBe('')
})

test('Enter does the same as a tap', () => {
  const { container } = render(<Dialogue lines={lines} />)
  fireEvent.keyDown(document, { key: 'Enter' })
  expect(typedText(container)).toBe('Bonjour.|Deux.')
  fireEvent.keyDown(document, { key: 'Enter' })
  expect(container.querySelector('.vn-name')?.textContent).toBe(t('name.pipoune'))
})

test('"Continuer" on the last line calls onDone; without onDone, no button', () => {
  const onDone = vi.fn()
  render(<Dialogue lines={lines} onDone={onDone} />)
  expect(screen.queryByRole('button', { name: t('ui.next') })).toBeNull()
  fireEvent.keyDown(document, { key: 'Enter' })
  fireEvent.keyDown(document, { key: 'Enter' })
  advance(2000)
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(onDone).toHaveBeenCalledOnce()
  cleanup()

  const { container } = render(<Dialogue lines={lines} />)
  fireEvent.keyDown(document, { key: 'Enter' })
  fireEvent.keyDown(document, { key: 'Enter' })
  advance(2000)
  expect(container.querySelector('button')).toBeNull()
  expect(typedText(container)).toBe('Salut.')
})

test('screen readers get the whole line at once, the typed letters are hidden', () => {
  const { container } = render(<Dialogue lines={lines} />)
  expect(container.querySelector('.sr-only')?.textContent).toBe('Bonjour. Deux.')
  for (const p of container.querySelectorAll('.vn-box p')) expect(p.getAttribute('aria-hidden')).toBe('true')
})

test('reduced motion: no typing', () => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ matches: q.includes('reduce'), media: q }) as MediaQueryList)
  const { container } = render(<Dialogue lines={lines} />)
  expect(typedText(container)).toBe('Bonjour.|Deux.')
})

test('focus goes to the box, and back to the button that opened it', () => {
  const opener = document.createElement('button')
  document.body.append(opener)
  opener.focus()
  const { container, unmount } = render(<Dialogue lines={lines} />)
  expect(document.activeElement).toBe(container.querySelector('.vn-box'))
  unmount()
  expect(document.activeElement).toBe(opener)
  opener.remove()
})

test('a stage direction shows in italics, with no name and no portrait', () => {
  const { container } = render(<Dialogue lines={[{ lineId: 'step5.intro', text: ['Un homme masqué.'] }, { lineId: 'step5.devil', text: ['Bravo.'] }]} />)
  expect(container.querySelector('.vn-box')?.classList.contains('is-narration')).toBe(true)
  expect(container.querySelector('.vn-name')).toBeNull()
  expect(container.querySelector('.portrait')).toBeNull()
  fireEvent.click(container.querySelector('.vn')!)
  fireEvent.click(container.querySelector('.vn')!)
  expect(container.querySelector('.vn-box')?.classList.contains('is-narration')).toBe(false)
  expect(container.querySelector('.vn-name')?.textContent).toBe(t('name.devil'))
  expect(container.querySelector('.portrait.speaker')?.getAttribute('data-who')).toBe('devil')
})
