/* ChristmEscape: the pantry, room of puzzle 3 (game-engine-8), drawn over the living room in its coordinates.
   The chimney flue through the middle (Doudou's slot falls in it); on the left the big pan balance on its table (the decor
   of puzzle 3) with a few small wheels beside it, under hams hanging from the beam; on the right the shelves of raclette
   wheels, a barrel and the lantern on it; shelves of jars further out. Still decor; the lantern's flame and the bulb's
   light are canvas effects. */
import type { Kit } from '../scene.ts'

const FLOOR = 740
const TOP = 600 // the table of the balance

/** A raclette wheel seen from the front, its rind and its cut face, centred on (x, y). */
const wheel = ({ f, st }: Kit, x: number, y: number, w: number, cut = false) => `
      <rect x="${x - w / 2}" y="${y - w * 0.28}" width="${w}" height="${w * 0.56}" rx="${w * 0.12}" ${f('carrot')}/>
      <path d="M${x - w / 2 + 4} ${y - w * 0.1} H${x + w / 2 - 4}" ${st('wood', 2)} opacity="0.5"/>
      ${cut ? `<path d="M${x} ${y - w * 0.28} H${x + w / 2 - w * 0.12} q${w * 0.12} 0 ${w * 0.12} ${w * 0.12} V${y + w * 0.16} q0 ${w * 0.12} ${-w * 0.12} ${w * 0.12} H${x} Z" ${f('gold-light')}/>
      <circle cx="${x + w * 0.18}" cy="${y - w * 0.04}" r="${w * 0.04}" ${f('gold')}/><circle cx="${x + w * 0.32}" cy="${y + w * 0.1}" r="${w * 0.03}" ${f('gold')}/>` : ''}`

/** A ham hanging from the beam by a string, from (x, 104). */
const ham = ({ f, st }: Kit, x: number, len: number) => `
      <path d="M${x} 104 V${104 + len}" ${st('house-shade', 2)}/>
      <rect x="${x - 4}" y="${104 + len - 4}" width="8" height="18" rx="3" ${f('house')}/>
      <path d="M${x} ${118 + len} c-30 6 -40 60 -26 100 c10 26 42 26 52 0 c14 -40 4 -94 -26 -100 Z" ${f('brick')}/>
      <path d="M${x - 14} ${150 + len} c-6 22 -4 44 6 60" ${st('brick-dark', 4)} opacity="0.7"/>
      <path d="M${x - 20} ${138 + len} h40 M${x - 24} ${162 + len} h48 M${x - 24} ${186 + len} h48" ${st('house', 2)} opacity="0.6"/>`

/** The big pan balance on its table (puzzle 3's decor): a brass column, a beam, two pans on chains, wheels beside it. */
const balance = (kit: Kit) => {
  const { f, st } = kit
  let s = `<rect x="370" y="${TOP}" width="330" height="14" rx="2" ${f('wood')}/>
      <rect x="384" y="${TOP + 14}" width="14" height="${FLOOR - TOP - 14}" ${f('wood-dark')}/><rect x="672" y="${TOP + 14}" width="14" height="${FLOOR - TOP - 14}" ${f('wood-dark')}/>
      <path d="M384 ${TOP + 70} H686" ${st('wood-dark', 8)}/>
      <rect x="486" y="${TOP - 10}" width="76" height="10" rx="3" ${f('wood-dark')}/>
      <rect x="518" y="${TOP - 160}" width="12" height="150" ${f('gold')}/>
      <path d="M518 ${TOP - 150} h12 M518 ${TOP - 60} h12" ${st('wood-dark', 2)} opacity="0.5"/>
      <path d="M432 ${TOP - 162} H616" ${st('gold', 7)}/>
      <path d="M524 ${TOP - 178} l-8 14 h16 Z" ${f('gold-light')}/>
      <circle cx="524" cy="${TOP - 162}" r="7" ${f('gold-light')}/>`
  // the two pans on their chains
  for (const x of [438, 610]) {
    s += `<path d="M${x} ${TOP - 162} L${x - 26} ${TOP - 70} M${x} ${TOP - 162} L${x + 26} ${TOP - 70}" ${st('steel', 1.5)}/>
      <path d="M${x - 34} ${TOP - 70} h68 q-6 18 -34 18 q-28 0 -34 -18 Z" ${f('gold')}/>
      <path d="M${x - 34} ${TOP - 70} h68" ${st('gold-light', 2)}/>`
  }
  // small wheels on the pans and on the table, waiting to be weighed
  s += wheel(kit, 438, TOP - 80, 34) + wheel(kit, 610, TOP - 80, 34)
  for (const [x, y] of [[588, TOP - 10], [626, TOP - 10], [664, TOP - 10], [607, TOP - 28], [645, TOP - 28], [408, TOP - 10]]) s += wheel(kit, x, y, 34)
  return s
}

