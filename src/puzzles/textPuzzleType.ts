import type { PuzzleType } from '../game/types.ts'
import { TextPuzzle } from './TextPuzzle.tsx'

// Apart from TextPuzzle.tsx, which then exports its component only (fast refresh).

/** A typed-answer puzzle: a prompt, an optional image (a file name in design/assets/). */
export interface TextConfig {
  prompt: string
  image?: string
}

function parse(config: unknown): TextConfig {
  const c = config as Partial<TextConfig> | null
  if (typeof c?.prompt !== 'string' || !c.prompt) throw new Error('text puzzle: config needs a prompt')
  if (c.image !== undefined && typeof c.image !== 'string') throw new Error('text puzzle: image must be a file name')
  return { prompt: c.prompt, image: c.image }
}

export const TextPuzzleType: PuzzleType<TextConfig> = { Component: TextPuzzle, parse }
