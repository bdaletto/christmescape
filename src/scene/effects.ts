/* ChristmEscape: the scene's moving lights, drawn on a canvas instead of animated in the SVG (game-engine-3).
   Any animated element of a large SVG makes the browser repaint the whole SVG at each frame (story-design-5);
   here the decor stays still and these effects are redrawn on a canvas laid over it.
   Effects are given in world units (the scene's 1600 x 900 frame) and follow the camera's viewBox and the parallax.
   Their timings copy the CSS keyframes they replace (twinkle, bulb, sparkle, flame, puff, shoot). */

export interface Effect {
  kind: 'twinkle' | 'bulb' | 'sparkle' | 'flame' | 'puff' | 'shooting' | 'fall'
  x: number // centre; a rect's corner (w, h); a flame's foot; a shooting star's start; a falling flake's column (fall: drops h)
  y: number
  depth: number // parallax depth of the layer it belongs to
  colour: string // a --decor-* name
  t: number // delay, s (shooting: start time, ms)
  d: number // duration, s
  r?: number
  w?: number
  h?: number
  path?: string // sparkle and flame: an SVG path in world units
  dx?: number // puff: sideways drift
}

/** Where the world lands on a canvas of W x H css px framed by box [x, y, w, h] (preserveAspectRatio slice). */
export const project = (box: number[], W: number, H: number) => {
  const s = Math.max(W / box[2], H / box[3])
  return { s, ox: (W - box[2] * s) / 2 - box[0] * s, oy: (H - box[3] * s) / 2 - box[1] * s }
}

/** The colours of the effects, read once from the --decor-* tokens. */
export const readColours = (el: Element, effects: Effect[], extra: string[] = []) => {
  const style = getComputedStyle(el)
  const colours = new Map<string, string>()
  for (const name of [...effects.map(e => e.colour), ...extra]) {
    if (!colours.has(name)) colours.set(name, style.getPropertyValue(`--decor-${name}`).trim() || 'transparent')
  }
  return colours
}

const smooth = (u: number) => u * u * (3 - 2 * u) // CSS ease-in-out, near enough
const easeOut = (u: number) => 1 - (1 - u) * (1 - u) // CSS ease-out, near enough
const tri = (p: number) => smooth(p < 0.5 ? p * 2 : (1 - p) * 2) // keyframes 0% = 100%, peak at 50%
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const paths = new Map<string, Path2D>()
const pathOf = (d: string) => {
  if (typeof Path2D !== 'function') return undefined // jsdom
  let p = paths.get(d)
  if (!p) { p = new Path2D(d); paths.set(d, p) }
  return p
}
const SHOT = Math.hypot(180, 70) // a shooting star's line, as drawn in the SVG before

/**
 * Draws `effects` at time `now` (ms, performance.now), or still when `now` is undefined (reduced motion:
 * the values the elements had with their animation removed). `offset(depth)` is the parallax shift, world units.
 */
export function drawEffects(ctx: CanvasRenderingContext2D, effects: Effect[], colours: Map<string, string>,
  box: number[], W: number, H: number, dpr: number, offset: (depth: number) => [number, number], now?: number) {
  const { s, ox, oy } = project(box, W, H)
  const sec = (now ?? 0) / 1000
  let depth = NaN
  for (const e of effects) {
    if (e.depth !== depth) {
      depth = e.depth
      const [px, py] = offset(depth)
      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (ox + px * s), dpr * (oy + py * s))
    }
    const colour = colours.get(e.colour) ?? 'transparent'
    const p = (((sec - e.t) / e.d) % 1 + 1) % 1
    ctx.fillStyle = colour
    if (e.kind === 'twinkle' || e.kind === 'bulb') {
      const k = now === undefined ? 0 : tri(p)
      ctx.globalAlpha = e.kind === 'twinkle' ? (now === undefined ? 1 : lerp(0.25, 1, k)) : lerp(1, 0.35, k)
      if (e.w) ctx.fillRect(e.x, e.y, e.w, e.h ?? e.w)
      else { ctx.beginPath(); ctx.arc(e.x, e.y, e.r ?? 1, 0, Math.PI * 2); ctx.fill() }
      continue
    }
    const path = e.path && pathOf(e.path)
    if (e.kind === 'sparkle' && path) {
      const k = now === undefined ? 1 : tri(p), sc = now === undefined ? 1 : lerp(0.7, 1.15, k)
      ctx.globalAlpha = now === undefined ? 1 : lerp(0.4, 1, k)
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate((now === undefined ? 0 : 20 * k) * Math.PI / 180); ctx.scale(sc, sc); ctx.translate(-e.x, -e.y)
      ctx.fill(path); ctx.restore()
    } else if (e.kind === 'flame' && path) {
      // alternate: 0% -> 100% then back; keyframes scaleY / skewX at 0%, 50%, 100%
      let sy = 1, sk = 0
      if (now !== undefined) {
        const i = Math.floor((sec - e.t) / e.d), q = i % 2 ? 1 - p : p
        const [a, b, u] = q < 0.5 ? [[0.88, -4], [1.08, 3], smooth(q * 2)] as const : [[1.08, 3], [0.95, -2], smooth(q * 2 - 1)] as const
        sy = lerp(a[0], b[0], u); sk = lerp(a[1], b[1], u)
      }
      ctx.globalAlpha = 1
      ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1, sy); ctx.transform(1, 0, Math.tan(sk * Math.PI / 180), 1, 0, 0); ctx.translate(-e.x, -e.y)
      ctx.fill(path); ctx.restore()
    } else if (e.kind === 'puff' && now !== undefined) {
      // opacity 0 -> 0.55 at 15% -> 0; translate (dx, -170) and scale 0.4 -> 1.8 over the whole run
      const a = p < 0.15 ? 0.55 * easeOut(p / 0.15) : 0.55 * (1 - easeOut((p - 0.15) / 0.85)), u = easeOut(p)
      ctx.globalAlpha = a
      ctx.beginPath(); ctx.arc(e.x + (e.dx ?? 30) * u, e.y - 170 * u, (e.r ?? 1) * lerp(0.4, 1.8, u), 0, Math.PI * 2); ctx.fill()
    } else if (e.kind === 'fall') {
      // a flake falling h units down its column, swaying dx, fading in and out at both ends (still: where its delay puts it)
      ctx.globalAlpha = Math.min(1, p * 6, (1 - p) * 6)
      ctx.beginPath(); ctx.arc(e.x + Math.sin(p * Math.PI * 2 + e.t) * (e.dx ?? 3), e.y + (e.h ?? 0) * p, e.r ?? 1.5, 0, Math.PI * 2); ctx.fill()
    } else if (e.kind === 'shooting' && now !== undefined) {
      // stroke-dasharray 220 run from offset 220 to -220: the visible part of the line slides along it
      const u = Math.min((now - e.t) / (e.d * 1000), 1), o = 220 - 440 * easeOut(u)
      const from = Math.max(0, -o) / SHOT, to = Math.min(SHOT, 220 - o) / SHOT
      if (to <= from) continue
      ctx.globalAlpha = u < 0.2 ? easeOut(u / 0.2) : 1 - easeOut((u - 0.2) / 0.8)
      ctx.strokeStyle = colour
      ctx.lineWidth = 2.5
      ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(e.x + 180 * from, e.y + 70 * from); ctx.lineTo(e.x + 180 * to, e.y + 70 * to); ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
}