/** The shelves of raclette wheels on the right, one cut open. */
const cheeses = (kit: Kit) => {
  const { f } = kit
  let s = `<rect x="904" y="250" width="12" height="${FLOOR - 250}" ${f('wood-dark')}/><rect x="1224" y="250" width="12" height="${FLOOR - 250}" ${f('wood-dark')}/>`
  for (const [y, n] of [[340, 4], [470, 4], [600, 3]] as const) {
    s += `<rect x="896" y="${y}" width="348" height="12" rx="2" ${f('wood')}/>`
    for (let i = 0; i < n; i++) s += wheel(kit, 952 + i * (300 / n) + (n === 3 ? 20 : 0), y - 22, 72, y === 470 && i === 1)
  }
  return s + `<rect x="896" y="${FLOOR - 12}" width="348" height="12" rx="2" ${f('wood')}/>`
}

/** The barrel on the right, the lantern on it, and a sack of potatoes. */
const barrel = ({ f, st, HALO }: Kit) => `
      <circle cx="1322" cy="${FLOOR - 183}" r="80" fill="url(#lampGlow)" ${HALO}/>
      <path d="M1262 ${FLOOR} q-14 -76 0 -152 h120 q14 76 0 152 Z" ${f('wood')}/>
      <path d="M1290 ${FLOOR} q-8 -76 0 -152 M1322 ${FLOOR} V${FLOOR - 152} M1354 ${FLOOR} q8 -76 0 -152" ${st('wood-dark', 2)}/>
      <path d="M1258 ${FLOOR - 30} h128 M1256 ${FLOOR - 122} h132" ${st('soot', 7)}/>
      <ellipse cx="1322" cy="${FLOOR - 152}" rx="60" ry="8" ${f('wood-dark')}/>
      <rect x="1306" y="${FLOOR - 206}" width="32" height="46" rx="4" ${f('window')} opacity="0.85"/>
      <path d="M1306 ${FLOOR - 206} h32 v46 h-32 Z M1322 ${FLOOR - 206} v46" ${st('black', 3)}/>
      <path d="M1300 ${FLOOR - 206} h44 l-8 -12 h-28 Z" ${f('black')}/>
      <path d="M1312 ${FLOOR - 218} q10 -18 20 0" ${st('black', 3)}/>
      <rect x="1300" y="${FLOOR - 162}" width="44" height="6" rx="2" ${f('black')}/>
      <path d="M1400 ${FLOOR} q-10 -60 20 -80 q16 -10 30 0 q30 20 20 80 Z" ${f('house-shade')}/>
      <path d="M1416 ${FLOOR - 76} q18 8 36 0" ${st('wood-dark', 3)}/>
      <circle cx="1426" cy="${FLOOR - 84}" r="7" ${f('cardboard')}/><circle cx="1442" cy="${FLOOR - 86}" r="6" ${f('cardboard-dark')}/>`

/** Shelves of jars on the far left: preserves, honey, pickles. */
const jars = ({ f }: Kit) => {
  let s = `<rect x="104" y="250" width="10" height="${FLOOR - 250}" ${f('wood-dark')}/><rect x="344" y="250" width="10" height="${FLOOR - 250}" ${f('wood-dark')}/>`
  const fills = ['red', 'gold', 'green-light', 'carrot', 'red-light', 'house']
  for (const [y, k] of [[360, 0], [480, 2], [600, 4]] as const) {
    s += `<rect x="96" y="${y}" width="266" height="10" rx="2" ${f('wood')}/>`
    for (let i = 0; i < 6; i++) {
      const x = 118 + i * 38, h = 34 + ((i * 5 + k) % 11)
      s += `<rect x="${x}" y="${y - h}" width="30" height="${h}" rx="6" ${f('snow-shade')} opacity="0.55"/>
      <rect x="${x + 3}" y="${y - h * 0.7}" width="24" height="${h * 0.7 - 3}" rx="4" ${f(fills[(i + k) % fills.length])}/>
      <rect x="${x - 2}" y="${y - h - 6}" width="34" height="8" rx="2" ${f(i % 2 ? 'red' : 'gold')}/>`
    }
  }
  return s
}

