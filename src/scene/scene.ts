/* ChristmEscape: the immersive scene, ported from design/mockups/scene.js (decision-log 2026-12-14 18:11).
   A cutaway house on a snowy night, drawn in SVG, with stars, snow, fire and parallax.
   The world is drawn in a 1600 x 900 frame; the camera picks the part that fits the screen.
   The SVG is fixed markup built from numbers only; the one variable text (Doudou's label) goes through textContent.
   The SVG does not move: what twinkles, flickers or smokes is listed as effects and drawn on canvases (effects.ts). */
import { drawEffects, project, readColours, type Effect } from './effects.ts'
import { assetUrl } from '../game/assets.ts'
import { attic } from './rooms/attic.ts'
import { kitchen } from './rooms/kitchen.ts'
import { pantry } from './rooms/pantry.ts'
import { cellar } from './rooms/cellar.ts'
import { DUEL_HEARTH, duel } from './rooms/duel.ts'

// the rooms of the chalet (game-engine-8), one per puzzle; `duel` is the living room with the lights out (game-engine-13);
// `table` is the living room framed on the coffee table, where Doudou speaks once The Devil has run away
export type CameraName = 'outside' | 'home' | 'puzzle' | 'attic' | 'kitchen' | 'pantry' | 'cellar' | 'duel' | 'table' | 'final'
// Doudou slides down the flue from room to room (game-engine-18): out by the bottom of the screen, then in by the top of
// the next room; the times of .is-sliding, .is-leaving and .is-arriving in scene.css
export const SLIDE_OUT_MS = 600
export const SLIDE_MS = 1500
const FLUE_ROOMS: CameraName[] = ['attic', 'kitchen', 'pantry', 'cellar'] // the duel's room has no flue
// image: URL of an image already imported by Vite; box: the opaque part of it, x y w h in its 1024 px; hearth: sitting in the hearth, not stuck in the flue
export interface DoudouSlot { label: string; image?: string; box?: readonly [number, number, number, number]; hearth?: boolean }
export interface SceneOptions { camera: CameraName; boots?: boolean; doudou?: DoudouSlot; fire?: boolean }
export interface SceneHandle {
  setCamera(camera: CameraName): void
  setBoots(show: boolean): void
  setDoudou(slot?: DoudouSlot): void // undefined: no slot
  setFire(lit: boolean): void // out: no flames, no halo, embers; on screen, a puff of soot
  destroy(): void // removes listeners, loops and the DOM
}

const SVG_NS = 'http://www.w3.org/2000/svg'
const f = (name: string, extra = '') => `style="fill:var(--decor-${name});${extra}"`
const st = (name: string, w = 3) => `style="fill:none;stroke:var(--decor-${name});stroke-width:${w}"`
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]

// A seeded random, so the stars and lights stay put from one load to the next; reset to 7 by each mountScene.
let seed = 7
const srnd = (a: number, b: number) => { seed = (seed * 16807) % 2147483647; return a + ((seed - 1) / 2147483646) * (b - a) }

// The effects met while building the world, in drawing order, with the depth of the layer being built; reset by each mountScene.
let fx: Effect[] = []
let depth = 0
const effect = (e: Omit<Effect, 'depth'>) => { fx.push({ ...e, depth }) }

/* ---------- pieces ---------- */

// The halos (fire, lamps) stay still at the middle of their old pulse (decision-log 2026-12-16 18:16):
// on the canvas they would tint what stands in front of them.
const HALO = 'opacity="0.87"'

const pine = (x: number, y: number, h: number, shade = 'pine', lights = false) => {
  const w = h * 0.62
  let s = `<g><rect x="${x - h * 0.05}" y="${y - h * 0.12}" width="${h * 0.1}" height="${h * 0.14}" ${f('wood-dark')}/>`
  for (let i = 0; i < 3; i++) {
    const top = y - h + i * h * 0.26, bot = y - h * 0.1 - (2 - i) * h * 0.08, half = w * (0.32 + i * 0.18)
    s += `<path d="M${x} ${top} L${x + half} ${bot} Q${x} ${bot + h * 0.06} ${x - half} ${bot} Z" ${f(shade)}/>`
    s += `<path d="M${x} ${top} L${x + half * 0.45} ${top + (bot - top) * 0.45} Q${x} ${top + (bot - top) * 0.5} ${x - half * 0.45} ${top + (bot - top) * 0.45} Z" ${f('snow')} opacity="0.9"/>`
  }
  if (lights) {
    for (let i = 0; i < 9; i++) {
      const t = srnd(0.2, 0.9), yy = y - h + t * h * 0.85, xx = x + srnd(-1, 1) * w * 0.42 * t
      const colour = pick(['gold-light', 'red-light', 'green-light'])
      effect({ kind: 'bulb', x: xx, y: yy, r: h / 70, colour, t: srnd(0, 2), d: srnd(1.6, 3) })
    }
  }
  return s + '</g>'
}

const farHouse = (x: number, y: number, s: number) => {
  // the left window blinks slowly (an effect), the right one stays lit
  effect({ kind: 'bulb', x: x + 8 * s, y: y - 18 * s, w: 8 * s, h: 8 * s, colour: 'window', t: 0, d: +srnd(3, 6).toFixed(1) })
  return `<g>
    <rect x="${x}" y="${y - 26 * s}" width="${40 * s}" height="${26 * s}" ${f('hill-mid')}/>
    <path d="M${x - 5 * s} ${y - 26 * s} L${x + 20 * s} ${y - 44 * s} L${x + 45 * s} ${y - 26 * s} Z" ${f('snow-shade')}/>
    <rect x="${x + 24 * s}" y="${y - 18 * s}" width="${8 * s}" height="${8 * s}" ${f('window')}/>
  </g>`
}

const bricks = (x: number, y: number, w: number, h: number, size = 22) => {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${f('brick')}/>`
  for (let row = 0, yy = y; yy < y + h; row++, yy += size / 2) {
    s += `<line x1="${x}" y1="${yy}" x2="${x + w}" y2="${yy}" ${st('brick-dark', 1.5)}/>`
    for (let xx = x + (row % 2 ? size / 2 : 0); xx < x + w; xx += size) {
      s += `<line x1="${xx}" y1="${yy}" x2="${xx}" y2="${Math.min(yy + size / 2, y + h)}" ${st('brick-dark', 1.5)}/>`
    }
  }
  return s
}

const gift = (x: number, y: number, w: number, h: number, box: string, ribbon: string) => `<g>
    <rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" ${f(box)}/>
    <rect x="${x + w / 2 - 3}" y="${y - h}" width="6" height="${h}" ${f(ribbon)}/>
    <rect x="${x}" y="${y - h * 0.62}" width="${w}" height="5" ${f(ribbon)}/>
    <path d="M${x + w / 2} ${y - h} q-12 -12 -14 -2 q4 6 14 2 q10 4 14 -2 q-2 -10 -14 2Z" ${f(ribbon)}/>
  </g>`

const garlandLine = (x1: number, x2: number, y: number, sag: number, n: number) => {
  let s = `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}" ${st('pine-light', 3)}/>`
  for (let i = 1; i < n; i++) {
    const t = i / n, xx = x1 + (x2 - x1) * t, yy = y + 4 * sag * t * (1 - t)
    effect({ kind: 'bulb', x: xx, y: yy + 5, r: 4.5, colour: ['red-light', 'gold-light', 'green-light'][i % 3], t: i * 0.37 % 2, d: 2.4 })
  }
  return s
}

/* ---------- the world ---------- */

