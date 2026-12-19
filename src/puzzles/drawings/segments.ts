// A 7-segment display: a at the top, b and c on the right, d at the bottom, e bottom left, f top left, g in the middle.
export type Segment = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g'

export const SEGMENTS: Segment[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g']

/** The segments each digit lights. */
export const DIGITS: Record<number, string> = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
}

/** What a display whose bottom-left segment (e) is dead lights for a digit. */
export const broken = (digit: number): string => DIGITS[digit].replace('e', '')