export function pantry(kit: Kit) {
  const { f, st, effect, bricks, garlandLine, HALO } = kit
  // the walls in vertical planks, darker than the living room: a cool room
  let s = `<rect x="-1400" y="-900" width="4400" height="2700" ${f('attic')}/>`
  for (let x = -1400; x < 3000; x += 40) s += `<path d="M${x} -900 V${FLOOR}" ${st('black', 2)} opacity="0.35"/>`
  for (const [x, y] of [[180, 200], [620, 320], [1000, 180], [1290, 300], [1480, 460]]) s += `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" ${f('wood-dark')}/>`

  // the ceiling and the beam the hams hang from
  s += `<rect x="-1400" y="-900" width="4400" height="${900 + 70}" ${f('wood-dark')}/>
      <rect x="-1400" y="70" width="4400" height="34" ${f('wood')}/>
      <path d="M-1400 104 H3000" ${st('floor-line', 3)}/>`

  // the floor, in big stone slabs
  s += `<rect x="-1400" y="${FLOOR}" width="4400" height="1100" ${f('stone')}/>`
  for (const y of [FLOOR + 34, FLOOR + 84, FLOOR + 150]) s += `<path d="M-1400 ${y} H3000" ${st('house-shade', 3)}/>`
  for (let x = -1400, i = 0; x < 3000; x += 110, i++) s += `<path d="M${x + (i % 2) * 55} ${FLOOR} V${FLOOR + 34} M${x + 30} ${FLOOR + 34} V${FLOOR + 84} M${x + 80} ${FLOOR + 84} V${FLOOR + 150}" ${st('house-shade', 3)}/>`
  s += `<rect x="-1400" y="${FLOOR - 6}" width="4400" height="8" ${f('wood-dark')}/>`

  // the chimney flue, through the room, on its hearth stone
  s += bricks(740, -260, 120, FLOOR + 260) + `<rect x="760" y="-260" width="80" height="${FLOOR + 260}" fill="url(#flue)"/>
      <rect x="724" y="${FLOOR - 8}" width="152" height="14" rx="2" ${f('stone')}/>`

  // hams on the beam, either side of the flue
  s += ham(kit, 430, 30) + ham(kit, 560, 54) + ham(kit, 1010, 40) + ham(kit, 1150, 24)
  // left: the balance; right: the cheeses, the barrel and its lantern; far left: the jars
  s += balance(kit) + cheeses(kit) + barrel(kit) + jars(kit)
  // the lantern's flame behind its glass
  for (const [colour, d, t, path] of [
    ['fire', 0.8, 0, 'M1322 574 C1312 570 1312 556 1318 548 C1318 556 1324 558 1326 552 C1332 560 1334 570 1328 574 Z'],
    ['fire-hot', 0.6, 0.2, 'M1322 574 C1316 570 1316 562 1320 556 C1322 562 1326 562 1326 558 C1330 564 1330 570 1326 574 Z'],
  ] as const) effect({ kind: 'flame', x: 1322, y: 574, colour, d, t, path })

  // a garland along the beam, and a bulb over the balance, its halo still (decision-log 2026-12-16 18:16)
  s += garlandLine(200, 736, 104, 10, 10) + garlandLine(864, 1400, 104, 10, 10)
  s += `<circle cx="660" cy="250" r="70" fill="url(#lampGlow)" ${HALO}/>
      <path d="M660 104 V230" ${st('black', 2)}/>
      <path d="M646 230 h28 l8 12 h-44 Z" ${f('black')}/>`
  effect({ kind: 'bulb', x: 660, y: 250, r: 7, colour: 'gold-light', t: 0, d: 5.2 })
  return s
}
