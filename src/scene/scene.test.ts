import { afterEach, expect, test, vi } from 'vitest'
import { mountScene } from './scene.ts'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('destroy stops the camera glide, the snow and the shooting star', () => {
  // requestAnimationFrame and performance listed so the snow, the glide and the shooting star all run on fake time
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] })
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'home' })
  const svg = host.querySelector('svg')!
  const home = svg.getAttribute('viewBox')
  expect(vi.getTimerCount()).toBeGreaterThan(0)

  scene.setCamera('puzzle')
  vi.advanceTimersByTime(100)
  const gliding = svg.getAttribute('viewBox')
  expect(gliding).not.toBe(home) // the glide has started

  scene.destroy()
  vi.advanceTimersByTime(10_000)
  expect(svg.getAttribute('viewBox')).toBe(gliding)
  expect(vi.getTimerCount()).toBe(0)
})

test('mount, destroy and mount again leave one scene and no listener behind', () => {
  // Math.random drives the snow and a few colours (as in the mock-ups); fixed here to compare the SVG
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const added = vi.spyOn(window, 'addEventListener')
  const removed = vi.spyOn(window, 'removeEventListener')
  const host = document.createElement('div')

  const first = mountScene(host, { camera: 'home' })
  expect(host.querySelectorAll('svg')).toHaveLength(1)
  expect(host.querySelectorAll('canvas')).toHaveLength(1)
  const firstSvg = host.querySelector('svg')!.outerHTML
  first.destroy()
  expect(host.childElementCount).toBe(0)
  expect(removed.mock.calls.length).toBe(added.mock.calls.length)

  const second = mountScene(host, { camera: 'home' })
  expect(host.querySelectorAll('svg')).toHaveLength(1)
  expect(host.querySelectorAll('canvas')).toHaveLength(1)
  expect(host.querySelector('svg')!.outerHTML).toBe(firstSvg)
  second.destroy()
  expect(host.querySelectorAll('svg, canvas')).toHaveLength(0)
  expect(removed.mock.calls.length).toBe(added.mock.calls.length)
  expect(added.mock.calls.length).toBeGreaterThan(0)
})

test('two mounts draw the same sky', () => {
  const host = document.createElement('div')
  const stars = () => [...host.querySelectorAll('.star')].map(s => `${s.getAttribute('cx')},${s.getAttribute('cy')}`).join(' ')
  mountScene(host, { camera: 'home' }).destroy()
  const a = mountScene(host, { camera: 'home' })
  const first = stars()
  a.destroy()
  const b = mountScene(host, { camera: 'home' })
  expect(stars()).toBe(first)
  b.destroy()
})

test('boots and Doudou slot follow their setters', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'puzzle', doudou: { label: 'Doudou' } })
  const slot = () => host.querySelector('.doudou-slot')
  expect(slot()?.getAttribute('aria-label')).toBe('Doudou')
  expect(slot()?.querySelector('text')?.textContent).toBe('Doudou')
  expect(slot()?.querySelector('.chip')?.getAttribute('width')).toBe('200')

  scene.setDoudou({ label: 'Doudou', image: 'doudou.webp' })
  expect(slot()?.querySelector('image')?.getAttribute('href')).toBe('doudou.webp')
  expect(slot()?.querySelector('.chip')).toBeNull()
  expect(host.querySelectorAll('.doudou-slot')).toHaveLength(1)

  scene.setDoudou(undefined)
  expect(slot()).toBeNull()

  scene.setBoots(false)
  expect(host.querySelector('.boots')?.classList.contains('is-hidden')).toBe(true)
  scene.setBoots(true)
  expect(host.querySelector('.boots')?.classList.contains('is-hidden')).toBe(false)
  scene.destroy()
})