const sky = () => {
  let s = `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--decor-sky-top)"/>
        <stop offset="0.55" style="stop-color:var(--decor-sky-mid)"/>
        <stop offset="1" style="stop-color:var(--decor-sky-low)"/>
      </linearGradient>
      <radialGradient id="moonGlow"><stop offset="0" style="stop-color:var(--decor-moon);stop-opacity:0.55"/><stop offset="1" style="stop-color:var(--decor-moon);stop-opacity:0"/></radialGradient>
    </defs>
    <rect x="-1400" y="-900" width="4400" height="1700" fill="url(#sky)"/>
    <g class="layer" data-depth="0.08">`
  depth = 0.08
  for (let i = 0; i < 170; i++) {
    const x = srnd(-1300, 2900), y = srnd(-850, 470), r = srnd(0.6, 2.2)
    const t = srnd(0, 4), d = srnd(2, 5)
    // only one star in six twinkles (on the sky canvas); the others stay in the SVG
    if (i % 6) s += `<circle class="star still" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}"/>`
    else effect({ kind: 'twinkle', x: +x.toFixed(0), y: +y.toFixed(0), r: +r.toFixed(1), colour: 'star', t, d })
  }
  for (const [x, y, r] of [[1180, 70, 16], [380, 250, 11], [1450, 300, 12], [-120, 120, 14], [1880, 60, 13], [640, -120, 10]]) {
    const path = `M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`
    effect({ kind: 'sparkle', x, y, path, colour: 'gold-light', t: srnd(0, 3), d: srnd(3, 5) })
  }
  s += `<circle cx="1250" cy="70" r="150" fill="url(#moonGlow)"/>
      <circle cx="1250" cy="70" r="52" ${f('moon')}/>
      <circle cx="1232" cy="56" r="9" ${f('snow-shade')} opacity="0.5"/>
      <circle cx="1268" cy="88" r="6" ${f('snow-shade')} opacity="0.45"/>
      <circle cx="1262" cy="48" r="4" ${f('snow-shade')} opacity="0.4"/>
    </g>`
  return s
}

/** The defs of the world's SVG (everything but the sky). */
const worldDefs = () => `<defs>
      <radialGradient id="fireGlow"><stop offset="0" style="stop-color:var(--decor-glow);stop-opacity:0.75"/><stop offset="0.6" style="stop-color:var(--decor-fire);stop-opacity:0.18"/><stop offset="1" style="stop-color:var(--decor-fire);stop-opacity:0"/></radialGradient>
      <radialGradient id="lampGlow"><stop offset="0" style="stop-color:var(--decor-gold-light);stop-opacity:0.6"/><stop offset="1" style="stop-color:var(--decor-gold-light);stop-opacity:0"/></radialGradient>
      <linearGradient id="flue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--decor-black)"/><stop offset="1" style="stop-color:var(--decor-flue)"/></linearGradient>
      <clipPath id="windowClip"><rect x="934" y="392" width="56" height="96" rx="28"/></clipPath>
    </defs>`

const hills = () => {
  depth = 0.18
  let s = `<g class="layer" data-depth="0.18">
      <path d="M-1400 560 C-900 470 -500 540 -100 500 C300 460 520 545 820 520 C1120 495 1320 455 1650 505 C1950 545 2300 470 3000 520 L3000 1700 L-1400 1700Z" ${f('hill-far')}/>`
  for (const [x, s2] of [[60, 1], [150, 0.8], [1330, 1], [1420, 0.9], [1520, 0.7], [-260, 0.9], [1800, 1]]) s += farHouse(x, 520, s2)
  for (let i = 0; i < 26; i++) { const x = srnd(-1300, 2900); s += pine(x, srnd(520, 560), srnd(30, 55), 'pine-dark') }
  s += `</g><g class="layer" data-depth="0.32">
      <path d="M-1400 650 C-800 590 -300 660 200 625 C520 600 700 655 1000 642 C1300 630 1520 600 1900 632 C2300 660 2600 620 3000 640 L3000 1700 L-1400 1700Z" ${f('snow-deep')}/>`
  for (let i = 0; i < 14; i++) { const x = pick([srnd(-1300, 420), srnd(1180, 2900)]); s += pine(x, srnd(640, 660), srnd(70, 110), 'pine') }
  s += `</g>`
  return s
}

// the snow on the roof, drawn again by the facade so that its eaves hang over the logs
const ROOF_SNOW = `<path d="M512 306 L800 100 L1088 306 L1076 312 Q1060 326 1050 312 Q1030 300 1018 314 Q1004 324 996 308 L800 128 L604 308 Q596 324 582 314 Q570 300 550 312 Q540 326 524 312 Z" ${f('snow')}/>`

