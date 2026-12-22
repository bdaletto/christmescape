/* ChristmEscape: the room of the duel (game-engine-13), the living room with the lights out, drawn over it in its coordinates.
   A striped wall in deep shadow and a dark floor; on the right the hearth and its fire, the living room's flames held
   still (no flue: Doudou is not in this frame). The lamp, The Devil and the table are on the screen, over this room
   (.duel-stage in game.css), so that the board always lands on the table. Still decor, no effect. */
import type { Kit } from '../scene.ts'

const FLOOR = 740
/** The hearth's centre: right of the table on a computer, behind The Devil on a phone (CAMERAS.duel). */
export const DUEL_HEARTH = 1420

export function duel({ f, st, bricks, HALO }: Kit) {
  const x = DUEL_HEARTH
  // the striped wall, then the night over it; the floor
  let s = `<rect x="-1400" y="-900" width="4400" height="${FLOOR + 900}" ${f('wall')}/>`
  for (let xx = -1400; xx < 3000; xx += 92) s += `<rect x="${xx}" y="-900" width="46" height="${FLOOR + 900}" ${f('wall-stripe')}/>`
  s += `<rect x="-1400" y="-900" width="4400" height="${FLOOR + 900}" ${f('black')} opacity="0.8"/>
      <rect x="-1400" y="${FLOOR}" width="4400" height="1100" ${f('floor')}/>
      <rect x="-1400" y="${FLOOR}" width="4400" height="1100" ${f('black')} opacity="0.72"/>
      <path d="M-1400 ${FLOOR} H3000" ${st('floor-line', 4)}/>`
  // the hearth: its glow on the wall, the chimney breast and mantel, the firebox, the logs and the fire, held still
  s += `<ellipse cx="${x}" cy="${FLOOR - 70}" rx="360" ry="230" fill="url(#fireGlow)" ${HALO}/>`
  s += bricks(x - 150, 420, 300, FLOOR - 420) + `
      <rect x="${x - 150}" y="420" width="300" height="${FLOOR - 420}" ${f('black')} opacity="0.45"/>
      <rect x="${x - 170}" y="404" width="340" height="20" rx="3" ${f('wood')}/>
      <rect x="${x - 170}" y="420" width="340" height="6" ${f('wood-dark')}/>
      <path d="M${x - 100} ${FLOOR} V560 Q${x} 500 ${x + 100} 560 V${FLOOR} Z" ${f('black')}/>
      <ellipse cx="${x}" cy="${FLOOR - 50}" rx="150" ry="95" fill="url(#fireGlow)" ${HALO}/>
      <ellipse cx="${x}" cy="${FLOOR - 14}" rx="70" ry="10" ${f('wood-dark')}/>
      <rect x="${x - 54}" y="${FLOOR - 26}" width="108" height="16" rx="8" ${f('wood')} transform="rotate(-8 ${x} ${FLOOR - 18})"/>
      <rect x="${x - 54}" y="${FLOOR - 26}" width="108" height="16" rx="8" ${f('wood-dark')} transform="rotate(9 ${x} ${FLOOR - 18})"/>
      <rect x="${x - 130}" y="${FLOOR - 4}" width="260" height="12" rx="2" ${f('stone')}/>`
  // the living room's three flames (scene.ts), 1.4 times as big, around the hearth's centre
  const flame = (colour: string, d: string) => `<path d="${d}" ${f(colour)} transform="translate(${x} ${FLOOR - 22}) scale(1.4) translate(-800 -628)"/>`
  s += flame('fire-deep', 'M800 628 C770 620 772 588 790 572 C788 590 800 592 802 578 C812 594 832 606 824 622 C820 630 808 632 800 628Z')
  s += flame('fire', 'M800 628 C782 622 784 598 796 586 C796 600 806 602 806 590 C816 604 822 616 814 624 C810 630 804 630 800 628Z')
  s += flame('fire-hot', 'M800 628 C790 624 792 610 798 602 C800 610 806 610 806 604 C812 612 812 622 806 626Z')
  return s
}
