import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { HintRow } from './HintRow.tsx'

// reduced motion: the lines show whole, no typing to wait for
const media = window.matchMedia
beforeEach(() => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: q.includes('prefers-reduced-motion') }))
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const hints = ['Premier.', 'Deuxième.', 'Troisième.']

/** HintRow with the count kept as the game keeps it. */
function Counted({ onHint }: { onHint?: () => void }) {
  const [seen, setSeen] = useState(0)
  return <HintRow hints={hints} seen={seen} onHint={() => { onHint?.(); setSeen(seen + 1) }} />
}

/** The paragraphs of each line of the open dialogue, tapping through to "Continuer", which closes it. */
const readHints = () => {
  const lines: string[][] = []
  for (;;) {
    lines.push([...document.querySelectorAll('.vn-box p')].map(p => p.textContent ?? ''))
    const next = screen.queryByRole('button', { name: t('ui.next') })
    if (next) {
      fireEvent.click(next)
      return lines
    }
    fireEvent.click(document.querySelector('.vn')!)
  }
}
const label = (n: number) => t('ui.hint-label', { n })

test('one more hint at each tap, Mimoune speaking, only the new one', () => {
  const onHint = vi.fn()
  render(<Counted onHint={onHint} />)
  fireEvent.click(screen.getByRole('button', { name: t('ui.hint') }))
  expect(document.querySelector('.vn-name')?.textContent).toBe(t('name.mimoune'))
  expect(document.querySelector('.portrait.speaker')?.getAttribute('data-who')).toBe('mimoune')
  expect(readHints()).toEqual([[label(1), 'Premier.']])
  fireEvent.click(screen.getByRole('button', { name: t('ui.hint') }))
  expect(readHints()).toEqual([[label(2), 'Deuxième.']])
  expect(onHint).toHaveBeenCalledTimes(2)
})

test('"Relire" opens the last hint seen again, alone and without counting; gone once the 3 are seen', () => {
  const onHint = vi.fn()
  render(<Counted onHint={onHint} />)
  const again = () => screen.queryByRole('button', { name: t('ui.hint-last-label') })
  expect(again()).toBeNull()
  for (const n of [1, 2]) {
    fireEvent.click(screen.getByRole('button', { name: t('ui.hint') }))
    readHints()
    fireEvent.click(again()!)
    expect(readHints()).toEqual([[label(n), hints[n - 1]]])
    expect(onHint).toHaveBeenCalledTimes(n)
  }
  fireEvent.click(screen.getByRole('button', { name: t('ui.hint') }))
  readHints()
  expect(again()).toBeNull()
})

test('after the 3 hints, the button reads them again and Mimoune has nothing more', () => {
  const onHint = vi.fn()
  render(<Counted onHint={onHint} />)
  for (let i = 0; i < 3; i++) {
    fireEvent.click(screen.getByRole('button', { name: t('ui.hint') }))
    readHints()
  }
  fireEvent.click(screen.getByRole('button', { name: t('ui.hint-again') }))
  expect(readHints()).toEqual([
    [label(1), 'Premier.'],
    [label(2), 'Deuxième.'],
    [label(3), 'Troisième.', t('ui.hint-none')],
  ])
  expect(onHint).toHaveBeenCalledTimes(3)
})

test("Mimoune's badge gives way to her portrait while she speaks", () => {
  render(<Counted />)
  expect(screen.getByRole('img', { name: t('name.mimoune') }).classList.contains('badge')).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: t('ui.hint') }))
  expect(document.querySelector('.badge')).toBeNull()
  readHints()
  expect(document.querySelector('.badge')).not.toBeNull()
})

test('a puzzle without hints has neither badge nor button', () => {
  const { container } = render(<HintRow hints={[]} seen={0} onHint={() => {}} />)
  expect(container.innerHTML).toBe('')
})