const house = () => {
  depth = 0.5
  let s = `<g class="layer" data-depth="0.5">
      <path d="M-1400 700 C-400 680 300 712 800 700 C1300 690 1900 716 3000 700 L3000 1700 L-1400 1700Z" ${f('snow-shade')}/>
      <ellipse cx="800" cy="712" rx="330" ry="22" ${f('snow-deep')}/>
      <!-- walls in section, the room, the attic -->
      <rect x="556" y="298" width="488" height="406" ${f('house')}/>
      <rect x="556" y="298" width="488" height="406" ${f('house-shade')} opacity="0.35"/>
      <rect x="586" y="330" width="428" height="344" ${f('wall')}/>`
  for (let x = 600; x < 1014; x += 28) s += `<rect x="${x}" y="330" width="9" height="344" ${f('wall-stripe')}/>`
  s += `<rect x="586" y="330" width="428" height="10" ${f('wood-dark')}/>
      <rect x="586" y="640" width="428" height="34" ${f('floor')}/>`
  for (let x = 600; x < 1014; x += 46) s += `<line x1="${x}" y1="640" x2="${x - 8}" y2="674" ${st('floor-line', 2)}/>`
  s += `<rect x="586" y="636" width="428" height="6" ${f('wood-dark')}/>
      <ellipse cx="800" cy="664" rx="150" ry="11" ${f('red')}/>
      <ellipse cx="800" cy="664" rx="132" ry="7" ${st('gold', 2)}/>
      <!-- roof, its snow, the attic under it -->
      <path d="M556 298 L800 134 L1044 298 Z" ${f('attic')}/>
      <path d="M520 312 L800 112 L1080 312 L1060 318 L800 140 L540 318 Z" ${f('roof')}/>
      <path d="M520 312 L800 112 L1080 312" ${st('roof-dark', 8)}/>
      ${ROOF_SNOW}
      <rect x="556" y="292" width="488" height="10" ${f('wood')}/>
      <!-- attic window -->
      <circle cx="800" cy="236" r="26" ${f('window')} opacity="0.85"/>
      <path d="M774 236 H826 M800 210 V262" ${st('wood-dark', 4)}/>
      <circle cx="800" cy="236" r="26" ${st('wood-dark', 5)}/>`

  // The chimney stack, through the roof
  s += bricks(752, 40, 96, 140) + `<rect x="740" y="28" width="120" height="18" rx="3" ${f('brick-dark')}/>
      <path d="M736 30 Q760 12 790 24 Q815 10 840 22 Q860 16 866 32 Z" ${f('snow')}/>`
  for (let i = 0; i < 5; i++) {
    effect({ kind: 'puff', x: 800 + srnd(-14, 14), y: 22, r: +srnd(13, 20).toFixed(0), colour: 'soot', t: i * 1.25, d: 6.2, dx: +srnd(10, 60).toFixed(0) })
  }

  // The flue inside the room, cut open, with Doudou's boots dangling
  s += bricks(740, 330, 120, 190) + `<rect x="760" y="330" width="80" height="190" fill="url(#flue)"/>
      <g class="boots">
        <rect x="770" y="330" width="60" height="60" rx="10" ${f('red')}/>
        <rect x="770" y="378" width="60" height="12" ${f('white')}/>
        <rect x="776" y="388" width="20" height="40" ${f('red')}/>
        <rect x="804" y="388" width="20" height="40" ${f('red')}/>
        <rect x="772" y="420" width="28" height="12" ${f('white')}/>
        <rect x="800" y="420" width="28" height="12" ${f('white')}/>
        <path d="M772 432 h26 v26 q0 6 -6 6 h-26 q-8 0 -6 -8 q2 -6 12 -6 Z" ${f('black')}/>
        <path d="M802 432 h26 v24 q8 2 10 8 q1 2 -4 2 h-32 Z" ${f('black')}/>
      </g>`
  for (let i = 0; i < 4; i++) effect({ kind: 'puff', x: 800 + srnd(-24, 24), y: 470 + srnd(-6, 20), r: +srnd(8, 14).toFixed(0), colour: 'soot', t: i * 1.1, d: 4.5, dx: +srnd(-40, 40).toFixed(0) })

  // The fireplace: chimney breast, mantel, firebox, fire
  s += bricks(690, 520, 220, 120) + `
      <rect x="676" y="512" width="248" height="16" rx="3" ${f('wood')}/>
      <rect x="676" y="524" width="248" height="5" ${f('wood-dark')}/>
      <path d="M728 640 V578 Q800 532 872 578 V640 Z" ${f('black')}/>
      <ellipse class="fire-glow" cx="800" cy="610" rx="150" ry="95" fill="url(#fireGlow)" ${HALO}/>
      <ellipse cx="800" cy="632" rx="52" ry="8" ${f('wood-dark')}/>
      <rect x="760" y="622" width="80" height="12" rx="6" ${f('wood')} transform="rotate(-8 800 628)"/>
      <rect x="760" y="622" width="80" height="12" rx="6" ${f('wood-dark')} transform="rotate(9 800 628)"/>
      <rect x="706" y="638" width="188" height="10" rx="2" ${f('stone')}/>`
  for (const [colour, d, t, path] of [
    ['fire-deep', 0.8, 0, 'M800 628 C770 620 772 588 790 572 C788 590 800 592 802 578 C812 594 832 606 824 622 C820 630 808 632 800 628Z'],
    ['fire', 0.7, 0.2, 'M800 628 C782 622 784 598 796 586 C796 600 806 602 806 590 C816 604 822 616 814 624 C810 630 804 630 800 628Z'],
    ['fire-hot', 0.6, 0.1, 'M800 628 C790 624 792 610 798 602 C800 610 806 610 806 604 C812 612 812 622 806 626Z'],
  ] as const) effect({ kind: 'flame', x: 800, y: 630, colour, d, t, path })
  // The fire out (game-engine-17): embers on the logs, and the puff of soot played when it goes out and when Doudou lands
  s += `<g class="hearth-out">
      <ellipse cx="800" cy="614" rx="46" ry="9" ${f('fire-deep')} opacity="0.35"/>
      <circle cx="782" cy="614" r="2.6" ${f('fire-deep')}/><circle cx="796" cy="617" r="2" ${f('fire')}/>
      <circle cx="812" cy="613" r="2.4" ${f('fire-deep')}/><circle cx="824" cy="616" r="1.8" ${f('fire')}/>
      <circle cx="770" cy="617" r="1.6" ${f('fire')}/>
      <g class="hearth-smoke">
        <circle cx="792" cy="600" r="16" ${f('soot')} opacity="0.8"/><circle cx="812" cy="590" r="20" ${f('soot')} opacity="0.7"/>
        <circle cx="800" cy="566" r="24" ${f('soot')} opacity="0.55"/><circle cx="784" cy="578" r="14" ${f('soot')} opacity="0.6"/>
      </g>
    </g>`
  // Stockings on the mantel
  for (const [x, c] of [[716, 'red'], [866, 'green']] as const) {
    s += `<path d="M${x} 528 h22 v34 q0 14 -14 14 h-20 q-10 0 -8 -9 q2 -7 12 -7 h8 Z" ${f(c)}/><rect x="${x - 2}" y="526" width="26" height="10" rx="3" ${f('white')}/>`
  }
  s += garlandLine(684, 916, 514, 10, 9)

  // The tree, its lights, its star, the gifts
  s += `<g>
      <rect x="638" y="606" width="16" height="30" ${f('wood-dark')}/>
      <path d="M646 404 L700 500 Q646 510 592 500 Z" ${f('pine-light')}/>
      <path d="M646 456 L710 566 Q646 578 582 566 Z" ${f('pine')}/>
      <path d="M646 510 L718 616 Q646 630 574 616 Z" ${f('pine-light')}/>
      <path d="M606 488 Q646 500 690 484 M596 552 Q646 566 700 548 M588 604 Q646 618 708 600" ${st('gold', 3)}/>`
  for (let i = 0; i < 16; i++) {
    const t = srnd(0.12, 0.95), y = 410 + t * 200, half = 18 + t * 52
    const x = 646 + srnd(-1, 1) * half * 0.85, r = srnd(4, 6.5)
    effect({ kind: 'bulb', x, y, r, colour: pick(['red-light', 'gold-light', 'white', 'red']), t: srnd(0, 2.5), d: srnd(1.5, 3.2) })
  }
  effect({ kind: 'sparkle', x: 646, y: 402, colour: 'gold-light', t: 0, d: 3, path: 'M646 380 L652 396 L668 398 L655 408 L660 424 L646 414 L632 424 L637 408 L624 398 L640 396 Z' })
  s += `</g>` + gift(594, 640, 34, 26, 'red', 'gold') + gift(632, 640, 26, 20, 'green', 'red') + gift(664, 640, 30, 32, 'gold', 'red-light')

  // The window, the night and the snow outside
  s += `<rect x="928" y="386" width="68" height="108" rx="34" ${f('wood')}/>
      <g clip-path="url(#windowClip)">
        <rect x="934" y="392" width="56" height="96" ${f('sky-mid')}/>
        <path d="M934 470 Q962 458 990 468 V488 H934 Z" ${f('snow-shade')}/>
        <circle cx="948" cy="410" r="2" ${f('star')}/><circle cx="972" cy="426" r="1.6" ${f('star')}/><circle cx="958" cy="444" r="1.8" ${f('star')}/>
      </g>
      <path d="M962 392 V488 M934 440 H990" ${st('wood', 4)}/>
      <rect x="922" y="490" width="80" height="10" rx="3" ${f('wood-dark')}/>
      <path d="M922 490 q10 -8 20 -2 q12 -8 22 0 q12 -8 20 0 q10 -6 18 2 Z" ${f('snow')}/>`

  // The coffee table before the hearth (it hides the hearth's foot, not the flames; puzzles-6 puts the duel on it):
  // its top seen a little from above, a plaid over its right end, a mug, and The Devil's black envelope with its red seal
  s += `<g class="coffee-table">
      <rect x="726" y="638" width="8" height="16" ${f('wood-dark')}/><rect x="866" y="638" width="8" height="16" ${f('wood-dark')}/>
      <path d="M700 650 h12 v22 q0 3 -3 3 h-6 q-3 0 -3 -3 Z M888 650 h12 v22 q0 3 -3 3 h-6 q-3 0 -3 -3 Z" ${f('wood-dark')}/>
      <path d="M688 643 L712 627 H888 L912 643 Z" ${f('wood')}/>
      <path d="M716 632 H884 M706 637 H894" ${st('floor-line', 1.5)} opacity="0.6"/>
      <rect x="686" y="642" width="228" height="10" rx="2" ${f('wood-dark')}/>
      <path d="M686 643 H914" ${st('floor', 1.5)}/>
      <path d="M860 627 H890 L914 643 V666 q-6 5 -12 0 q-6 5 -12 0 V652 H858 L868 643 Z" ${f('red')}/>
      <path d="M876 627 L892 643 V662 M902 637 V662" ${st('green', 3)}/>
      <path d="M864 634 H896 M862 647 H912" ${st('gold', 1.5)}/>
      <path d="M831 612 h18 v16 q0 5 -5 5 h-8 q-5 0 -5 -5 Z" ${f('white')}/>
      <path d="M849 616 q8 0 8 6 q0 6 -8 6" ${st('white', 3)}/>
      <ellipse cx="840" cy="612.5" rx="9" ry="2.5" ${f('wood-dark')}/>
      <path d="M833 619 h14" ${st('red', 2.5)}/>
      <g class="envelope">
        <path d="M742 640 L756 628 H808 L796 640 Z" ${f('black')}/>
        <path d="M756 628 L780 636 L808 628" ${st('soot', 1.5)}/>
        <circle cx="780" cy="636" r="5" ${f('red')}/>
        <path d="M776 634.5 q4 -2 8 0 l-1 2.5 q-3 1.5 -6 0 Z" ${f('roof-dark')}/>
      </g>
    </g>`

  // Mimoune, the black cat, by the hearth: her painted image, its opaque part on the floor; while it is missing, drawn (a sprite: it blinks and swings its tail)
  const mimoune = assetUrl('mimoune.webp')
  s += mimoune ? `<g class="cat">
      <svg x="918" y="520" width="84" height="122" viewBox="238 98 505 855" preserveAspectRatio="xMidYMax meet"><image href="${mimoune}" width="1024" height="1024"/></svg>
    </g>` : `<g class="cat">
      <path class="tail" d="M968 632 q40 -4 34 -40 q-2 -10 -8 -6 q4 30 -28 34 Z" ${f('black')}/>
      <ellipse cx="958" cy="612" rx="26" ry="30" ${f('black')}/>
      <circle cx="950" cy="574" r="20" ${f('black')}/>
      <path d="M934 566 L936 544 L950 558 Z M952 556 L966 544 L968 566 Z" ${f('black')}/>
      <ellipse class="eye" cx="943" cy="574" rx="4.5" ry="5" ${f('cat-eye')}/>
      <ellipse class="eye" cx="958" cy="574" rx="4.5" ry="5" ${f('cat-eye')}/>
      <path d="M944 588 q6 4 12 0" ${st('red', 3)}/>
      <circle cx="950" cy="594" r="3.5" ${f('gold')}/>
    </g>`

  // A lamp on the wall, a frame, the ceiling garland
  s += `<circle cx="900" cy="372" r="46" fill="url(#lampGlow)" ${HALO}/>
      <rect x="892" y="360" width="16" height="22" rx="4" ${f('gold')}/>
      <rect x="600" y="360" width="56" height="40" rx="3" ${f('gold')}/>
      <rect x="606" y="366" width="44" height="28" ${f('sky-mid')}/>
      <path d="M606 394 L620 378 L630 388 L638 380 L650 394 Z" ${f('snow-shade')}/>
      ${garlandLine(588, 1012, 346, 14, 15)}`

  // The sleigh on the roof
  s += `<g transform="rotate(-34 640 224)">
      <path d="M600 230 h80 q14 0 14 -16 v-14 h10 v18 q0 24 -26 24 h-78 q-10 0 -10 -12 Z" ${f('red')}/>
      <path d="M592 246 h110 q14 0 18 -10" ${st('gold', 4)}/>
      <ellipse cx="640" cy="206" rx="26" ry="16" ${f('wood')}/>
      <rect x="628" y="186" width="14" height="14" ${f('green-light')}/><rect x="644" y="190" width="12" height="12" ${f('gold-light')}/>
    </g>`
  return s + '</g>'
}

