import { afterEach, beforeEach, expect, test, vi } from 'vitest'

// A fake Web Audio: what sound.ts calls, recorded; jsdom has no AudioContext.
const param = () => ({ value: 1, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn() })
const node = () => ({ connect: vi.fn(), disconnect: vi.fn() })
let contexts: FakeContext[] = []
class FakeContext {
  currentTime = 10
  destination = {}
  sources: { buffer: unknown; loop: boolean; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = []
  resume = vi.fn(() => Promise.resolve())
  suspend = vi.fn(() => Promise.resolve())
  constructor() { contexts.push(this) }
  createGain() { return { ...node(), gain: param() } }
  createBufferSource() {
    const s = { ...node(), buffer: null as unknown, loop: false, onended: null, start: vi.fn(), stop: vi.fn() }
    this.sources.push(s)
    return s
  }
  decodeAudioData(data: ArrayBuffer) { return Promise.resolve({ decoded: data }) }
}

const ok = () => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) })
// a fresh module each test: the context, the place and the choice are module state
async function fresh() {
  vi.resetModules()
  const sound = await import('./sound.ts')
  for (const name of ['outside', 'living', 'attic', 'kitchen', 'right']) sound.soundUrls[name] = `${name}.mp3`
  return sound
}
const settle = () => new Promise(r => setTimeout(r, 0))

beforeEach(() => {
  contexts = []
  vi.stubGlobal('AudioContext', FakeContext)
  vi.stubGlobal('fetch', vi.fn(ok))
})
afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

test('nothing sounds before unlock, which starts the place kept, looped', async () => {
  const sound = await fresh()
  sound.setPlace('kitchen')
  sound.play('right')
  expect(contexts).toHaveLength(0)
  sound.unlock()
  await settle()
  expect(fetch).toHaveBeenCalledWith('kitchen.mp3')
  const loop = contexts[0].sources.find(s => s.loop)!
  expect(loop.start).toHaveBeenCalled()
  expect(contexts[0].resume).toHaveBeenCalled()
})

test('a new place fades in, the old one stops after the fade; leaving outside for the living room takes the entry zoom', async () => {
  const sound = await fresh()
  sound.setPlace('attic')
  sound.unlock()
  await settle()
  const ctx = contexts[0], attic = ctx.sources[ctx.sources.length - 1]
  sound.setPlace('kitchen')
  await settle()
  expect(attic.stop).toHaveBeenCalledWith(10 + 1.5)
  const kitchen = ctx.sources[ctx.sources.length - 1]
  expect(kitchen).not.toBe(attic)
  expect(kitchen.start).toHaveBeenCalled()

  const again = await fresh()
  again.setPlace('outside')
  again.unlock()
  await settle()
  const c2 = contexts[1], outside = c2.sources[c2.sources.length - 1]
  again.setPlace('living')
  expect(outside.stop).toHaveBeenCalledWith(10 + 2.3)
})

test('the same place again changes nothing', async () => {
  const sound = await fresh()
  sound.setPlace('attic')
  sound.unlock()
  await settle()
  const before = contexts[0].sources.length
  sound.setPlace('attic')
  await settle()
  expect(contexts[0].sources).toHaveLength(before)
})

test('the sound off is saved and read again at the next load; on, it starts', async () => {
  const sound = await fresh()
  sound.setMuted(true)
  expect(localStorage.getItem('christmescape.sound')).toBe('off')
  const reloaded = await fresh()
  expect(reloaded.isMuted()).toBe(true)
  reloaded.setPlace('living')
  reloaded.unlock()
  expect(contexts).toHaveLength(0)
  reloaded.setMuted(false)
  expect(localStorage.getItem('christmescape.sound')).toBeNull()
  expect(contexts).toHaveLength(1)
})

test('a file that fails to load stays silent and throws nothing', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
  const sound = await fresh()
  sound.setPlace('living')
  expect(() => sound.unlock()).not.toThrow()
  sound.play('right')
  await settle()
  expect(contexts[0].sources).toHaveLength(0)
})

test('without AudioContext nothing throws', async () => {
  vi.stubGlobal('AudioContext', undefined)
  const sound = await fresh()
  expect(() => {
    sound.setPlace('living')
    sound.unlock()
    sound.play('hint')
    sound.setMuted(true)
    sound.setMuted(false)
  }).not.toThrow()
})

test('the ambience left is freed: back to a place, its file is fetched again; the small sounds stay', async () => {
  const sound = await fresh()
  sound.setPlace('kitchen')
  sound.unlock()
  await settle()
  for (const place of ['living', 'attic', 'kitchen'] as const) sound.setPlace(place)
  sound.play('right')
  sound.play('right')
  await settle()
  const calls = (url: string) => vi.mocked(fetch).mock.calls.filter(([u]) => u === url).length
  expect(calls('kitchen.mp3')).toBe(2)
  expect(calls('right.mp3')).toBe(1)
})

test('a hidden tab pauses the sound, and showing it again resumes it unless the sound is off', async () => {
  const sound = await fresh()
  sound.unlock()
  const ctx = contexts[0]
  const show = (state: 'hidden' | 'visible') => {
    Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }
  ctx.resume.mockClear()
  show('hidden')
  expect(ctx.suspend).toHaveBeenCalledTimes(1)
  show('visible')
  expect(ctx.resume).toHaveBeenCalledTimes(1)
  sound.setMuted(true)
  show('hidden')
  show('visible')
  expect(ctx.resume).toHaveBeenCalledTimes(1)
})
