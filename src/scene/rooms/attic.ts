/* ChristmEscape: the attic, room of puzzle 1 (game-engine-8), drawn over the living room in its coordinates.
   Under the pitched roof: the rafters, a tie beam with an old garland, a snowy skylight, the chimney flue through the middle
   (Doudou's slot falls in it), the little train on its wooden bridge on the left, trunks and Christmas boxes on the right,
   old toys further out. Still decor; the garland's lights, the lamp and the snow behind the skylight are canvas effects. */
import type { Kit } from '../scene.ts'

const RIDGE = -140, SLOPE = 0.924 // the roof's ridge above the flue, and its fall per unit sideways
const top = (x: number) => RIDGE + Math.abs(800 - x) * SLOPE // the underside of the roof above x
const FLOOR = 712

/** The little train on its trestle bridge (puzzle 1's decor): a locomotive and two wagons. */
const train = ({ f, st }: Kit) => {
  let s = ''
  // the trestle: posts, cross braces, the deck and its rail
  const posts = [400, 456, 512, 568, 624]
  posts.forEach((x, i) => {
    s += `<rect x="${x}" y="606" width="6" height="${FLOOR - 606}" ${f('wood-dark')}/>`
    if (i) s += `<path d="M${posts[i - 1] + 6} 612 L${x} ${FLOOR - 8} M${posts[i - 1] + 6} ${FLOOR - 8} L${x} 612" ${st('wood', 2.5)}/>`
  })
  s += `<rect x="388" y="594" width="254" height="14" rx="2" ${f('wood')}/>
      <path d="M388 608 H642" ${st('wood-dark', 2)}/>`
  for (let x = 392; x < 640; x += 12) s += `<rect x="${x}" y="588" width="7" height="6" ${f('wood-dark')}/>`
  s += `<path d="M388 588 H642" ${st('black', 2.5)}/>`
  // two wagons: one with gifts, one with a small fir
  s += `<rect x="410" y="566" width="50" height="18" rx="2" ${f('gold')}/>
      <path d="M435 536 L450 564 H420 Z" ${f('pine-light')}/><rect x="432" y="560" width="6" height="6" ${f('wood-dark')}/>
      <rect x="472" y="564" width="58" height="20" rx="2" ${f('green')}/>
      <path d="M472 570 H530" ${st('gold', 2)}/>`
  s += `<rect x="478" y="548" width="20" height="16" ${f('red')}/><rect x="486" y="548" width="4" height="16" ${f('gold')}/>
      <rect x="502" y="552" width="16" height="12" ${f('white')}/><rect x="508" y="552" width="4" height="12" ${f('red')}/>`
  for (const x of [420, 450, 482, 520]) s += `<circle cx="${x}" cy="586" r="6" ${f('black')}/><circle cx="${x}" cy="586" r="2" ${f('gold')}/>`
  s += `<path d="M460 578 H472 M530 578 H544" ${st('black', 3)}/>`
  // the locomotive: boiler, cabin, chimney, cow-catcher, wheels, lamp
  s += `<rect x="544" y="560" width="50" height="24" rx="8" ${f('red')}/>
      <path d="M552 560 V584 M566 560 V584" ${st('gold', 2)}/>
      <rect x="588" y="542" width="34" height="42" rx="2" ${f('roof-dark')}/>
      <rect x="595" y="549" width="20" height="14" rx="2" ${f('window')}/>
      <rect x="584" y="536" width="42" height="8" rx="2" ${f('black')}/>
      <path d="M552 560 V540 h-4 v-6 h20 v6 h-4 V560 Z" ${f('black')}/>
      <path d="M544 572 L532 586 H546 Z" ${f('black')}/>
      <circle cx="546" cy="566" r="3.5" ${f('window')}/>`
  for (const [x, r] of [[556, 7], [578, 7], [604, 9]] as const) s += `<circle cx="${x}" cy="${588 - r + 6}" r="${r}" ${f('black')}/><circle cx="${x}" cy="${588 - r + 6}" r="2.5" ${f('gold')}/>`
  return s + `<path d="M556 ${587} H604" ${st('gold', 2)}/>`
}

