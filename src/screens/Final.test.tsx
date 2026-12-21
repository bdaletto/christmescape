import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { Final } from './Final.tsx'

// the gift's picture: none in the repo yet; a test sets one (.webp, the second name tried)
const gift = vi.hoisted(() => ({ url: undefined as string | undefined }))
vi.mock('../game/assets.ts', async importOriginal => {
  const real = await importOriginal<typeof import('../game/assets.ts')>()
  return { assetUrl: (name: string) => (name.startsWith('gift.') ? (name === 'gift.webp' ? gift.url : undefined) : real.assetUrl(name)) }
})

// reduced motion: the dialogue shows its lines whole
const media = window.matchMedia
beforeEach(() => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: q.includes('prefers-reduced-motion') }))
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  gift.url = undefined
})

const spoken = () => document.querySelector('.vn .sr-only')?.textContent

test('time 1: the title, then the stage direction and Doudou, in that order', () => {
  const { container } = render(<Final />)
  expect(container.querySelector('.final-band h1.final-title')?.textContent).toBe(t('final.title'))
  expect(spoken()).toBe(t('final.text'))
  expect(container.querySelector('.vn-name')).toBeNull() // a stage direction: no name
  fireEvent.click(container.querySelector('.vn')!)
  expect(spoken()).toBe(t('final.doudou'))
  expect(container.querySelector('.vn-name')?.textContent).toBe(t('name.doudou'))
  expect(screen.getByRole('button', { name: t('ui.next') })).toBeTruthy()
})

/** From time 1 to the gift: past the two lines, then "Continuer". */
const toGift = (container: HTMLElement) => {
  fireEvent.click(container.querySelector('.vn')!)
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
}

test('the four times in order: Doudou, the gift, Pipoune with the gift smaller, then "Continuer" to the end', () => {
  const { container } = render(<Final />)
  toGift(container)
  expect(container.querySelector('h1')).toBeNull()
  expect(container.querySelector('.vn')).toBeNull()
  const reveal = container.querySelector('.reveal')!
  expect(reveal.classList.contains('small')).toBe(false)
  expect(reveal.getAttribute('data-probe')).toBe('interactive')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: t('ui.next') }))

  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(container.querySelector('.reveal.small')?.getAttribute('data-probe')).toBe('interactive')
  expect(screen.getByRole('img', { name: t('final.image-alt') })).toBeTruthy()
  expect(spoken()).toBe(t('final.pipoune'))
  expect(container.querySelector('.vn-name')?.textContent).toBe(t('name.pipoune'))

  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(container.querySelector('.reveal')).toBeNull()
  expect(container.querySelector('.vn')).toBeNull()
  const end = container.querySelector('.the-end')!
  expect(end.getAttribute('data-probe')).toBe('interactive')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t('final.end'))
  expect(end.querySelector('.the-end-text')?.textContent).toBe(t('final.end-text'))
  expect(document.activeElement).toBe(screen.getByRole('button', { name: t('final.replay-gift') }))
})

/** From time 1 to the end: the gift, Pipoune, then "Continuer". */
const toEnd = (container: HTMLElement) => {
  toGift(container)
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
}

test('"Revoir le cadeau" shows the voucher again, with no paper and no new confetti, then "Continuer" goes back to the end', () => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: false }))
  const { container } = render(<Final />)
  for (let i = 0; i < 5 && !screen.queryByRole('button', { name: t('ui.next') }); i++) fireEvent.click(container.querySelector('.vn')!)
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  const rain = container.querySelector('canvas#confetti')
  expect(rain).not.toBeNull()
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  for (let i = 0; i < 5 && !screen.queryByRole('button', { name: t('ui.next') }); i++) fireEvent.click(container.querySelector('.vn')!)
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))

  fireEvent.click(screen.getByRole('button', { name: t('final.replay-gift') }))
  expect(container.querySelector('.reveal:not(.small) .voucher')).not.toBeNull()
  expect(container.querySelector('.voucher-wrap')).toBeNull() // no paper the second time
  expect(container.querySelector('canvas#confetti')).toBe(rain) // the same burst, never a new one
  expect(document.activeElement).toBe(screen.getByRole('button', { name: t('ui.next') }))

  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(container.querySelector('.vn')).toBeNull() // not Pipoune again
  expect(container.querySelector('.the-end')).not.toBeNull()
})

test('a tap on the gift seen again goes back to the end too', () => {
  const { container } = render(<Final />)
  toEnd(container)
  fireEvent.click(screen.getByRole('button', { name: t('final.replay-gift') }))
  fireEvent.click(container.querySelector('.gift-slot')!)
  expect(container.querySelector('.the-end')).not.toBeNull()
})

test('a tap on the gift shows Pipoune too', () => {
  const { container } = render(<Final />)
  toGift(container)
  fireEvent.click(container.querySelector('.gift-slot')!)
  expect(container.querySelector('.reveal.small')).not.toBeNull()
  expect(spoken()).toBe(t('final.pipoune'))
})

test('the gift is a voucher with its kicker and caption, at time 2 and still at time 3', () => {
  const { container } = render(<Final />)
  toGift(container)
  const texts = () => [...container.querySelectorAll('.voucher .voucher-kicker, .voucher .voucher-caption')].map(p => p.textContent)
  expect(texts()).toEqual([t('final.voucher'), t('final.caption')])
  expect(container.querySelector('.voucher .voucher-from')?.textContent).toBe(t('final.from'))
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(container.querySelector('.reveal.small .voucher')).not.toBeNull()
  expect(texts()).toEqual([t('final.voucher'), t('final.caption')])
})

test('the wrapping paper: under reduced motion never, else on the first reveal only, not at time 3', () => {
  const { container, unmount } = render(<Final />)
  toGift(container)
  expect(container.querySelector('.voucher-wrap')).toBeNull()
  unmount()

  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: false }))
  const moving = render(<Final />).container
  // typing: a tap shows the whole line, the next goes on
  for (let i = 0; i < 5 && !screen.queryByRole('button', { name: t('ui.next') }); i++) fireEvent.click(moving.querySelector('.vn')!)
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(moving.querySelectorAll('.voucher-wrap .voucher-wrap-half')).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(moving.querySelector('.reveal.small .voucher')).not.toBeNull()
  expect(moving.querySelector('.voucher-wrap')).toBeNull()
})

test('without the picture, the drawn parcel in its dashed frame, on the voucher, named for screen readers', () => {
  const { container } = render(<Final />)
  toGift(container)
  const slot = screen.getByRole('img', { name: t('final.image-alt') })
  expect(slot.closest('.voucher')).not.toBeNull()
  expect(slot.classList.contains('is-drawn')).toBe(true) // the dashed frame
  expect(slot.querySelector('svg .gift-box')).not.toBeNull()
  expect(container.querySelector('.gift-slot img')).toBeNull()
})

test('with the picture, the image and its alt, with no frame (decision-log 2026-12-19 17:04)', () => {
  gift.url = '/christmescape/assets/gift.webp'
  const { container } = render(<Final />)
  toGift(container)
  const img = screen.getByRole('img', { name: t('final.image-alt') })
  expect(img.tagName).toBe('IMG')
  expect(img.closest('.voucher')).not.toBeNull()
  expect(img.getAttribute('src')).toBe(gift.url)
  expect(container.querySelector('.gift-slot')?.classList.contains('is-drawn')).toBe(false)
  expect(container.querySelector('.gift-slot svg')).toBeNull()
})
