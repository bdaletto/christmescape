/* ChristmEscape: the kitchen, room of puzzle 2 (game-engine-8), drawn over the living room in its coordinates.
   The chimney flue through the middle (Doudou's slot falls in it) comes down onto the cast-iron range; on the left the
   worktop with the two balances (the decor of puzzle 2) under shelves of jars; on the right a tray of biscuits under the
   frosted window; a dresser of plates and hanging copper pans further out. Still decor; the range's fire, the kettle's
   steam, the lamp and the snow behind the window are canvas effects. */
import type { Kit } from '../scene.ts'

const FLOOR = 740
const TOP = 600 // the worktops

/** A tea towel in red and white checks, hanging from (x, y). */
const towel = ({ f, st }: Kit, x: number, y: number) => `
      <path d="M${x} ${y} h30 l2 52 h-34 Z" ${f('white')}/>
      <path d="M${x + 7} ${y} v52 M${x + 15} ${y} v52 M${x + 23} ${y} v52 M${x - 1} ${y + 14} h32 M${x - 1} ${y + 28} h32 M${x - 2} ${y + 42} h34" ${st('red', 3)} opacity="0.8"/>
      <rect x="${x - 2}" y="${y - 4}" width="34" height="6" rx="2" ${f('red')}/>`

/** A low cupboard under a worktop, from x1 to x2, with doors and knobs. */
const cupboard = ({ f, st }: Kit, x1: number, x2: number) => {
  let s = `<rect x="${x1}" y="${TOP + 12}" width="${x2 - x1}" height="${FLOOR - TOP - 12}" ${f('wood-dark')}/>
      <rect x="${x1 - 6}" y="${TOP}" width="${x2 - x1 + 12}" height="14" rx="2" ${f('wood')}/>`
  for (let x = x1 + 8; x + 50 <= x2; x += 60) {
    s += `<rect x="${x}" y="${TOP + 22}" width="52" height="${FLOOR - TOP - 34}" rx="3" ${st('wood', 3)}/><circle cx="${x + 44}" cy="${TOP + 40}" r="3.5" ${f('gold')}/>`
  }
  return s
}

/** The two balances on the left worktop (puzzle 2's decor): a Roberval scale in steel, a beam scale in copper, and weights. */
const balances = ({ f, st }: Kit) => `
      <rect x="404" y="${TOP - 22}" width="86" height="22" rx="4" ${f('steel')}/>
      <path d="M404 ${TOP - 14} H490" ${st('soot', 2)} opacity="0.5"/>
      <rect x="444" y="${TOP - 30}" width="6" height="10" ${f('soot')}/>
      <path d="M436 ${TOP - 34} L447 ${TOP - 26} L458 ${TOP - 34}" ${st('soot', 2)}/>
      <rect x="414" y="${TOP - 32}" width="6" height="10" ${f('steel')}/><rect x="474" y="${TOP - 32}" width="6" height="10" ${f('steel')}/>
      <ellipse cx="417" cy="${TOP - 33}" rx="22" ry="5" ${f('copper')}/><ellipse cx="477" cy="${TOP - 33}" rx="22" ry="5" ${f('copper')}/>
      <rect x="566" y="${TOP - 94}" width="8" height="94" ${f('wood-dark')}/>
      <rect x="548" y="${TOP - 8}" width="44" height="8" rx="2" ${f('wood-dark')}/>
      <path d="M522 ${TOP - 96} H618" ${st('copper', 5)}/>
      <circle cx="570" cy="${TOP - 96}" r="5" ${f('gold')}/>
      <path d="M526 ${TOP - 94} L512 ${TOP - 50} M526 ${TOP - 94} L540 ${TOP - 50} M614 ${TOP - 94} L600 ${TOP - 50} M614 ${TOP - 94} L628 ${TOP - 50}" ${st('steel', 1.5)}/>
      <path d="M508 ${TOP - 50} h36 q-4 12 -18 12 q-14 0 -18 -12 Z M596 ${TOP - 50} h36 q-4 12 -18 12 q-14 0 -18 -12 Z" ${f('copper')}/>
      <rect x="498" y="${TOP - 14}" width="14" height="14" rx="2" ${f('steel')}/><rect x="501" y="${TOP - 24}" width="8" height="10" rx="2" ${f('steel')}/><rect x="516" y="${TOP - 9}" width="10" height="9" rx="2" ${f('steel')}/>`

