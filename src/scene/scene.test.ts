/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import { project } from './effects.ts'
import { mountScene, SLIDE_MS, SLIDE_OUT_MS } from './scene.ts'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('destroy stops the camera glide, the effects loop and the shooting star', () => {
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
  expect(host.querySelectorAll('svg')).toHaveLength(17) // the sky, 12 depths (the facade and the five rooms too), 3 sprites, Mimoune's image
  expect(host.querySelectorAll('canvas')).toHaveLength(10) // effects at 0.08, 0.18, 0.5, 0.51, 0.52, 0.53, 0.54, 0.55, 0.75, 1.1
  const firstSvg = host.innerHTML
  first.destroy()
  expect(host.childElementCount).toBe(0)
  expect(removed.mock.calls.length).toBe(added.mock.calls.length)

  const second = mountScene(host, { camera: 'home' })
  expect(host.querySelectorAll('svg')).toHaveLength(17) // the sky, 12 depths (the facade and the five rooms too), 3 sprites, Mimoune's image
  expect(host.querySelectorAll('canvas')).toHaveLength(10) // effects at 0.08, 0.18, 0.5, 0.51, 0.52, 0.53, 0.54, 0.55, 0.75, 1.1
  expect(host.innerHTML).toBe(firstSvg)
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

  expect(slot()?.querySelector('rect.frame')).not.toBeNull() // the frame stays while the image is missing
  scene.setDoudou({ label: 'Doudou', image: 'doudou.webp', box: [10, 20, 300, 600] })
  expect(slot()?.querySelector('image')?.getAttribute('href')).toBe('doudou.webp')
  // fitted to the flue at the opaque box of the image, without a frame; the camera keeps its own viewBox off it
  scene.setCamera('home')
  expect(slot()?.querySelector('svg')?.getAttribute('viewBox')).toBe('10 20 300 600')
  expect(slot()?.querySelector('rect.frame')).toBeNull()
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

test('nothing animated is left in the SVG: the moving lights are canvas effects', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'puzzle', doudou: { label: 'Doudou' } })
  expect(host.querySelectorAll('svg .star:not(.still), svg .sparkle, svg .bulb, svg .glow, svg .flame, svg .puff, svg .shooting')).toHaveLength(0)
  expect(host.querySelectorAll('svg .star.still').length).toBeGreaterThan(100)
  scene.destroy()
})

test('effects land where the viewBox puts the world', () => {
  // a 800 x 450 canvas framed on the whole 1600 x 900 world: half scale, no offset
  expect(project([0, 0, 1600, 900], 800, 450)).toEqual({ s: 0.5, ox: 0, oy: 0 })
  // the camera moved right and down by 100: the world shifts left and up by 50 px
  expect(project([100, 100, 1600, 900], 800, 450)).toEqual({ s: 0.5, ox: -50, oy: -50 })
  // a taller canvas: slice keeps the height, centres the width
  const { s, ox } = project([0, 0, 1600, 900], 400, 450)
  expect(s).toBe(0.5)
  expect(ox).toBe(-200)
})

test("the decor is never animated: only sprites and Doudou's slot keep a CSS animation, and each depth has its own SVG", () => {

  const css = readFileSync('src/scene/scene.css', 'utf8') // vitest runs from the repo's root
  const animated = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => /animation\s*:/.test(body) && !/animation\s*:\s*none/.test(body))
    .map(([, selector]) => selector.trim())
  expect(animated.length).toBeGreaterThan(0)
  // the sprites and Doudou's slot each have their own small SVG: only they are repainted
  for (const selector of animated) expect(selector).toMatch(/\.sprite |\.doudou-slot /)

  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'puzzle', doudou: { label: 'Doudou' } })
  const depths = [...host.querySelectorAll<HTMLElement>('.depth')]
  expect(depths.map(d => d.dataset.depth)).toEqual(['0.08', '0.18', '0.32', '0.5', '0.51', '0.52', '0.53', '0.54', '0.55', '0.56', '0.75', '0.5', '1.1']) // the facade, then the rooms, over the house; Doudou's slot just under the foreground
  for (const d of depths) expect(d.querySelectorAll(':scope > svg:not(.sprite) > .layer')).toHaveLength(1)
  expect([...host.querySelectorAll('.sprite')].map(s => s.firstElementChild?.getAttribute('class'))).toEqual(['boots', 'cat', 'hearth-out'])
  expect(host.querySelector('.doudou-slot')?.closest('svg')?.getAttribute('aria-hidden')).toBe('false')
  scene.destroy()
})

