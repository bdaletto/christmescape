import type { PuzzleType } from '../game/types.ts'
import { drawings, type DrawingKey } from './drawings/index.ts'
import { TextPuzzle } from './TextPuzzle.tsx'

// Apart from TextPuzzle.tsx, which then exports its component only (fast refresh).

/** A typed-answer puzzle: a prompt, an optional image (a file name in design/assets/), an optional drawing (a key of drawings). */
export interface TextConfig {
  prompt: string
  /** the final question, in bold on its own line */
  question?: string
  image?: string
  drawing?: DrawingKey
}

function parse(config: unknown): TextConfig {
  const c = config as Partial<TextConfig> | null
  if (typeof c?.prompt !== 'string' || !c.prompt) throw new Error('text puzzle: config needs a prompt')
  if (c.image !== undefined && typeof c.image !== 'string') throw new Error('text puzzle: image must be a file name')
  if (c.drawing !== undefined && !Object.hasOwn(drawings, c.drawing)) throw new Error(`text puzzle: unknown drawing ${String(c.drawing)}`)
  if (c.question !== undefined && (typeof c.question !== 'string' || !c.question)) throw new Error('text puzzle: question must be a text')
  return { prompt: c.prompt, question: c.question, image: c.image, drawing: c.drawing }
}

export const TextPuzzleType: PuzzleType<TextConfig> = { Component: TextPuzzle, parse }