/** A lit window of the facade, centred on x: shutters, curtains, bars, a snowy sill and its light on the snow. */
const facadeWindow = (c: number, tree: boolean) => {
  let s = `<circle cx="${c}" cy="472" r="96" fill="url(#lampGlow)" opacity="0.55"/>
      <ellipse cx="${c}" cy="722" rx="66" ry="9" ${f('window')} opacity="0.28"/>`
  for (const side of [-1, 1]) {
    const x = side < 0 ? c - 82 : c + 52
    s += `<rect x="${x}" y="414" width="30" height="118" rx="3" ${f('green')}/>
      <path d="M${x + 15} 426 V520" ${st('pine-dark', 2)}/>
      <path d="M${x + 15} 452 q-6 -8 -10 -2 q-2 6 10 14 q12 -8 10 -14 q-4 -6 -10 2 Z" ${f('pine-dark')}/>`
  }
  s += `<rect x="${c - 52}" y="414" width="104" height="118" rx="4" ${f('wood-dark')}/>
      <rect x="${c - 44}" y="422" width="88" height="102" ${f('window')}/>`
  if (tree) {
    s += `<path d="M${c + 8} 438 L${c + 30} 474 Q${c + 8} 478 ${c - 14} 474 Z M${c + 8} 460 L${c + 36} 512 Q${c + 8} 518 ${c - 20} 512 Z" ${f('pine')} opacity="0.85"/>
      <rect x="${c + 4}" y="512" width="8" height="12" ${f('wood-dark')}/>`
  } else {
    s += `<rect x="${c - 10}" y="498" width="20" height="26" rx="2" ${f('stone')}/><path d="M${c} 498 q-6 -10 0 -18 q6 8 0 18 Z" ${f('fire')}/>`
  }
  s += `<path d="M${c - 44} 422 h28 q-14 40 -2 102 h-26 Z M${c + 44} 422 h-28 q14 40 2 102 h26 Z" ${f('red')}/>
      <path d="M${c - 44} 422 h88" ${st('red-light', 4)}/>
      <path d="M${c} 422 V524 M${c - 44} 470 H${c + 44}" ${st('wood-dark', 5)}/>
      <rect x="${c - 58}" y="524" width="116" height="12" rx="3" ${f('wood')}/>
      <path d="M${c - 60} 526 q12 -10 26 -3 q14 -9 28 -1 q16 -9 30 0 q14 -8 32 4 Z" ${f('snow')}/>`
  return s
}