test('Doudou slot covers the house effects, and the foreground ones cover it, as in one SVG', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'puzzle', doudou: { label: 'Doudou' } })
  const kids = [...host.children]
  const slot = kids.indexOf(host.querySelector('.doudou-slot')!.closest('.depth')!)
  const after = (depth: string) => kids.indexOf(host.querySelector(`.depth[data-depth="${depth}"]`)!) + 1
  expect(kids[after('0.5')].tagName).toBe('CANVAS') // the house effects, under the slot
  expect(after('0.5')).toBeLessThan(slot)
  expect(kids[after('1.1')].tagName).toBe('CANVAS') // the foreground effects and the snow, over it
  expect(after('1.1')).toBeGreaterThan(slot)
  scene.destroy()
})

test('a camera change moves the depths by the new scale, without waiting for the pointer', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] })
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1440)
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(900)
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'home' })
  window.dispatchEvent(new MouseEvent('pointermove', { clientX: 0, clientY: 0 }))
  vi.advanceTimersByTime(3000) // the parallax settles
  const front = host.querySelector<HTMLElement>('.depth[data-depth="1.1"]')!
  const before = front.style.transform
  expect(before).not.toBe('translate(0.0px, 0.0px)')
  scene.setCamera('final')
  vi.advanceTimersByTime(1000)
  expect(front.style.transform).not.toBe(before)
  scene.destroy()
})

test('the facade hides the cut-away house from the outside camera only', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'outside' })
  const parts = [...host.querySelectorAll('.facade')]
  expect(parts.map(e => e.tagName.toLowerCase())).toEqual(['div', 'canvas']) // its depth, then its effects
  expect(parts.every(e => !e.classList.contains('is-hidden'))).toBe(true)
  scene.setCamera('puzzle')
  scene.setCamera('home') // a second change cut the entry short: inside at once
  expect(parts.every(e => e.classList.contains('is-hidden'))).toBe(true)
  scene.destroy()
  const inside = mountScene(host, { camera: 'home' })
  expect([...host.querySelectorAll('.facade')].every(e => e.classList.contains('is-hidden'))).toBe(true)
  inside.destroy()
})

test('leaving the outside camera zooms to the door, fades the facade, then frames the room, in 2.3 s', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] })
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(390)
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(844)
  const ref = document.createElement('div')
  const home = mountScene(ref, { camera: 'home' })
  const room = ref.querySelector('svg')!.getAttribute('viewBox')
  home.destroy()

  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'outside' })
  const svg = host.querySelector('svg')!
  const width = () => Number(svg.getAttribute('viewBox')!.split(' ')[2])
  const outside = width()
  const facade = host.querySelector('.depth.facade')!
  scene.setCamera('home')
  vi.advanceTimersByTime(1100)
  expect(width()).toBeLessThan(outside / 2) // close on the door, nearer than the room
  expect(width()).toBeLessThan(Number(room!.split(' ')[2]))
  expect(facade.classList.contains('is-hidden')).toBe(false)
  vi.advanceTimersByTime(200)
  expect(facade.classList.contains('is-hidden')).toBe(true) // fading (scene.css)
  vi.advanceTimersByTime(1100)
  expect(svg.getAttribute('viewBox')).toBe(room)
  scene.destroy()
})

