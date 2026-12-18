import type { StepContent } from './types.ts'

/** Lower case, no accents, anything but [a-z0-9] turned into one space, trimmed: « L'âtre » → « l atre », « Cœur » → « coeur ». */
export function normalize(s: string): string {
  return s
    .replace(/œ/gi, 'oe') // NFD does not split ligatures
    .replace(/æ/gi, 'ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** SHA-256 of `${scope}:${normalize(answer)}` in UTF-8, as 64 lower-case hex digits. */
export async function hashAnswer(scope: string, answer: string): Promise<string> {
  const data = new TextEncoder().encode(`${scope}:${normalize(answer)}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
}

/** True when the answer matches one of the step's fingerprints, or the rescue code when given. */
export async function checkAnswer(step: StepContent, answer: string, rescueHash?: string): Promise<boolean> {
  if (!normalize(answer)) return false
  if (step.answerHashes.includes(await hashAnswer(step.id, answer))) return true
  return rescueHash !== undefined && (await hashAnswer('rescue', answer)) === rescueHash
}

/** True only for the rescue code (the field of a puzzle without an answer field): never the puzzle's own answer. */
export async function checkRescue(answer: string, rescueHash: string): Promise<boolean> {
  return normalize(answer) !== '' && (await hashAnswer('rescue', answer)) === rescueHash
}