/** The chalet's front, over the cut-away house: seen only from the `outside` camera. */
const facade = () => {
  depth = 0.51
  let s = `<g class="layer" data-depth="0.51">
      <rect x="548" y="302" width="504" height="364" ${f('wood-dark')}/>`
  // logs with their round ends at both corners
  for (let y = 304; y < 664; y += 24) {
    s += `<rect x="544" y="${y}" width="512" height="22" rx="11" ${f('wood')}/>
      <path d="M556 ${y + 6} H1044" ${st('house-shade', 2)} opacity="0.25"/>`
    for (const x of [548, 1052]) {
      s += `<circle cx="${x}" cy="${y + 11}" r="12" ${f('house-shade')}/><circle cx="${x}" cy="${y + 11}" r="7" ${st('wood', 1.5)}/><circle cx="${x}" cy="${y + 11}" r="2" ${f('wood')}/>`
    }
  }
  // the gable in planks, its round window, the beam
  s += `<path d="M604 308 L800 128 L996 308 Z" ${f('wood-dark')}/>`
  for (let x = 606; x < 994; x += 22) {
    const top = (xx: number) => 128 + Math.abs(xx - 800) * (180 / 196) + 2
    s += `<path d="M${x} ${top(x).toFixed(0)} L${x + 19} ${top(x + 19).toFixed(0)} V306 H${x} Z" ${f('wood')}/>`
  }
  s += `<circle cx="800" cy="236" r="30" fill="url(#lampGlow)" opacity="0.7"/>
      <circle cx="800" cy="236" r="24" ${f('window')}/>
      <path d="M776 236 H824 M800 212 V260" ${st('wood-dark', 4)}/>
      <circle cx="800" cy="236" r="24" ${st('wood-dark', 6)}/>
      <rect x="544" y="298" width="512" height="14" ${f('wood-dark')}/>
      ${ROOF_SNOW}`
  for (let x = 560, i = 0; x < 1044; x += 15, i++) {
    const len = [10, 18, 7, 14, 22, 9][i % 6]
    s += `<path d="M${x} 310 h7 l-3.5 ${len} Z" ${f('snow-shade')}/>`
  }
  s += garlandLine(562, 800, 344, 9, 9) + garlandLine(800, 1038, 344, 9, 9)
  // stone base and its drifts
  s += `<rect x="544" y="664" width="512" height="44" ${f('house-shade')}/>`
  for (let row = 0; row < 2; row++) {
    for (let x = 556 + row * 18; x < 1050; x += 36) s += `<ellipse cx="${x}" cy="${676 + row * 20}" rx="16" ry="8.5" ${f('stone')}/>`
  }
  s += `<path d="M528 712 Q552 688 586 698 Q624 684 660 700 Q692 692 716 712 Z M884 712 Q914 692 948 702 Q990 686 1024 700 Q1056 690 1072 712 Z" ${f('snow')}/>`
  s += facadeWindow(655, true) + facadeWindow(945, false)
  // the door: frame, planks, hinges, knob, wreath; a lantern on each side; two steps
  s += `<path d="M750 666 V566 Q800 520 850 566 V666 Z" ${f('wood')}/>
      <path d="M762 666 V570 Q800 534 838 570 V666 Z" ${f('wood-dark')}/>
      <path d="M781 548 V666 M800 542 V666 M819 548 V666" ${st('floor-line', 2)}/>
      <rect x="764" y="584" width="26" height="4" ${f('black')}/><rect x="764" y="640" width="26" height="4" ${f('black')}/>
      <circle cx="828" cy="618" r="4" ${f('gold')}/>
      <circle cx="800" cy="584" r="16" ${st('pine-light', 9)}/>
      <circle cx="800" cy="584" r="16" ${st('pine', 3)} stroke-dasharray="4 5"/>`
  for (const [x, y] of [[790, 570], [812, 574], [786, 594], [814, 594], [800, 567]]) s += `<circle cx="${x}" cy="${y}" r="3" ${f('red-light')}/>`
  s += `<path d="M800 598 l-12 -6 v12 Z M800 598 l12 -6 v12 Z" ${f('red')}/><path d="M798 598 l-5 16 M802 598 l5 16" ${st('red', 3)}/>`
  for (const x of [726, 874]) {
    s += `<circle cx="${x}" cy="574" r="40" fill="url(#lampGlow)" ${HALO}/>
      <path d="M${x} 552 V546 H${x < 800 ? x + 18 : x - 18}" ${st('black', 3)}/>
      <path d="M${x - 9} 558 h18 l-3 26 h-12 Z" ${f('black')}/><rect x="${x - 6}" y="562" width="12" height="18" ${f('window')}/>
      <path d="M${x - 11} 558 q11 -10 22 0 Z" ${f('snow')}/>`
  }
  s += `<rect x="740" y="666" width="120" height="14" rx="2" ${f('stone')}/>
      <rect x="728" y="680" width="144" height="18" rx="2" ${f('stone')}/>
      <path d="M740 668 q30 -6 60 0 q30 -6 60 0 v-4 h-120 Z M728 682 q36 -6 72 0 q36 -6 72 0 v-4 h-144 Z" ${f('snow')}/>`
  // a sled against the left wall, a woodpile against the right one, a letter box, footprints to the door
  s += `<g transform="rotate(14 520 700) translate(-560 0)">
      <path d="M1062 612 h34 v78 h-34 Z" ${f('red')}/>
      <path d="M1066 620 h26 M1066 640 h26 M1066 660 h26 M1066 680 h26" ${st('roof-dark', 3)}/>
      <path d="M1058 600 q-6 0 -4 10 v96 q0 8 8 8 M1100 600 q6 0 4 10 v96 q0 8 -8 8" ${st('gold', 4)}/>
    </g>`
  for (const [row, n] of [[0, 4], [1, 3], [2, 2]]) {
    for (let i = 0; i < n; i++) {
      const cx = 1068 + row * 9 + i * 18, cy = 698 - row * 16
      s += `<circle cx="${cx}" cy="${cy}" r="9" ${f('house-shade')}/><circle cx="${cx}" cy="${cy}" r="9" ${st('wood-dark', 3)}/><circle cx="${cx}" cy="${cy}" r="3" ${st('wood', 1.5)}/>`
    }
  }
  s += `<path d="M1056 664 q10 -18 30 -14 q16 -8 32 8 q-30 -6 -62 6 Z" ${f('snow')}/>
      <rect x="698" y="650" width="6" height="70" ${f('wood-dark')}/>
      <rect x="682" y="630" width="38" height="24" rx="10" ${f('red')}/>
      <rect x="716" y="622" width="3" height="16" ${f('gold')}/><rect x="716" y="622" width="10" height="6" ${f('gold')}/>
      <path d="M680 632 q20 -12 42 0 Z" ${f('snow')}/>`
  for (let i = 0; i < 9; i++) {
    s += `<ellipse cx="${792 - i * 15 + (i % 2 ? 7 : -7)}" cy="${716 + i * 9}" rx="${5 + i * 0.4}" ry="${2.4 + i * 0.2}" ${f('snow-deep')}/>`
  }
  return s + '</g>'
}

const yard = () => {
  depth = 0.75
  let s = `<g class="layer" data-depth="0.75">`
  // snowman on the left
  s += `<g>
      <ellipse cx="380" cy="700" rx="46" ry="12" ${f('snow-deep')}/>
      <circle cx="380" cy="670" r="38" ${f('snow')}/>
      <circle cx="380" cy="616" r="27" ${f('snow')}/>
      <circle cx="380" cy="576" r="20" ${f('snow')}/>
      <rect x="364" y="545" width="32" height="8" ${f('black')}/><rect x="369" y="527" width="22" height="22" ${f('black')}/>
      <rect x="369" y="540" width="22" height="5" ${f('red')}/>
      <circle cx="373" cy="572" r="2.6" ${f('black')}/><circle cx="387" cy="572" r="2.6" ${f('black')}/>
      <path d="M380 578 l18 4 l-18 3 Z" ${f('carrot')}/>
      <path d="M360 594 q20 10 40 0 l2 8 q-22 10 -44 0 Z" ${f('red')}/>
      <path d="M392 600 v26 h10 v-26 Z" ${f('red')}/>
      <path d="M354 614 L318 590 M406 614 L440 588" ${st('wood-dark', 4)}/>
      <circle cx="380" cy="612" r="3" ${f('black')}/><circle cx="380" cy="628" r="3" ${f('black')}/>
    </g>`
  // trees with lights, a lamp post, a fence
  s += pine(220, 706, 190, 'pine', true) + pine(470, 704, 130, 'pine-light', true) + pine(1170, 704, 150, 'pine-light', true) + pine(1420, 708, 210, 'pine', true)
  s += `<circle cx="1290" cy="560" r="60" fill="url(#lampGlow)" ${HALO}/>
      <rect x="1286" y="566" width="8" height="140" ${f('black')}/>
      <path d="M1276 548 h28 l-4 20 h-20 Z" ${f('black')}/><rect x="1280" y="552" width="20" height="14" ${f('window')}/>
      <path d="M1274 548 q16 -12 32 0" ${f('snow')}/>`
  for (let x = 1040; x < 1250; x += 26) s += `<rect x="${x}" y="664" width="9" height="42" rx="3" ${f('white')}/><path d="M${x} 664 q4.5 -8 9 0" ${f('snow')}/>`
  s += `<rect x="1040" y="676" width="210" height="6" ${f('red')}/>`
  // gifts in the snow
  s += gift(1080, 716, 30, 24, 'red', 'gold') + gift(1114, 716, 22, 18, 'gold', 'green')
  return s + '</g>'
}

/* ---------- the rooms ---------- */

/** What a room's drawing (src/scene/rooms/) uses from the scene: fills, strokes, effects at the room's depth, and a few pieces. */
export const kit = { f, st, effect, bricks, gift, garlandLine, HALO }
export type Kit = typeof kit

// Each room is a full-frame layer over the living room, at its own depth (the effect canvases are kept per depth),
// drawn in the living room's coordinates with the chimney flue at x 740..860, so that Doudou's slot falls in it.
const ROOMS: Partial<Record<CameraName, { depth: number; draw: (k: Kit) => string }>> = {
  attic: { depth: 0.52, draw: attic },
  kitchen: { depth: 0.53, draw: kitchen },
  pantry: { depth: 0.54, draw: pantry },
  cellar: { depth: 0.55, draw: cellar },
  duel: { depth: 0.56, draw: duel },
}
const rooms = () => Object.entries(ROOMS).map(([name, room]) => {
  depth = room.depth
  return `<g class="layer" data-depth="${room.depth}" data-room="${name}">${room.draw(kit)}</g>`
}).join('')

const foreground = () => {
  depth = 1.1
  return `<g class="layer" data-depth="1.1">
    <path d="M-1400 790 C-600 750 0 800 500 780 C900 765 1200 810 1700 785 C2200 760 2600 800 3000 780 L3000 1800 L-1400 1800Z" ${f('snow')}/>
    <path d="M-1400 800 C-600 762 0 812 500 792" ${st('snow-shade', 4)} opacity="0.7"/>
    ${pine(-40, 860, 330, 'pine-dark', true)}${pine(1660, 870, 360, 'pine-dark', true)}
  </g>`
}

/* ---------- camera ---------- */