test('with reduced motion, leaving the outside camera fades the facade and frames the room at once', () => {
  const real = window.matchMedia
  window.matchMedia = (query: string) => ({ ...real(query), matches: true })
  try {
    const ref = document.createElement('div')
    const home = mountScene(ref, { camera: 'home' })
    const room = ref.querySelector('svg')!.getAttribute('viewBox')
    home.destroy()
    const host = document.createElement('div')
    const scene = mountScene(host, { camera: 'outside' })
    scene.setCamera('home')
    expect(host.querySelector('svg')!.getAttribute('viewBox')).toBe(room)
    expect(host.querySelector('.depth.facade')!.classList.contains('is-hidden')).toBe(true)
    scene.destroy()
  } finally {
    window.matchMedia = real
  }
  const css = readFileSync('src/scene/scene.css', 'utf8')
  expect(css).toMatch(/prefers-reduced-motion[\s\S]*\.facade\.is-hidden\s*\{\s*transition: opacity 0\.4s/)
})

test('from room to room, the room left stays whole under the next one while it fades in, then goes', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'attic' })
  const parts = (name: string) => [...host.querySelectorAll(`.room[data-room="${name}"]`)]
  const state = (name: string) => parts(name).map(el => [el.classList.contains('is-hidden'), el.classList.contains('is-behind')])
  scene.setCamera('kitchen')
  expect(state('attic')).toEqual([[true, true], [true, true]]) // hidden after the fade (scene.css)
  expect(state('kitchen')).toEqual([[false, false], [false, false]])
  window.dispatchEvent(new Event('resize')) // mid-fade: the attic stays whole under the kitchen
  expect(state('attic')).toEqual([[true, true], [true, true]])
  scene.setCamera('pantry')
  expect(state('attic')).toEqual([[true, false], [true, false]])
  expect(state('kitchen')).toEqual([[true, true], [true, true]])
  scene.setCamera('table') // back to the living room: the room fades out over it
  expect(state('kitchen')).toEqual([[true, false], [true, false]])
  expect(state('pantry')).toEqual([[true, false], [true, false]])
  scene.destroy()

  const css = readFileSync('src/scene/scene.css', 'utf8')
  expect(css).toMatch(/\.room\.is-hidden\.is-behind\s*\{\s*transition: opacity 0s linear 0\.6s, visibility 0s linear 0\.6s;/)
  expect(css).toMatch(/prefers-reduced-motion[\s\S]*\.room\.is-hidden\.is-behind\s*\{\s*transition: opacity 0s linear 0\.4s/)
})

test('with reduced motion, a room is framed at once', () => {
  const real = window.matchMedia
  window.matchMedia = (query: string) => ({ ...real(query), matches: true })
  try {
    const ref = document.createElement('div')
    const attic = mountScene(ref, { camera: 'attic' })
    const framed = ref.querySelector('svg')!.getAttribute('viewBox')
    attic.destroy()
    const host = document.createElement('div')
    const scene = mountScene(host, { camera: 'home' })
    scene.setCamera('attic')
    expect(host.querySelector('svg')!.getAttribute('viewBox')).toBe(framed)
    scene.destroy()
  } finally {
    window.matchMedia = real
  }
})

test('the coffee table stands in the living room, The Devil\'s envelope on it, under the facade', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'home' })
  const table = host.querySelector('.coffee-table')!
  expect(table.closest<HTMLElement>('.depth')?.dataset.depth).toBe('0.5')
  expect(table.querySelector('.envelope')).not.toBeNull()
  scene.destroy()
})

