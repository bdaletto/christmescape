/* ChristmEscape: the cellar, room of puzzle 4 (game-engine-8), drawn over the living room in its coordinates.
   Stone walls under a vaulted ceiling; the chimney flue through the middle (Doudou's slot falls in it); copper pipes leave
   it and wind down on the left to three valves on a manifold (the decor of puzzle 4, no letter on them); on the right the
   boiler with its fire window and gauges; logs, a shovel and a coal scuttle further out. Still decor; the boiler's glow,
   its fire and the bulb are canvas effects. */
import type { Kit } from '../scene.ts'

const FLOOR = 740

/** Stone blocks in rows over the rectangle, offset every other row. */
const stones = ({ f, st }: Kit, x: number, y: number, w: number, h: number) => {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${f('rock')}/>`
  for (let row = 0, yy = y; yy < y + h; row++, yy += 46) {
    s += `<path d="M${x} ${yy} H${x + w}" ${st('rock-dark', 4)}/>`
    for (let xx = x + (row % 2) * 45 + 20; xx < x + w; xx += 90 + ((row * 13 + xx) % 3) * 10) s += `<path d="M${xx} ${yy} V${Math.min(yy + 46, y + h)}" ${st('rock-dark', 4)}/>`
  }
  return s
}

/** A copper pipe along a path, with its darker edge and a few brackets. */
const pipe = ({ st }: Kit, d: string, w = 18) => `<path d="${d}" ${st('cardboard-dark', w + 6)} stroke-linejoin="round"/><path d="${d}" ${st('copper', w)} stroke-linejoin="round"/>`

/** A round valve wheel on a pipe at (x, y), in red with its spokes. */
const valve = ({ f, st }: Kit, x: number, y: number) => `
      <rect x="${x - 8}" y="${y - 8}" width="16" height="30" rx="3" ${f('steel')}/>
      <circle cx="${x}" cy="${y - 14}" r="24" ${st('red', 7)}/>
      <path d="M${x - 22} ${y - 14} H${x + 22} M${x} ${y - 36} V${y + 8} M${x - 16} ${y - 30} L${x + 16} ${y + 2} M${x + 16} ${y - 30} L${x - 16} ${y + 2}" ${st('red', 3)}/>
      <circle cx="${x}" cy="${y - 14}" r="6" ${f('gold')}/>`

/** The pipes out of the flue, winding down to the manifold of three valves on the left (puzzle 4's decor). */
const pipes = (kit: Kit) => {
  let s = pipe(kit, 'M740 230 H660 Q630 230 630 260 V330 Q630 360 600 360 H450 Q420 360 420 390 V480')
  s += pipe(kit, 'M740 420 H720 Q700 420 700 440 V480')
  s += pipe(kit, 'M760 680 H560 Q540 680 540 660 V600')
  // the manifold the three valves stand on
  s += `<rect x="410" y="480" width="300" height="34" rx="8" ${kit.f('copper')}/>
      <path d="M410 492 H710" ${kit.st('gold-light', 2)} opacity="0.5"/>
      <rect x="400" y="476" width="18" height="42" rx="3" ${kit.f('steel')}/><rect x="702" y="476" width="18" height="42" rx="3" ${kit.f('steel')}/>`
  s += pipe(kit, 'M560 514 V600', 18)
  for (const x of [460, 560, 660]) s += valve(kit, x, 470)
  // brackets holding the pipes to the wall
  for (const [x, y] of [[700, 230], [630, 300], [520, 360], [600, 680]]) s += `<rect x="${x - 4}" y="${y - 14}" width="8" height="28" rx="2" ${kit.f('soot')}/>`
  return s
}

/** The boiler on the right: a round body, its fire window, two gauges, its flue pipe into the chimney, a pile of logs. */
const boiler = ({ f, st, HALO }: Kit) => {
  let s = `<circle cx="1050" cy="600" r="150" fill="url(#lampGlow)" ${HALO}/>
      <rect x="940" y="420" width="220" height="${FLOOR - 420}" rx="40" ${f('soot')}/>
      <rect x="954" y="434" width="192" height="${FLOOR - 448}" rx="32" ${f('black')}/>
      <path d="M940 470 H1160 M940 690 H1160" ${st('steel', 6)}/>
      <rect x="1006" y="590" width="88" height="66" rx="10" ${f('flue')}/>
      <path d="M1006 610 h88 M1006 630 h88" ${st('soot', 3)} opacity="0.8"/>
      <rect x="1000" y="584" width="100" height="78" rx="12" ${st('copper', 5)}/>
      <circle cx="1000" cy="520" r="20" ${f('house')}/><circle cx="1000" cy="520" r="20" ${st('copper', 4)}/>
      <path d="M1000 520 L1010 508" ${st('red', 3)}/>
      <circle cx="1100" cy="520" r="20" ${f('house')}/><circle cx="1100" cy="520" r="20" ${st('copper', 4)}/>
      <path d="M1100 520 L1088 510" ${st('red', 3)}/>
      <rect x="1030" y="376" width="40" height="46" ${f('soot')}/>`
  s += `<path d="M1050 380 V300 H870" ${st('soot', 34)} stroke-linejoin="round"/><path d="M1050 380 V300 H870" ${st('steel', 4)} opacity="0.4" stroke-linejoin="round"/>`
  // logs piled against the boiler, a shovel, a coal scuttle
  for (const [row, n] of [[0, 4], [1, 3], [2, 2]] as const) {
    for (let i = 0; i < n; i++) {
      const cx = 1200 + row * 14 + i * 28, cy = FLOOR - 14 - row * 24
      s += `<circle cx="${cx}" cy="${cy}" r="14" ${f('wood')}/><circle cx="${cx}" cy="${cy}" r="14" ${st('wood-dark', 3)}/><circle cx="${cx}" cy="${cy}" r="5" ${st('house-shade', 1.5)}/>`
    }
  }
  s += `<path d="M1340 ${FLOOR} L1380 520" ${st('wood', 7)}/><path d="M1326 ${FLOOR} h34 l-6 -40 h-22 Z" ${f('steel')}/>
      <path d="M1400 ${FLOOR} l-8 -60 h70 l-8 60 Z" ${f('soot')}/><path d="M1392 ${FLOOR - 60} q35 -30 70 0" ${st('soot', 4)}/>
      <path d="M1398 ${FLOOR - 58} q12 -12 24 -4 q12 -12 26 0 Z" ${f('black')}/>`
  return s
}

export function cellar(kit: Kit) {
  const { f, st, effect, bricks, garlandLine, HALO } = kit
  // stone walls everywhere behind, a vaulted ceiling in darker stone
  let s = stones(kit, -1400, -900, 4400, FLOOR + 900)
  s += `<path d="M-1400 -900 H3000 V60 H1500 Q800 -60 100 60 H-1400 Z" ${f('rock-dark')}/>
      <path d="M100 60 Q800 -60 1500 60" ${st('soot', 6)}/>`
  for (const [x, y] of [[260, 300], [1300, 220], [350, 620], [1460, 400]]) s += `<path d="M${x} ${y} q10 20 4 40" ${st('green', 3)} opacity="0.4"/>`
  // a small barred window high on the left, snow against it
  s += `<rect x="190" y="130" width="120" height="70" rx="4" ${f('sky-mid')}/>
      <path d="M190 200 Q230 178 270 190 Q296 182 310 188 V200 Z" ${f('snow')}/>
      <path d="M220 130 V200 M250 130 V200 M280 130 V200" ${st('soot', 5)}/>
      <rect x="182" y="122" width="136" height="86" rx="6" ${st('rock-dark', 8)}/>`
  for (let i = 0; i < 5; i++) effect({ kind: 'fall', x: 200 + i * 22, y: 136, h: 40, r: 1.6, colour: 'snow', t: i * 0.7, d: 3 + (i % 3) * 0.6, dx: 3 })

  // the floor, beaten earth and flagstones
  s += `<rect x="-1400" y="${FLOOR}" width="4400" height="1100" ${f('rock-dark')}/>`
  for (const y of [FLOOR + 30, FLOOR + 76, FLOOR + 140]) s += `<path d="M-1400 ${y} H3000" ${st('soot', 3)}/>`
  for (let x = -1400, i = 0; x < 3000; x += 120, i++) s += `<path d="M${x + (i % 2) * 60} ${FLOOR} V${FLOOR + 30} M${x + 36} ${FLOOR + 30} V${FLOOR + 76} M${x + 90} ${FLOOR + 76} V${FLOOR + 140}" ${st('soot', 3)}/>`

  // the chimney flue, down to its foot, and the pipes that leave it
  s += bricks(740, -260, 120, FLOOR + 260) + `<rect x="760" y="-260" width="80" height="${FLOOR + 260}" fill="url(#flue)"/>
      <rect x="724" y="${FLOOR - 8}" width="152" height="14" rx="2" ${f('stone')}/>`
  s += pipes(kit) + boiler(kit)
  // the boiler's fire behind its window, its glow breathing
  for (const [colour, d, t, path] of [
    ['fire-deep', 0.8, 0, 'M1050 652 C1030 648 1028 626 1040 612 C1040 626 1050 628 1052 618 C1064 630 1070 646 1060 652 Z'],
    ['fire', 0.7, 0.2, 'M1050 652 C1038 648 1038 634 1046 626 C1048 636 1054 636 1056 630 C1062 638 1064 648 1058 652 Z'],
  ] as const) effect({ kind: 'flame', x: 1050, y: 652, colour, d, t, path })
  effect({ kind: 'bulb', x: 1050, y: 600, r: 6, colour: 'glow', t: 0, d: 3.2 })

  // a garland someone hung on the pipes; a bulb in a cage over the valves, its halo still (decision-log 2026-12-16 18:16)
  s += garlandLine(420, 720, 150, 10, 8)
  s += `<circle cx="560" cy="170" r="70" fill="url(#lampGlow)" ${HALO}/>
      <path d="M560 40 V150" ${st('black', 2)}/>
      <path d="M546 150 h28 v30 h-28 Z M546 165 h28 M560 150 v30" ${st('black', 2)}/>`
  effect({ kind: 'bulb', x: 560, y: 168, r: 7, colour: 'gold-light', t: 0, d: 5.4 })
  return s
}