interface Shot { fx: number; fy: number; fw: number; fh: number; sx: number; sy: number; aw: number; ah: number }
// focus point (fx, fy) of the world shown at screen fraction (sx, sy); region fw x fh must fit in (aw, ah) of the screen
const ROOM_SHOT = { d: { fx: 800, fy: 450, fw: 1100, fh: 800, sx: 0.5, sy: 0.5, aw: 1, ah: 1 }, m: { fx: 800, fy: 470, fw: 800, fh: 640, sx: 0.5, sy: 0.3, aw: 1, ah: 0.5 } }
const CAMERAS: Record<CameraName, { d: Shot; m: Shot }> = {
  outside: { d: { fx: 800, fy: 430, fw: 1300, fh: 900, sx: 0.64, sy: 0.55, aw: 0.6, ah: 0.92 }, m: { fx: 800, fy: 420, fw: 900, fh: 640, sx: 0.5, sy: 0.3, aw: 1, ah: 0.5 } },
  home: { d: { fx: 800, fy: 400, fw: 900, fh: 760, sx: 0.66, sy: 0.56, aw: 0.62, ah: 0.95 }, m: { fx: 800, fy: 370, fw: 560, fh: 700, sx: 0.5, sy: 0.3, aw: 1, ah: 0.55 } },
  puzzle: { d: { fx: 800, fy: 420, fw: 620, fh: 700, sx: 0.19, sy: 0.53, aw: 0.36, ah: 0.86 }, m: { fx: 800, fy: 400, fw: 540, fh: 660, sx: 0.5, sy: 0.32, aw: 1, ah: 0.56 } },
  // Doudou in the hearth stays above the dialogue on a computer (game-engine-17); the phone's shot keeps the whole house
  final: { d: { fx: 800, fy: 540, fw: 700, fh: 560, sx: 0.5, sy: 0.5, aw: 1, ah: 1 }, m: { fx: 800, fy: 470, fw: 460, fh: 560, sx: 0.5, sy: 0.33, aw: 1, ah: 0.56 } },
  // a room: centred on a computer (the puzzle covers it, the solved screen shows it whole); on a phone, over the panel,
  // about 800 units wide so that the puzzle's object stands beside Doudou (decision-log 2026-12-19 17:04)
  attic: ROOM_SHOT, kitchen: ROOM_SHOT, pantry: ROOM_SHOT, cellar: ROOM_SHOT,
  // the duel: the hearth (DUEL_HEARTH) on the right of a computer, behind The Devil on a phone; the stage over it is in game.css
  duel: { d: { fx: DUEL_HEARTH, fy: 560, fw: 600, fh: 760, sx: 0.86, sy: 0.6, aw: 1, ah: 1 }, m: { fx: DUEL_HEARTH, fy: 640, fw: 560, fh: 900, sx: 0.74, sy: 0.14, aw: 1, ah: 1 } },
  table: { d: { fx: 800, fy: 560, fw: 560, fh: 440, sx: 0.5, sy: 0.5, aw: 1, ah: 0.9 }, m: { fx: 800, fy: 540, fw: 460, fh: 480, sx: 0.5, sy: 0.32, aw: 1, ah: 0.56 } },
}

/** The viewBox [x, y, w, h] that frames `camera` on this svg. */
const viewBoxFor = (svg: SVGSVGElement, camera: CameraName) => {
  const W = svg.clientWidth || innerWidth, H = svg.clientHeight || innerHeight
  const c = W < 768 ? CAMERAS[camera].m : CAMERAS[camera].d
  const s = Math.min((W * c.aw) / c.fw, (H * c.ah) / c.fh)
  const vw = W / s, vh = H / s
  return [c.fx - c.sx * vw, c.fy - c.sy * vh, vw, vh]
}
const setViewBox = (svg: SVGSVGElement, box: number[]) => svg.setAttribute('viewBox', box.map(n => n.toFixed(1)).join(' '))

const svgEl = (tag: string, attrs: Record<string, string | number>) => {
  const el = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v))
  return el
}

/* ---------- assembly ---------- */