test('a room and its canvas show only from its camera, and hide the yard and the foreground in front of it', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'home', doudou: { label: 'Doudou' } })
  const attic = [...host.querySelectorAll('.room[data-room="attic"]')]
  expect(attic.map(el => el.tagName)).toEqual(['DIV', 'CANVAS'])
  const outdoor = [...host.querySelectorAll('.outdoor')]
  expect(outdoor).toHaveLength(4) // the yard and the foreground, each with its canvas
  const hidden = (els: Element[]) => els.map(el => el.classList.contains('is-hidden'))
  expect(hidden(attic)).toEqual([true, true])
  expect(hidden(outdoor)).toEqual([false, false, false, false])

  scene.setCamera('attic')
  expect(hidden(attic)).toEqual([false, false])
  expect(hidden(outdoor)).toEqual([true, true, true, true])
  expect(host.querySelector('.doudou-slot')!.closest('.depth')!.classList.contains('is-hidden')).toBe(false) // Doudou stays, in the flue

  scene.setCamera('kitchen') // the next room: the attic goes, the kitchen comes
  expect(hidden(attic)).toEqual([true, true])
  expect(hidden([...host.querySelectorAll('.room[data-room="kitchen"]')])).toEqual([false, false])
  expect(hidden(outdoor)).toEqual([true, true, true, true])

  scene.setCamera('pantry')
  expect(hidden([...host.querySelectorAll('.room[data-room="kitchen"]')])).toEqual([true, true])
  expect(hidden([...host.querySelectorAll('.room[data-room="pantry"]')])).toEqual([false, false])

  scene.setCamera('cellar')
  expect(hidden([...host.querySelectorAll('.room[data-room="pantry"]')])).toEqual([true, true])
  expect(hidden([...host.querySelectorAll('.room[data-room="cellar"]')])).toEqual([false, false])

  scene.setCamera('duel') // the duel, the living room with the lights out (game-engine-13): a still room, no canvas
  expect(hidden([...host.querySelectorAll('.room[data-room="cellar"]')])).toEqual([true, true])
  expect(hidden([...host.querySelectorAll('.room[data-room="duel"]')])).toEqual([false])
  expect(hidden(outdoor)).toEqual([true, true, true, true])

  scene.setCamera('table') // The Devil gone, back in the living room: no room, the yard shows again
  expect(hidden([...host.querySelectorAll('.room')]).every(Boolean)).toBe(true)
  expect(hidden(outdoor)).toEqual([false, false, false, false])

  scene.setCamera('home') // back in the living room
  expect(hidden(attic)).toEqual([true, true])
  expect(hidden(outdoor)).toEqual([false, false, false, false])
  scene.destroy()
})

test('the fire goes out: no halo, embers, a puff of soot; mounted out, at once and without a puff', () => {
  const host = document.createElement('div')
  const scene = mountScene(host, { camera: 'table' })
  expect(host.querySelector('.fire-glow')).not.toBeNull()
  expect(host.querySelector('.sprite > .hearth-out .hearth-smoke')).not.toBeNull() // embers and soot in their own small SVG
  expect(host.classList.contains('fire-out')).toBe(false)
  scene.setFire(false)
  expect(host.classList.contains('fire-out')).toBe(true)
  expect(host.classList.contains('puffing')).toBe(true)
  scene.setFire(true)
  expect(host.classList.contains('fire-out')).toBe(false)
  scene.destroy()

  const again = mountScene(host, { camera: 'final', fire: false })
  expect(host.classList.contains('fire-out')).toBe(true)
  expect(host.classList.contains('puffing')).toBe(false)
  again.destroy()
})