/** Shelves of jars over the left worktop: jam, honey, pickles, flour, under checked or golden lids. */
const jars = ({ f }: Kit) => {
  let s = ''
  const fills = ['red', 'gold', 'green-light', 'house', 'red-light', 'carrot']
  for (const [y, n] of [[408, 6], [488, 5]] as const) {
    s += `<rect x="372" y="${y}" width="270" height="10" rx="2" ${f('wood')}/>
      <path d="M390 ${y + 10} v14 h12 Z M612 ${y + 10} v14 h12 Z" ${f('wood-dark')}/>`
    for (let i = 0; i < n; i++) {
      const x = 384 + i * (250 / n), h = 30 + ((i * 7) % 13), w = 30
      s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="6" ${f('snow-shade')} opacity="0.55"/>
      <rect x="${x + 3}" y="${y - h * 0.7}" width="${w - 6}" height="${h * 0.7 - 3}" rx="4" ${f(fills[(i + (y > 450 ? 3 : 0)) % fills.length])}/>
      <rect x="${x - 2}" y="${y - h - 6}" width="${w + 4}" height="8" rx="2" ${f(i % 2 ? 'gold' : 'red')}/>`
    }
  }
  return s
}

/** The cast-iron range under the flue: its top, two oven doors, the fire's window, a pot and a copper kettle. */
const range = ({ f, st }: Kit) => `
      <rect x="652" y="640" width="336" height="${FLOOR - 652}" rx="4" ${f('black')}/>
      <rect x="640" y="630" width="360" height="14" rx="3" ${f('steel')}/>
      <path d="M640 644 H1000" ${st('soot', 3)}/>
      <rect x="668" y="660" width="112" height="62" rx="4" ${st('soot', 4)}/><rect x="860" y="660" width="112" height="62" rx="4" ${st('soot', 4)}/>
      <path d="M690 668 h68 M882 668 h68" ${st('gold', 4)}/>
      <rect x="772" y="664" width="56" height="44" rx="6" ${f('flue')}/>
      <path d="M772 676 h56 M772 688 h56 M772 700 h56" ${st('soot', 2)} opacity="0.7"/>
      <rect x="664" y="${FLOOR - 12}" width="14" height="12" ${f('black')}/><rect x="962" y="${FLOOR - 12}" width="14" height="12" ${f('black')}/>
      <rect x="656" y="${FLOOR - 4}" width="328" height="6" ${f('soot')}/>
      <path d="M662 630 h52 v-30 q0 -6 -6 -6 h-40 q-6 0 -6 6 Z" ${f('copper')}/>
      <rect x="658" y="588" width="60" height="8" rx="3" ${f('soot')}/>
      <path d="M932 630 q-6 -38 26 -40 q32 2 26 40 Z" ${f('copper')}/>
      <path d="M982 612 q16 -6 22 -22" ${st('copper', 6)}/>
      <path d="M942 590 q16 -22 32 0" ${st('black', 4)}/>
      <circle cx="958" cy="586" r="4" ${f('black')}/>`

/** The frosted window on the right: night and snow outside, frost in its corners, a checked half-curtain. */
const window_ = ({ f, st }: Kit) => {
  let s = `<rect x="992" y="292" width="196" height="186" rx="4" ${f('wood')}/>
      <rect x="1004" y="304" width="172" height="162" ${f('sky-mid')}/>
      <circle cx="1040" cy="330" r="2" ${f('star')}/><circle cx="1140" cy="322" r="1.6" ${f('star')}/><circle cx="1100" cy="350" r="1.4" ${f('star')}/>
      <path d="M1004 440 Q1050 420 1090 436 Q1130 418 1176 432 V466 H1004 Z" ${f('snow-shade')}/>
      <path d="M1020 466 V430 l10 -30 l10 30 V466 Z M1146 466 V420 l12 -36 l12 36 V466 Z" ${f('pine-dark')}/>`
  // frost creeping in from the corners
  for (const [x, y, sx, sy] of [[1004, 304, 1, 1], [1176, 304, -1, 1], [1004, 466, 1, -1], [1176, 466, -1, -1]]) {
    s += `<path d="M${x} ${y} h${sx * 46} q${-sx * 20} ${sy * 8} ${-sx * 26} ${sy * 22} q${-sx * 8} ${sy * 10} ${-sx * 20} ${sy * 24} Z" ${f('snow')} opacity="0.55"/>
      <path d="M${x + sx * 6} ${y + sy * 6} l${sx * 22} ${sy * 22} M${x + sx * 16} ${y + sy * 6} l${sx * 6} ${sy * 14} M${x + sx * 6} ${y + sy * 16} l${sx * 14} ${sy * 6}" ${st('white', 1.5)} opacity="0.7"/>`
  }
  s += `<path d="M1090 304 V466 M1004 385 H1176" ${st('wood', 7)}/>
      <rect x="982" y="470" width="216" height="14" rx="3" ${f('wood-dark')}/>
      <path d="M996 292 h188 v54 q-24 10 -47 0 q-24 10 -47 0 q-24 10 -47 0 q-24 10 -47 0 Z" ${f('red')}/>
      <path d="M1007 292 v52 M1031 292 v56 M1054 292 v50 M1078 292 v54 M1101 292 v52 M1125 292 v56 M1148 292 v50 M1172 292 v54" ${st('white', 3)} opacity="0.55"/>
      <rect x="986" y="286" width="208" height="8" rx="3" ${f('wood-dark')}/>`
  return s
}

/** The biscuit tray on the right worktop, a rolling pin, a bowl. */
const biscuits = ({ f, st }: Kit) => {
  let s = `<rect x="986" y="${TOP - 8}" width="132" height="8" rx="2" ${f('steel')}/>`
  for (let i = 0; i < 6; i++) {
    const x = 998 + i * 21
    s += i % 2
      ? `<path d="M${x} ${TOP - 20} l3 6 l7 1 l-5 4 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -4 l7 -1 Z" ${f('gold')}/>`
      : `<circle cx="${x}" cy="${TOP - 14}" r="8" ${f('gold-light')}/><circle cx="${x}" cy="${TOP - 14}" r="3" ${f('red')}/>`
  }
  s += `<rect x="1130" y="${TOP - 12}" width="70" height="12" rx="6" ${f('house-shade')}/>
      <path d="M1124 ${TOP - 6} h6 M1200 ${TOP - 6} h6" ${st('wood-dark', 5)}/>
      <path d="M1206 ${TOP - 40} h46 q-2 40 -23 40 q-21 0 -23 -40 Z" ${f('white')}/>
      <path d="M1206 ${TOP - 30} h46" ${st('green', 4)}/>
      <path d="M1218 ${TOP - 40} q4 -10 10 -4 q6 -8 12 2" ${f('house')}/>`
  return s
}

/** The dresser of plates on the far left, and copper pans on a rail and a clock on the far right. */
const furniture = ({ f, st }: Kit) => {
  let s = `<rect x="120" y="270" width="230" height="250" ${f('wood')}/>
      <rect x="110" y="258" width="250" height="16" rx="3" ${f('wood-dark')}/>
      <rect x="132" y="284" width="206" height="226" ${f('wood-dark')}/>
      <path d="M132 360 H338 M132 436 H338" ${st('wood', 8)}/>`
  for (const y of [324, 400, 476]) {
    for (let x = 150; x < 330; x += 40) s += `<circle cx="${x}" cy="${y}" r="17" ${f('white')}/><circle cx="${x}" cy="${y}" r="12" ${st('red', 2)}/>`
  }
  s += `<rect x="110" y="520" width="250" height="${FLOOR - 520}" ${f('wood')}/>
      <rect x="104" y="516" width="262" height="12" rx="3" ${f('wood-dark')}/>
      <rect x="124" y="540" width="100" height="${FLOOR - 556}" rx="3" ${st('wood-dark', 3)}/><rect x="246" y="540" width="100" height="${FLOOR - 556}" rx="3" ${st('wood-dark', 3)}/>
      <circle cx="214" cy="620" r="4" ${f('gold')}/><circle cx="256" cy="620" r="4" ${f('gold')}/>`
  s += `<path d="M1260 330 H1470" ${st('black', 4)}/>`
  for (const [x, r] of [[1290, 26], [1350, 32], [1416, 22]]) {
    s += `<path d="M${x} 330 v${30 - r}" ${st('black', 2)}/>
      <rect x="${x - 4}" y="${330 + 28 - r}" width="8" height="${r + 6}" rx="3" ${f('wood-dark')}/>
      <circle cx="${x}" cy="${370 + r}" r="${r}" ${f('copper')}/><circle cx="${x}" cy="${370 + r}" r="${r - 6}" ${st('carrot', 2)} opacity="0.6"/>`
  }
  s += `<circle cx="1370" cy="200" r="38" ${f('wood-dark')}/><circle cx="1370" cy="200" r="30" ${f('house')}/>
      <path d="M1370 200 V178 M1370 200 L1386 208" ${st('black', 3)}/>
      <path d="M1370 238 V280" ${st('gold', 3)}/><circle cx="1370" cy="284" r="8" ${f('gold')}/>
      <rect x="1280" y="${TOP}" width="200" height="14" rx="2" ${f('wood')}/>
      <rect x="1286" y="${TOP + 14}" width="188" height="${FLOOR - TOP - 14}" ${f('wood-dark')}/>
      <path d="M1380 ${TOP + 20} V${FLOOR - 8}" ${st('wood', 3)}/>`
  return s
}

export function kitchen(kit: Kit) {
  const { f, st, effect, bricks, garlandLine, HALO } = kit
  // the plum wall of the chalet, in stripes as in the living room; a band of tiles behind the worktops
  let s = `<rect x="-1400" y="-900" width="4400" height="2700" ${f('wall')}/>`
  for (let x = -1400; x < 3000; x += 28) s += `<rect x="${x}" y="-900" width="9" height="${FLOOR + 900}" ${f('wall-stripe')}/>`
  s += `<rect x="-1400" y="500" width="4400" height="${TOP - 500}" ${f('house')}/>`
  for (let x = -1400; x < 3000; x += 25) s += `<path d="M${x} 500 V${TOP}" ${st('house-shade', 1.5)}/>`
  for (let y = 525; y < TOP; y += 25) s += `<path d="M-1400 ${y} H3000" ${st('house-shade', 1.5)}/>`
  s += `<path d="M-1400 500 H3000" ${st('wood-dark', 6)}/>`

  // the ceiling and its beams
  s += `<rect x="-1400" y="-900" width="4400" height="${900 + 70}" ${f('wood-dark')}/>
      <rect x="-1400" y="58" width="4400" height="24" ${f('wood')}/>
      <path d="M-1400 82 H3000" ${st('floor-line', 3)}/>`
  for (let x = -60; x < 1700; x += 220) s += `<rect x="${x}" y="82" width="34" height="22" ${f('wood')}/><path d="M${x} 104 h34" ${st('floor-line', 2)}/>`

  // the floor, in terracotta tiles
  s += `<rect x="-1400" y="${FLOOR}" width="4400" height="1100" ${f('brick')}/>`
  for (const y of [FLOOR + 28, FLOOR + 64, FLOOR + 110, FLOOR + 170]) s += `<path d="M-1400 ${y} H3000" ${st('brick-dark', 2.5)}/>`
  for (let x = -1400; x < 3000; x += 70) s += `<path d="M${x} ${FLOOR} L${800 + (x - 800) * 1.4} ${FLOOR + 170}" ${st('brick-dark', 2)}/>`

  // the chimney flue, coming down onto the range
  s += bricks(740, -260, 120, 630 + 260) + `<rect x="760" y="-260" width="80" height="${630 + 260}" fill="url(#flue)"/>`
  s += range(kit)
  // the range's fire behind its window, the kettle's steam
  for (const [colour, d, t, path] of [
    ['fire-deep', 0.8, 0, 'M800 706 C784 702 782 686 792 676 C792 686 800 688 802 680 C810 690 818 698 812 704 Z'],
    ['fire', 0.7, 0.2, 'M800 706 C790 702 790 690 796 684 C798 692 804 692 804 686 C810 694 812 702 806 705 Z'],
  ] as const) effect({ kind: 'flame', x: 800, y: 706, colour, d, t, path })
  for (let i = 0; i < 4; i++) effect({ kind: 'puff', x: 1004, y: 586, r: 6 + (i % 2) * 2, colour: 'snow', t: i * 0.9, d: 3.6, dx: 24 + i * 6 })

  // left: the worktop with the two balances, tea towels on its doors, jars on the shelves above
  s += cupboard(kit, 380, 636) + balances(kit) + towel(kit, 404, TOP + 30) + towel(kit, 540, TOP + 30) + jars(kit)
  // right: the frosted window, snow falling behind it, the biscuit tray on the worktop
  s += window_(kit) + cupboard(kit, 1004, 1260) + biscuits(kit) + towel(kit, 1160, TOP + 30)
  for (let i = 0; i < 9; i++) effect({ kind: 'fall', x: 1014 + i * 19, y: 310, h: 120, r: 1.8, colour: 'snow', t: i * 0.55, d: 4 + (i % 3) * 0.7, dx: 4 })
  s += garlandLine(990, 1190, 280, 8, 7)

  // a hanging lamp over the balances, its halo still (decision-log 2026-12-16 18:16), its light flickering (an effect)
  s += `<circle cx="520" cy="250" r="80" fill="url(#lampGlow)" ${HALO}/>
      <path d="M520 104 V226" ${st('black', 2)}/>
      <path d="M496 246 q24 -34 48 0 Z" ${f('copper')}/>`
  effect({ kind: 'bulb', x: 520, y: 250, r: 7, colour: 'gold-light', t: 0, d: 4.6 })

  s += furniture(kit)
  return s
}