export function mountScene(host: HTMLElement, options: SceneOptions): SceneHandle {
  seed = 7
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = motion.matches
  let destroyed = false
  let camera = options.camera
  const listeners: [string, EventListener][] = []
  const listen = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void) => {
    addEventListener(type, fn)
    listeners.push([type, fn as EventListener])
  }
  let loopFrame = 0, cameraFrame = 0, shootTimer: ReturnType<typeof setTimeout> | undefined, landTimer: ReturnType<typeof setTimeout> | undefined
  let fireLit = options.fire ?? true

  // back to front: the sky, then one SVG per depth (each in a div moved by transform: composited, the decor is
  // never repainted by the parallax), each followed by the canvas of its effects; the last canvas also draws the snow
  fx = []
  host.innerHTML = `<svg xmlns="${SVG_NS}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky()}</svg>
    <svg xmlns="${SVG_NS}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${worldDefs()}${hills()}${house()}${facade()}${rooms()}${yard()}${foreground()}
    </svg>`
  const [svg, worldSvg] = [...host.querySelectorAll('svg')]
  svg.append(worldSvg.querySelector('defs')!) // the sky's SVG keeps every def; the layers refer to them by id
  /** Puts `g` (a .layer) in its own SVG, in a div of its depth, before `before`. */
  const wrap = (g: Element, before: Node) => {
    const div = document.createElement('div')
    div.className = 'depth'
    div.dataset.depth = g.getAttribute('data-depth') ?? '0'
    const s = svg.cloneNode(false) as SVGSVGElement
    s.append(g)
    div.append(s)
    host.insertBefore(div, before)
    return div
  }
  wrap(svg.querySelector('.layer')!, worldSvg)
  for (const g of [...worldSvg.querySelectorAll(':scope > .layer')]) wrap(g, worldSvg)
  worldSvg.remove()
  // what still moves in CSS (boots, cat) gets its own small SVG over the house: only that one is repainted
  const houseDiv = host.querySelector('.depth[data-depth="0.5"]')!
  for (const piece of ['.boots', '.cat', '.hearth-out']) {
    const sprite = svg.cloneNode(false) as SVGSVGElement
    sprite.classList.add('sprite')
    sprite.append(houseDiv.querySelector(piece)!)
    houseDiv.append(sprite)
  }
  // a canvas right after each depth that has effects, so nearer depths (and Doudou's slot) cover them as in one SVG
  const effects = fx
  const planes = [...new Set(effects.map(e => e.depth))].map(d => {
    const c = document.createElement('canvas')
    host.querySelector(`.depth[data-depth="${d}"]`)!.after(c)
    const list = effects.filter(e => e.depth === d)
    // from the outside camera the facade hides the room: the house's canvas keeps only the chimney smoke (above the roof)
    return { depth: d, canvas: c, ctx: c.getContext('2d'), list, unlit: list.filter(e => e.kind !== 'flame'), outside: d === 0.5 ? list.filter(e => e.y < 298) : list }
  })
  /** A depth's div and its canvas, if it has one. */
  const partsAt = (d: number) => [host.querySelector<HTMLElement>(`.depth[data-depth="${d}"]`)!, planes.find(p => p.depth === d)?.canvas].filter(e => e !== undefined)
  // the facade and its canvas show only from the outside camera; a room and its canvas only from its own camera,
  // and the yard and the foreground in front of it are hidden then (the room is opaque, only its canvas is drawn)
  const facadePlane = planes.find(p => p.depth === 0.51)
  const facadeParts = partsAt(0.51)
  for (const el of facadeParts) el.classList.add('facade')
  const roomParts = Object.entries(ROOMS).map(([name, room]) => ({ name, depth: room.depth, els: partsAt(room.depth) }))
  for (const r of roomParts) for (const el of r.els) { el.classList.add('room'); el.dataset.room = r.name }
  const roomDepths = new Set(roomParts.map(r => r.depth))
  const outdoorParts = [...partsAt(0.75), ...partsAt(1.1)]
  for (const el of outdoorParts) el.classList.add('outdoor')
  let facadeShown = true
  let roomShown: number | undefined // the depth of the room shown, if any
  const showDecor = (cam: CameraName) => {
    facadeShown = cam === 'outside'
    for (const el of facadeParts) el.classList.toggle('is-hidden', !facadeShown)
    const left = roomShown
    roomShown = roomParts.find(r => r.name === cam)?.depth
    // the next room fades in over the one left, which stays whole under it until then (is-behind, scene.css):
    // the living room never shows between two rooms
    const behind = left !== undefined && roomShown !== undefined && roomShown > left ? left : undefined
    for (const r of roomParts) for (const el of r.els) {
      el.classList.toggle('is-hidden', r.name !== cam)
      if (roomShown !== left) el.classList.toggle('is-behind', r.depth === behind) // a resize mid-fade keeps the room left under the new one
    }
    for (const el of outdoorParts) el.classList.toggle('is-hidden', roomShown !== undefined)
  }
  const shots: Effect[] = [] // shooting stars, on the sky's plane
  let layers = [...host.querySelectorAll<HTMLElement>('.depth')]

  let W = 0, H = 0, box = [0, 0, 1600, 900]
  // parallax: the pointer's place from the screen's centre (-0.5 to 0.5), and the eased shift the layers show
  let target = [0, 0], shift = [0, 0], shown = [0, 0]
  const offset = (d: number): [number, number] => [-shift[0] * d * 34, -shift[1] * d * 14]
  /** Moves a depth's div by the parallax, in screen px (world units times the camera's scale). */
  const place = (div: HTMLElement) => {
    const [x, y] = offset(+(div.dataset.depth ?? 0)), { s } = project(box, W, H)
    div.style.transform = `translate(${(x * s).toFixed(1)}px, ${(y * s).toFixed(1)}px)`
  }

  /* Doudou's slot: his image fitted to the flue, or, while it is missing, a dashed frame with his label in a chip. */
  const sizeChip = () => {
    const g = host.querySelector('.doudou-slot')
    const text = g?.querySelector('text'), chip = g?.querySelector('.chip')
    if (!text || !chip) return
    // jsdom has no getComputedTextLength
    const w = typeof text.getComputedTextLength === 'function' ? text.getComputedTextLength() + 28 : 200
    chip.setAttribute('width', String(w))
    chip.setAttribute('x', String(800 - w / 2))
  }
  /** The puff of soot in the hearth, played again from its start (scene.css; none under reduced motion). */
  const puff = () => {
    host.classList.remove('puffing')
    void host.offsetWidth // a new animation, not the one that ended
    host.classList.add('puffing')
  }
  /** Sets how far Doudou's slide goes, in world units: past the bottom of the shot he leaves, from above the shot he enters. */
  let slideEnd = 0, lateResize: ReturnType<typeof setTimeout> | undefined
  const slide = (drop: Element, move: 'is-sliding' | 'is-leaving' | 'is-arriving', to: CameraName) => {
    const [, top] = viewBoxFor(svg, to)
    const style = (drop as SVGGElement).style
    style.setProperty('--out', `${Math.ceil(box[1] + box[3] - 330 + 20)}px`) // his top edge in the flue: y 330
    style.setProperty('--in', `${Math.floor(top - 590 - 20)}px`) // his bottom edge: y 590
    drop.classList.add(move)
    slideEnd = performance.now() + (move === 'is-leaving' ? SLIDE_OUT_MS + 50 : SLIDE_MS)
    drop.addEventListener('animationend', e => { if ((e as AnimationEvent).animationName === 'doudou-in') drop.classList.remove('is-sliding', 'is-arriving') })
  }
  const dropSlot = () => host.querySelector('.doudou-slot .drop')
  /** A slide cut short (a resize): Doudou at his place, or gone when he was leaving for good. */
  const settle = () => {
    const drop = dropSlot()
    if (drop?.classList.contains('is-leaving')) setDoudou(undefined, true)
    else drop?.classList.remove('is-sliding', 'is-arriving')
  }
  let mounted = false
  let inHearth = options.doudou?.hearth === true // mounted in the hearth (a reload on the final screen): no fall
  const setDoudou = (slot?: DoudouSlot, now = false) => {
    if (!slot && !now && dropSlot()?.classList.contains('is-leaving')) { // no flue in the next room: gone once out of the screen
      clearTimeout(landTimer)
      landTimer = setTimeout(() => setDoudou(undefined, true), SLIDE_OUT_MS + 50)
      return
    }
    const arrives = mounted && !reduced && !!slot?.image && !slot.hearth && !host.querySelector('.doudou-slot')
    mounted = true
    host.querySelector('.doudou-slot')?.closest('.depth')?.remove()
    clearTimeout(landTimer)
    const falls = !!slot?.image && slot.hearth === true && !inHearth && !reduced
    inHearth = slot?.hearth === true
    if (slot) {
      const g = svgEl('g', { class: 'doudou-slot layer', 'data-depth': 0.5, role: 'img', 'aria-label': slot.label })
      if (slot.image) {
        const fit = slot.hearth
          // sitting on the hearth's floor, under the mantel, his boots at the coffee table's edge
          ? svgEl('svg', { x: 730, y: 530, width: 140, height: 108, viewBox: (slot.box ?? [0, 0, 1024, 1024]).join(' '), preserveAspectRatio: 'xMidYMax meet', overflow: 'hidden' })
          // stuck in the flue: his opaque part as wide as the bricks (x 740..860), his hat at the top of the cut-open flue
          : svgEl('svg', { x: 740, y: 330, width: 120, height: 260, viewBox: (slot.box ?? [0, 0, 1024, 1024]).join(' '), preserveAspectRatio: 'xMidYMin meet', overflow: 'hidden' })
        fit.append(svgEl('image', { href: slot.image, x: 0, y: 0, width: 1024, height: 1024 }))
        // from the flue to the hearth: he falls once the camera has glided (scene.css), in a last puff of soot
        const drop = svgEl('g', { class: falls ? 'drop is-falling' : 'drop' })
        drop.append(fit)
        if (arrives) slide(drop, 'is-arriving', camera)
        g.append(drop)
        if (falls) landTimer = setTimeout(puff, 1050)
      } else g.append(svgEl('rect', { class: 'frame', x: 646, y: 324, width: 308, height: 308, rx: 18 }))
      if (!slot.image) {
        const text = svgEl('text', { x: 800, y: 316, 'text-anchor': 'middle' })
        text.textContent = slot.label
        g.append(svgEl('rect', { class: 'chip', y: 296, height: 30, rx: 15 }), text)
      }
      // same place as in the mock-ups: just under the foreground layer
      const div = wrap(g, host.querySelector('.depth[data-depth="1.1"]')!)
      const s = div.querySelector('svg')!
      s.setAttribute('aria-hidden', 'false')
      setViewBox(s, box)
      place(div)
      sizeChip()
    }
    layers = [...host.querySelectorAll<HTMLElement>('.depth')]
  }
  setDoudou(options.doudou)
  document.fonts?.ready.then(() => { if (!destroyed) sizeChip() })

  const setBoots = (show: boolean) => host.querySelector('.boots')?.classList.toggle('is-hidden', !show)
  setBoots(options.boots ?? true)

  /* The fire (game-engine-17): out, the canvases skip the flames, the halo fades and the embers show (scene.css);
     going out on screen, the puff of soot covers the flames' end. Mounted out (a reload), it is out at once. */
  host.classList.toggle('fire-out', !fireLit)
  const setFire = (lit: boolean) => {
    if (lit === fireLit) return
    fireLit = lit
    host.classList.toggle('fire-out', !lit)
    if (!lit) puff()
    if (reduced) draw() // no loop to redraw the still frame
  }

  /* Canvases: one per depth with effects; the last one draws the snow on top of everything.
     No 2D context, nothing drawn. With reduced motion, one still frame, redrawn when the camera or the size changes. */
  const snowCtx = planes.at(-1)?.ctx
  type Flake = { x: number; y: number; z: number; r: number; v: number; sway: number; a: number }
  let flakes: Flake[] = [], dpr = 1, colours = new Map<string, string>()
  /** Every resize: the bitmaps follow the canvases' css size (a phone's address bar included). */
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2)
    colours = readColours(host, effects, ['snow', 'star'])
    const c = planes[0]?.canvas
    W = c?.clientWidth ?? 0; H = c?.clientHeight ?? 0
    for (const p of planes) { p.canvas.width = W * dpr; p.canvas.height = H * dpr }
  }
  const makeFlakes = () => {
    const n = Math.round((W * H) / 5200)
    flakes = Array.from({ length: n }, () => {
      const z = Math.random()
      return { x: rnd(0, W), y: rnd(0, H), z, r: 0.8 + z * z * 3.6, v: 14 + z * 46, sway: rnd(0, Math.PI * 2), a: 0.35 + z * 0.6 }
    })
  }
  const draw = (now?: number) => {
    for (const p of planes) {
      if (!p.ctx || (p === facadePlane && !facadeShown) || (roomShown === undefined ? roomDepths.has(p.depth) : p.depth !== roomShown)) continue
      p.ctx.setTransform(1, 0, 0, 1, 0, 0)
      p.ctx.clearRect(0, 0, W * dpr, H * dpr)
      const list = facadeShown ? p.outside : fireLit ? p.list : p.unlit
      drawEffects(p.ctx, p.depth === 0.08 && shots.length ? [...list, ...shots] : list, colours, box, W, H, dpr, offset, now)
    }
    if (snowCtx && roomShown === undefined) {
      snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const snow = colours.get('snow') ?? 'transparent'
      snowCtx.fillStyle = snow
      for (const p of flakes) {
        snowCtx.globalAlpha = p.a
        snowCtx.beginPath(); snowCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); snowCtx.fill()
      }
      snowCtx.globalAlpha = 1
    }
  }

  /* Camera: framed at once, then glides 600 ms (ease-out) on each change. */
  const frameTo = (b: number[]) => {
    box = b
    for (const s of host.querySelectorAll<SVGSVGElement>(':scope > svg, :scope > .depth > svg')) setViewBox(s, b)
    for (const l of layers) place(l) // the parallax in px depends on the camera's scale
    if (reduced) draw() // no loop to follow the camera
  }
  /** Runs the camera through `legs`, one after the other; each leg calls its `then` when it ends. */
  // a leg whose `to` is its start holds still without redrawing
  type Leg = { to: number[]; ms: number; ease: (p: number) => number; then?: () => void }
  const glide = (from: number[], legs: Leg[]) => {
    let i = 0, start = performance.now()
    const step = (now: number) => {
      const leg = legs[i], p = Math.min((now - start) / leg.ms, 1), e = leg.ease(p)
      const b = from.map((a, k) => a + (leg.to[k] - a) * e)
      if (leg.to !== from) frameTo(b)
      if (p >= 1) {
        leg.then?.()
        from = leg.to; i++; start = now
        if (i === legs.length) return
      }
      cameraFrame = requestAnimationFrame(step)
    }
    cameraFrame = requestAnimationFrame(step)
  }
  /** A box `w` world units wide (or high, whichever is smaller on screen) centred on (x, y). */
  const boxOn = (x: number, y: number, w: number) => {
    const W = svg.clientWidth || innerWidth, H = svg.clientHeight || innerHeight, s = Math.min(W / w, H / w)
    return [x - W / s / 2, y - H / s / 2, W / s, H / s]
  }
  const easeOut = (p: number) => 1 - (1 - p) ** 3
  const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
  /* Camera: framed at once, then glides 600 ms (ease-out) on each change. Leaving the outside camera enters the chalet
     (2.3 s in all, the delay of the panel that follows, in game.css): 1.2 s to its door, 0.5 s there while the facade
     fades out, 0.6 s to the room. Reduced motion: the facade fades (scene.css), the camera jumps. */
  const setCamera = (next: CameraName) => {
    const entering = camera === 'outside' && next !== 'outside'
    const roomLeft = camera
    camera = next
    cancelAnimationFrame(cameraFrame)
    const to = viewBoxFor(svg, next)
    const from = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number)
    if (reduced || from.length !== 4 || from.some(Number.isNaN)) { showDecor(next); frameTo(to); return }
    // from a room with a flue to the next one: Doudou slides out first, the next room comes then
    const drop = roomLeft !== next && FLUE_ROOMS.includes(roomLeft) && next in ROOMS ? dropSlot() : null
    if (drop) {
      drop.classList.remove('is-arriving', 'is-sliding')
      void host.offsetWidth // a new animation, not the one that ended
      slide(drop, FLUE_ROOMS.includes(next) ? 'is-sliding' : 'is-leaving', next)
      glide(from, [{ to: from, ms: SLIDE_OUT_MS, ease: p => p, then: () => showDecor(next) }, { to, ms: 600, ease: easeOut }])
      return
    }
    if (!entering) { showDecor(next); glide(from, [{ to, ms: 600, ease: easeOut }]); return }
    const door = boxOn(800, 600, 260)
    glide(from, [
      { to: door, ms: 1200, ease: easeInOut, then: () => showDecor(next) },
      { to: door, ms: 500, ease: p => p }, // still: the facade's canvas is no longer redrawn while it fades
      { to, ms: 600, ease: easeOut },
    ])
  }

  showDecor(camera)
  size()
  makeFlakes()
  frameTo(viewBoxFor(svg, camera))
  let lastW = innerWidth, lastH = innerHeight
  const onResize = () => {
    clearTimeout(lateResize)
    // a phone's address bar moving in the middle of a slide: the scene is framed again once Doudou is at his place
    const left = slideEnd - performance.now()
    if (left > 0 && innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) { lateResize = setTimeout(onResize, left); return }
    cancelAnimationFrame(cameraFrame)
    showDecor(camera) // an entry cut short lands inside
    settle()
    size()
    // a phone's address bar showing or hiding changes only the height a little: keep the flakes
    if (innerWidth !== lastW || Math.abs(innerHeight - lastH) >= 120) { lastW = innerWidth; lastH = innerHeight; makeFlakes() }
    frameTo(viewBoxFor(svg, camera)) // draws when reduced
  }
  listen('resize', onResize)

  listen('pointermove', e => {
    if (reduced || innerWidth < 768) return
    target = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]
  })
  let last = 0
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    // the layers ease toward the pointer, as the 0.6 s transition did; moved only when the shift changes
    const k = 1 - Math.exp(-dt / 0.15)
    shift = shift.map((v, i) => v + (target[i] - v) * k)
    if (Math.abs(shift[0] - shown[0]) > 0.001 || Math.abs(shift[1] - shown[1]) > 0.001) {
      shown = shift
      for (const l of layers) place(l)
    }
    for (const p of flakes) {
      p.y += p.v * dt; p.sway += dt * (0.6 + p.z); p.x += Math.sin(p.sway) * (8 + p.z * 14) * dt
      if (p.y > H + 6) { p.y = -6; p.x = rnd(0, W) }
      if (p.x > W + 6) p.x = -6; else if (p.x < -6) p.x = W + 6
    }
    while (shots.length && now - shots[0].t > shots[0].d * 1000) shots.shift()
    draw(now)
    loopFrame = requestAnimationFrame(loop)
  }
  // a shooting star now and then
  const shoot = () => {
    shots.push({ kind: 'shooting', x: rnd(-200, 1700), y: rnd(-300, 150), depth: 0.08, colour: 'star', t: performance.now(), d: 1.4 })
    shootTimer = setTimeout(shoot, rnd(5000, 9000))
  }
  const play = () => {
    last = performance.now()
    loopFrame = requestAnimationFrame(loop)
    shootTimer = setTimeout(shoot, 2500)
  }
  const still = () => {
    cancelAnimationFrame(loopFrame)
    clearTimeout(shootTimer)
    shots.length = 0
    target = [0, 0]; shift = [0, 0]; shown = [0, 0]
    for (const l of layers) place(l)
    draw()
  }
  if (reduced) draw()
  else play()
  // the setting can change while the page is open
  const onMotion = () => {
    if (motion.matches === reduced) return
    reduced = motion.matches
    if (reduced) still()
    else play()
  }
  motion.addEventListener?.('change', onMotion)

  return {
    setCamera,
    setBoots,
    setDoudou,
    setFire,
    destroy() {
      destroyed = true
      for (const [type, fn] of listeners) removeEventListener(type, fn)
      listeners.length = 0
      motion.removeEventListener?.('change', onMotion)
      cancelAnimationFrame(loopFrame)
      cancelAnimationFrame(cameraFrame)
      clearTimeout(shootTimer)
      clearTimeout(landTimer)
      clearTimeout(lateResize)
      host.classList.remove('fire-out', 'puffing')
      host.replaceChildren()
    },
  }
}