test('Doudou slides out of a room and into the next one; he leaves for good before the duel, and arrives after it', () => {
  vi.useFakeTimers()
  const host = document.createElement('div')
  const slot = { label: 'Doudou', image: 'doudou-1.webp', box: [214, 71, 535, 883] as const }
  const drop = () => host.querySelector('.doudou-slot .drop')
  const move = () => [...(drop()?.classList ?? [])].filter(c => c.startsWith('is-'))
  const scene = mountScene(host, { camera: 'puzzle' })
  scene.setCamera('attic') // from the note: he comes in by the top
  scene.setDoudou(slot)
  expect(move()).toEqual(['is-arriving'])
  scene.setDoudou({ ...slot, image: 'doudou-2.webp' }) // the puzzle solved: his next image, at his place
  expect(move()).toEqual([])
  scene.setCamera('kitchen')
  expect(move()).toEqual(['is-sliding'])
  expect((drop() as SVGGElement).style.getPropertyValue('--out')).toMatch(/^\d+px$/)
  expect((drop() as SVGGElement).style.getPropertyValue('--in')).toMatch(/^-\d+px$/)
  window.dispatchEvent(new Event('resize')) // a phone's address bar: the slide goes on, the scene is framed after it
  expect(move()).toEqual(['is-sliding'])
  vi.advanceTimersByTime(SLIDE_MS + 1)
  expect(move()).toEqual([])
  scene.setCamera('pantry')
  expect(move()).toEqual(['is-sliding'])
  const width = window.innerWidth
  window.innerWidth = width - 200 // the phone turned: cut short, at his place
  window.dispatchEvent(new Event('resize'))
  window.innerWidth = width
  expect(move()).toEqual([])
  scene.setCamera('duel')
  scene.setDoudou(undefined)
  expect(move()).toEqual(['is-leaving'])
  vi.advanceTimersByTime(SLIDE_OUT_MS + 50)
  expect(drop()).toBeNull()
  scene.setCamera('table') // The Devil gone
  scene.setDoudou(slot)
  expect(move()).toEqual(['is-arriving'])
  expect(host.querySelectorAll('.doudou-slot')).toHaveLength(1)
  scene.destroy()
  vi.useRealTimers()
})

test('with reduced motion, Doudou does not slide: the next room comes at once, and he goes at once before the duel', () => {
  const real = window.matchMedia
  window.matchMedia = (query: string) => ({ ...real(query), matches: true })
  try {
    const host = document.createElement('div')
    const slot = { label: 'Doudou', image: 'doudou-1.webp', box: [214, 71, 535, 883] as const }
    const moving = () => host.querySelector('.doudou-slot .drop[class*="is-"]')
    const scene = mountScene(host, { camera: 'puzzle' })
    scene.setCamera('attic')
    scene.setDoudou(slot)
    expect(moving()).toBeNull()
    scene.setCamera('kitchen')
    expect(moving()).toBeNull()
    expect(host.querySelector('.depth.room[data-room="kitchen"]')!.classList.contains('is-hidden')).toBe(false)
    scene.setCamera('duel')
    scene.setDoudou(undefined)
    expect(host.querySelector('.doudou-slot')).toBeNull()
    scene.destroy()
  } finally {
    window.matchMedia = real
  }
})

test('Doudou in the hearth: sitting in the firebox, falling there only when he comes from the flue', () => {
  const host = document.createElement('div')
  const slot = { label: 'Doudou', image: 'doudou-5.webp', box: [94, 113, 849, 837] as const }
  const fit = () => host.querySelector('.doudou-slot svg')
  const scene = mountScene(host, { camera: 'table', doudou: slot })
  expect([fit()?.getAttribute('x'), fit()?.getAttribute('y')]).toEqual(['740', '330'])
  scene.setDoudou({ ...slot, hearth: true })
  expect([fit()?.getAttribute('x'), fit()?.getAttribute('y'), fit()?.getAttribute('width'), fit()?.getAttribute('height')]).toEqual(['730', '530', '140', '108'])
  expect(fit()?.getAttribute('preserveAspectRatio')).toBe('xMidYMax meet')
  expect(host.querySelector('.doudou-slot .is-falling')).not.toBeNull()
  scene.setDoudou({ ...slot, hearth: true })
  expect(host.querySelector('.doudou-slot .is-falling')).toBeNull() // already there
  scene.destroy()

  // a reload on the final screen: already in the hearth, no fall
  const again = mountScene(host, { camera: 'final', doudou: { ...slot, hearth: true } })
  expect(fit()?.getAttribute('y')).toBe('530')
  expect(host.querySelector('.doudou-slot .is-falling')).toBeNull()
  again.destroy()
})
