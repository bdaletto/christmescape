import type { PuzzleType } from '../../game/types.ts'
import { Maze } from './Maze.tsx'

// Apart from Maze.tsx, which then exports its component only (fast refresh).

/** The pipe maze of riddle 4: its prompt (the plan itself is plan.ts). */
export interface MazeConfig {
  prompt: string
}

function parse(config: unknown): MazeConfig {
  const c = config as Partial<MazeConfig> | null
  if (typeof c?.prompt !== 'string' || !c.prompt) throw new Error('maze puzzle: config needs a prompt')
  return { prompt: c.prompt }
}

export const MazePuzzleType: PuzzleType<MazeConfig> = { Component: Maze, parse }
