// The drawn silhouettes of design/mockups/ui.js, shown while a character's image is not in the repo.
// BUST, SANTA and DEVIL's outline take the fill of their CSS (.portrait svg); CAT and the DEVIL's suit carry theirs.
import type { Who } from '../content/dialogues.ts'

/** Mimoune, the black cat (her badge and her portrait). */
export const Cat = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M18 30 L24 4 L44 22 Q50 20 56 22 L76 4 L82 30 Q92 44 88 62 Q82 90 50 92 Q18 90 12 62 Q8 44 18 30Z" style={{ fill: 'var(--decor-black, black)' }} />
    <ellipse cx="36" cy="52" rx="7" ry="8" style={{ fill: 'var(--decor-cat-eye, gold)' }} />
    <ellipse cx="64" cy="52" rx="7" ry="8" style={{ fill: 'var(--decor-cat-eye, gold)' }} />
    <ellipse cx="36" cy="53" rx="2.4" ry="6" style={{ fill: 'var(--decor-black, black)' }} />
    <ellipse cx="64" cy="53" rx="2.4" ry="6" style={{ fill: 'var(--decor-black, black)' }} />
    <path d="M45 66 Q50 70 55 66" style={{ fill: 'none', stroke: 'var(--decor-red-light, red)', strokeWidth: 3, strokeLinecap: 'round' }} />
  </svg>
)

/** Pipoune: a plain bust. */
export const Bust = () => (
  <svg viewBox="0 0 100 120" aria-hidden="true">
    <circle cx="50" cy="38" r="24" />
    <path d="M8 120 Q10 74 50 70 Q90 74 92 120Z" />
  </svg>
)

/** Doudou: a bust with a Santa hat and a beard. */
export const Santa = () => (
  <svg viewBox="0 0 100 120" aria-hidden="true">
    <path d="M24 34 Q30 6 62 10 Q84 14 86 40 Z" />
    <circle cx="88" cy="40" r="7" />
    <circle cx="50" cy="44" r="22" />
    <path d="M28 52 Q50 92 72 52 Q72 70 50 78 Q28 70 28 52Z" />
    <path d="M4 120 Q8 76 50 74 Q92 76 96 120Z" />
  </svg>
)

/** The Devil: the bust of BUST in a dark suit, the face hidden by a plain mask with two slanted slits (drawn here, copied from nowhere). */
export const Devil = () => (
  <svg viewBox="0 0 100 120" aria-hidden="true">
    <circle cx="50" cy="38" r="24" />
    <path d="M8 120 Q10 74 50 70 Q90 74 92 120Z" style={{ fill: 'var(--decor-black, black)' }} />
    <path d="M40 71 L50 96 L60 71 Q50 74 40 71Z" style={{ fill: 'var(--decor-white, white)' }} />
    <path d="M47 76 L53 76 L55 100 L50 106 L45 100Z" style={{ fill: 'var(--decor-red, red)' }} />
    <path d="M30 32 Q30 14 50 14 Q70 14 70 32 Q70 54 50 62 Q30 54 30 32Z" style={{ fill: 'var(--decor-white, white)' }} />
    <path d="M35 32 L46 36 L44 39 L36 36Z" style={{ fill: 'var(--decor-black, black)' }} />
    <path d="M65 32 L54 36 L56 39 L64 36Z" style={{ fill: 'var(--decor-black, black)' }} />
    <path d="M44 50 Q50 47 56 50" style={{ fill: 'none', stroke: 'var(--decor-black, black)', strokeWidth: 2, strokeLinecap: 'round' }} />
  </svg>
)

/** The silhouette of a character. */
export function Silhouette({ who }: { who: Who }) {
  const Drawn = { doudou: Santa, pipoune: Bust, mimoune: Cat, devil: Devil }[who]
  return <Drawn />
}
