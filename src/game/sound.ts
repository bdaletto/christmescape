/**
 * The sound of the game (game-engine-12): an ambience per place, looped and crossfaded, and small effects.
 * Web Audio, not <audio>: an iPhone ignores the volume of an <audio>, so no fade nor low volume would be possible.
 * Nothing sounds before the player's first gesture (unlock); any failure (no AudioContext, a file missing or
 * not loading) leaves the game silent, never broken.
 */

export type Place = 'outside' | 'living' | 'attic' | 'kitchen' | 'pantry' | 'cellar' | 'duel' | 'final'
export type Effect = 'right' | 'wrong' | 'hint' | 'note'

const files = import.meta.glob<string>('../../design/sound/*.mp3', { query: '?url', import: 'default', eager: true })
/** The URL of each sound by its name (design/sound/<name>.mp3); a missing file is silent. Tests write their own. */
export const soundUrls: Record<string, string | undefined> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.mp3'.length), url]),
)

const KEY = 'christmescape.sound'
const FADE_S = 1.5
// the entry zoom into the chalet (scene.ts) lasts 2.3 s: the wind outside fades into the fire meanwhile
const ENTRY_FADE_S = 2.3
const EFFECTS: Effect[] = ['right', 'wrong', 'hint', 'note']

interface Ambience { place: Place; gain: GainNode; source?: AudioBufferSourceNode; stopAt?: number }

let ctx: AudioContext | undefined
let master: GainNode
let effects: GainNode
let place: Place | undefined
let current: Ambience | undefined
let muted = readMuted()
const buffers = new Map<string, Promise<AudioBuffer | undefined>>()

function readMuted(): boolean {
  try {
    return localStorage.getItem(KEY) === 'off'
  } catch {
    return false
  }
}

/** A decoded sound, fetched once; undefined when its file is missing or fails. */
function load(name: string): Promise<AudioBuffer | undefined> {
  const url = soundUrls[name], c = ctx
  if (!url || !c) return Promise.resolve(undefined)
  let buffer = buffers.get(name)
  if (!buffer) {
    buffer = fetch(url)
      .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`))))
      .then(data => c.decodeAudioData(data))
      .catch(() => undefined)
    buffers.set(name, buffer)
  }
  return buffer
}

/** The place's loop fades in; its source starts whenever its file is ready, unless it has faded out by then. */
function enter(next: Place, fade: number): void {
  const c = ctx!
  const gain = c.createGain()
  gain.connect(master)
  if (fade > 0) {
    gain.gain.setValueAtTime(0, c.currentTime)
    gain.gain.linearRampToValueAtTime(1, c.currentTime + fade)
  }
  const a: Ambience = { place: next, gain }
  current = a
  void load(next).then(buffer => {
    if (!buffer || !ctx || (a.stopAt !== undefined && ctx.currentTime >= a.stopAt)) return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.connect(gain)
    source.onended = () => gain.disconnect()
    source.start()
    if (a.stopAt !== undefined) source.stop(a.stopAt)
    a.source = source
  })
}

function leave(a: Ambience, fade: number): void {
  const t = ctx!.currentTime, g = a.gain.gain
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value, t)
  g.linearRampToValueAtTime(0, t + fade)
  a.stopAt = t + fade
  a.source?.stop(a.stopAt)
  // the place left frees its decoded loop (several MB each); its source keeps it until the fade ends, and a return
  // fetches it again from the HTTP cache
  buffers.delete(a.place)
}

/** In the player's gesture: the audio starts (or resumes), with the place kept; nothing while the sound is off. */
export function unlock(): void {
  if (muted) return
  if (!ctx) {
    if (typeof AudioContext === 'undefined') return
    try {
      ctx = new AudioContext()
    } catch {
      return
    }
    master = ctx.createGain()
    master.connect(ctx.destination)
    effects = ctx.createGain()
    effects.connect(master)
    // a hidden tab or a locked phone pauses the sound
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void ctx?.suspend().catch(() => {})
      else if (!muted) void ctx?.resume().catch(() => {})
    })
    for (const e of EFFECTS) void load(e)
  }
  void ctx.resume().catch(() => {})
  // at once, without a fade: the first place is heard while the camera leaves it
  if (place && !current) enter(place, 0)
}

/** The place on screen: its ambience fades in while the previous one fades out (kept until unlock). */
export function setPlace(next: Place): void {
  const previous = place
  place = next
  if (!ctx || current?.place === next) return
  const fade = previous === 'outside' && next === 'living' ? ENTRY_FADE_S : FADE_S
  if (current) leave(current, fade)
  enter(next, fade)
}

/** A small effect, on top of the ambience; nothing before unlock or while the sound is off. */
export function play(effect: Effect): void {
  if (!ctx || muted) return
  void load(effect).then(buffer => {
    if (!buffer || !ctx) return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(effects)
    source.start()
  })
}

export const isMuted = (): boolean => muted

/** The sound button: off pauses everything, on is a gesture that starts it; the choice survives a reload. */
export function setMuted(off: boolean): void {
  muted = off
  try {
    if (off) localStorage.setItem(KEY, 'off')
    else localStorage.removeItem(KEY)
  } catch { /* the choice is kept until the page closes */ }
  if (off) void ctx?.suspend().catch(() => {})
  else unlock()
}