/** An old rocking horse and a drum, on the far left. */
const toys = ({ f, st }: Kit) => `
      <path d="M150 706 Q230 728 310 706" ${st('wood-dark', 7)}/>
      <path d="M182 708 L196 660 M276 708 L262 660 M200 710 L208 662 M258 710 L250 662" ${st('wood', 6)}/>
      <ellipse cx="230" cy="650" rx="50" ry="22" ${f('wood')}/>
      <path d="M266 640 Q284 600 300 592 Q316 592 318 606 Q312 618 296 620 L286 652 Z" ${f('wood')}/>
      <path d="M268 640 Q280 604 298 590 Q290 612 286 640 Z" ${f('black')}/>
      <circle cx="304" cy="602" r="2.5" ${f('black')}/>
      <path d="M182 648 Q166 660 170 690" ${st('black', 5)}/>
      <path d="M210 632 h36 v12 q-18 8 -36 0 Z" ${f('red')}/>
      <rect x="318" y="660" width="54" height="50" rx="4" ${f('red')}/>
      <ellipse cx="345" cy="660" rx="27" ry="7" ${f('house')}/>
      <ellipse cx="345" cy="660" rx="27" ry="7" ${st('gold', 2)}/>
      <path d="M318 670 L327 700 L336 670 L345 700 L354 670 L363 700 L372 670" ${st('gold', 2.5)}/>
      <path d="M332 652 L360 626 M352 654 L380 634" ${st('wood', 4)}/>
      <circle cx="384" cy="700" r="12" ${f('green-light')}/><path d="M372 700 H396" ${st('white', 3)}/>`

/** Two trunks, one on the other, and Christmas boxes with tinsel and baubles spilling out, on the right. */
const trunks = ({ f, st }: Kit) => {
  let s = `<rect x="970" y="632" width="180" height="${FLOOR - 632}" rx="4" ${f('wood')}/>
      <rect x="964" y="622" width="192" height="16" rx="3" ${f('wood-dark')}/>
      <rect x="996" y="622" width="10" height="${FLOOR - 622}" ${f('black')} opacity="0.7"/><rect x="1114" y="622" width="10" height="${FLOOR - 622}" ${f('black')} opacity="0.7"/>
      <rect x="1052" y="640" width="16" height="20" rx="2" ${f('gold')}/>
      <path d="M970 676 H1150" ${st('wood-dark', 2)}/>
      <rect x="990" y="582" width="130" height="40" rx="3" ${f('red')}/>
      <rect x="984" y="572" width="142" height="13" rx="4" ${f('roof-dark')}/>
      <path d="M1012 572 V622 M1098 572 V622" ${st('gold', 4)}/>
      <rect x="1049" y="590" width="12" height="14" rx="2" ${f('gold')}/>`
  // a box with its flaps open, tinsel and baubles spilling over its edge
  s += `<rect x="1168" y="636" width="104" height="${FLOOR - 636}" ${f('cardboard')}/>
      <path d="M1168 636 L1150 612 L1176 618 Z M1272 636 L1292 610 L1264 618 Z" ${f('cardboard-dark')}/>
      <path d="M1168 650 H1272" ${st('cardboard-dark', 2)}/>
      <path d="M1176 640 Q1196 616 1218 636 Q1240 618 1262 640 Q1270 664 1256 690" ${st('pine-light', 9)}/>
      <path d="M1176 640 Q1196 616 1218 636 Q1240 618 1262 640 Q1270 664 1256 690" ${st('gold-light', 2)} stroke-dasharray="3 6"/>`
  for (const [x, y, c] of [[1196, 628, 'red'], [1230, 632, 'gold'], [1250, 626, 'green-light'], [1262, 676, 'red-light']] as const) {
    s += `<circle cx="${x}" cy="${y}" r="9" ${f(c)}/><rect x="${x - 3}" y="${y - 13}" width="6" height="5" ${f('gold')}/>`
  }
  // a stack of closed boxes against the knee wall, a star peeking out of the top one
  s += `<rect x="1300" y="626" width="120" height="${FLOOR - 626}" ${f('cardboard-dark')}/>
      <rect x="1310" y="556" width="100" height="70" ${f('cardboard')}/>
      <rect x="1322" y="500" width="78" height="56" ${f('cardboard-dark')}/>
      <path d="M1300 668 H1420 M1360 626 V712 M1310 590 H1410 M1322 528 H1400" ${st('wood-dark', 2)} opacity="0.6"/>
      <path d="M1352 500 L1358 484 L1374 482 L1362 472 L1366 456 L1352 466 L1338 456 L1342 472 L1330 482 L1346 484 Z" ${f('gold')}/>`
  return s
}

