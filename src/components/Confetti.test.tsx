import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Confetti } from './Confetti.tsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const motion = (reduce: boolean) => {
  const real = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...real(q), matches: reduce && q.includes('prefers-reduced-motion') }))
}

// a 2d context that does nothing: jsdom has none
const context = () => {
  const ctx = { setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), translate: vi.fn(), rotate: vi.fn(), fillRect: vi.fn(), restore: vi.fn() }
  return vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
}

test('unmounted while it rains, the confetti stop', () => {
  motion(false)
  context()
  const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42)
  const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
  const { container, unmount } = render(<Confetti />)
  expect(container.querySelector('canvas#confetti')).not.toBeNull()
  expect(raf).toHaveBeenCalled()
  unmount()
  expect(cancel).toHaveBeenCalledWith(42)
})

test('nothing under prefers-reduced-motion', () => {
  motion(true)
  const getContext = context()
  const raf = vi.spyOn(window, 'requestAnimationFrame')
  render(<Confetti />)
  expect(getContext).not.toHaveBeenCalled()
  expect(raf).not.toHaveBeenCalled()
})

test('no crash when the canvas has no 2d context (jsdom)', () => {
  motion(false)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const raf = vi.spyOn(window, 'requestAnimationFrame')
  const { unmount } = render(<Confetti />)
  expect(raf).not.toHaveBeenCalled()
  unmount()
})