export function attic(kit: Kit) {
  const { f, st, effect, bricks, garlandLine, HALO } = kit
  // the sloped ceiling everywhere behind, in planks along the slopes
  let s = `<rect x="-1400" y="-900" width="4400" height="2700" ${f('wood-dark')}/>`
  for (let i = 1; i < 14; i++) {
    const c = RIDGE - i * 46
    s += `<path d="M800 ${c} L-400 ${c + 1200 * SLOPE} M800 ${c} L2000 ${c + 1200 * SLOPE}" ${st('floor-line', 3)} opacity="0.7"/>`
  }
  // the knee walls on both sides, and the gable wall at the back, in dark planks
  s += `<rect x="-1400" y="470" width="1540" height="260" ${f('attic')}/><rect x="1460" y="470" width="1540" height="260" ${f('attic')}/>
      <path d="M140 ${FLOOR} V470 L800 ${RIDGE} L1460 470 V${FLOOR} Z" ${f('attic')}/>`
  for (let x = 176; x < 1440; x += 36) {
    s += `<path d="M${x} ${top(x).toFixed(0)} V${FLOOR}" ${st('black', 2)} opacity="0.35"/>`
  }
  for (const [x, y] of [[230, 560], [410, 380], [1130, 520], [1270, 420], [950, 250]]) s += `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" ${f('wood-dark')}/>`

  // the skylight in the left slope, under the snow, night behind it; flakes fall past its glass (effects)
  s += `<g transform="rotate(-42.7 460 110)">
      <circle cx="460" cy="110" r="80" fill="url(#lampGlow)" opacity="0.25"/>
      <rect x="396" y="72" width="128" height="76" rx="4" ${f('wood')}/>
      <rect x="406" y="82" width="108" height="56" ${f('sky-mid')}/>
      <circle cx="430" cy="96" r="1.8" ${f('star')}/><circle cx="488" cy="92" r="1.4" ${f('star')}/><circle cx="470" cy="112" r="1.6" ${f('star')}/>
      <path d="M406 138 Q430 124 452 132 Q478 120 514 130 V138 Z" ${f('snow')}/>
      <path d="M406 82 H514 V90 Q470 98 406 88 Z" ${f('snow-shade')}/>
      <path d="M460 82 V138" ${st('wood', 4)}/>
    </g>`
  for (let i = 0; i < 7; i++) effect({ kind: 'fall', x: 440 + i * 7, y: 88, h: 42, r: 1.6, colour: 'snow', t: i * 0.7, d: 3 + (i % 3) * 0.6, dx: 3 })

  // the tie beam across the roof, then the rafters over its ends, the posts of the knee walls
  s += `<rect x="340" y="236" width="920" height="26" ${f('wood')}/>
      <path d="M340 262 H1260" ${st('floor-line', 3)}/>
      <path d="M340 242 H1260" ${st('house-shade', 1.5)} opacity="0.25"/>`
  for (const side of [-1, 1]) {
    const x = 800 + side * 670
    s += `<path d="M800 ${RIDGE - 10} L${x} ${top(x) - 10}" ${st('wood-dark', 44)}/>
      <path d="M800 ${RIDGE - 10} L${x} ${top(x) - 10}" ${st('wood', 32)}/>
      <rect x="${x - 14}" y="${top(x) - 10}" width="28" height="${FLOOR - top(x) + 10}" ${f('wood')}/>
      <path d="M${x - 14} ${top(x) - 10} V${FLOOR}" ${st('wood-dark', 3)}/>`
    // a brace under the beam's end, and a cobweb in the corner
    const bx = 800 + side * 390
    s += `<path d="M${bx} 262 L${bx + side * 70} ${top(bx + side * 70) + 8}" ${st('wood', 12)}/>
      <path d="M${bx} 264 q${side * 30} 4 ${side * 46} 34 M${bx} 264 q${side * 16} 22 ${side * 20} 50 M${bx + side * 10} 270 q${side * 18} 2 ${side * 26} 22 M${bx + side * 5} 286 q${side * 14} 0 ${side * 26} 6" ${st('snow-shade', 1)} opacity="0.4"/>`
  }

  // the floor, its boards and its skirting
  s += `<rect x="-1400" y="${FLOOR}" width="4400" height="1100" ${f('floor')}/>`
  for (const [y, w] of [[FLOOR + 24, 2], [FLOOR + 54, 2], [FLOOR + 92, 2.5], [FLOOR + 140, 3]]) s += `<path d="M-1400 ${y} H3000" ${st('floor-line', w)}/>`
  for (let x = -40, i = 0; x < 1700; x += 96, i++) s += `<path d="M${x + (i % 2) * 48} ${FLOOR} V${FLOOR + 24} M${x + 30} ${FLOOR + 24} V${FLOOR + 54} M${x + 70} ${FLOOR + 54} V${FLOOR + 92}" ${st('floor-line', 2)}/>`
  s += `<rect x="140" y="${FLOOR - 6}" width="1320" height="8" ${f('wood-dark')}/>`

  // the chimney flue, through the floor and the roof, cut open where Doudou is stuck, on its hearth stone
  s += bricks(740, -260, 120, FLOOR + 260) + `<rect x="760" y="-260" width="80" height="${FLOOR + 260}" fill="url(#flue)"/>
      <rect x="724" y="${FLOOR - 8}" width="152" height="14" rx="2" ${f('stone')}/>`

  // an old garland on the beam, lit on both sides of the flue; a wreath on a nail; an old frame
  s += garlandLine(360, 736, 264, 12, 8) + garlandLine(864, 1240, 264, 12, 8)
  s += `<circle cx="540" cy="430" r="26" ${st('pine-light', 12)}/>
      <circle cx="540" cy="430" r="26" ${st('pine', 3)} stroke-dasharray="4 6"/>
      <path d="M540 404 l-12 -6 v12 Z M540 404 l12 -6 v12 Z" ${f('red')}/>
      <circle cx="528" cy="446" r="3.5" ${f('red-light')}/><circle cx="556" cy="440" r="3.5" ${f('red-light')}/><circle cx="540" cy="456" r="3.5" ${f('gold')}/>
      <rect x="1020" y="372" width="74" height="58" rx="3" ${f('gold')} transform="rotate(4 1057 401)"/>
      <rect x="1028" y="380" width="58" height="42" ${f('sky-mid')} transform="rotate(4 1057 401)"/>
      <path d="M1046 416 L1057 388 L1068 416 Z" ${f('pine')} transform="rotate(4 1057 401)"/>`

  // the bulb hanging from the beam, its halo still (decision-log 2026-12-16 18:16), its light flickering (an effect)
  s += `<circle cx="1110" cy="330" r="70" fill="url(#lampGlow)" ${HALO}/>
      <path d="M1110 262 V312" ${st('black', 2)}/>
      <path d="M1096 312 h28 l8 12 h-44 Z" ${f('black')}/>`
  effect({ kind: 'bulb', x: 1110, y: 330, r: 7, colour: 'gold-light', t: 0, d: 5 })

  s += train(kit) + toys(kit) + trunks(kit)
  return s
}
