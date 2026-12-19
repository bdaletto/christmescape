/*! Rewritten from Wall Go, https://github.com/schaoss/wall-go/blob/e4858fb/src/agents/AIWorker.ts — (c) 2025 Gary Chu, MIT License (vendor/LICENSE) */
import { MinimaxAI } from './vendor/ai/minimax-ai.ts'
import type { GameSnapshot } from './vendor/lib/types.ts'
import { getBestPlacement } from './vendor/utils/ai.ts'

/** The computer's time to think, per move (decision-log 2026-12-19 17:04): 2 to 3 s measured on a PC. */
const THINK_MS = 2000

/** The 'hard' level of the original: MinimaxAI(6), deepened step by step until THINK_MS runs out. */
self.onmessage = (event: MessageEvent<Omit<GameSnapshot, 'legal'> & { legal: string[] }>) => {
  const state: GameSnapshot = { ...event.data, legal: new Set(event.data.legal) }
  try {
    if (state.phase === 'placing') return self.postMessage({ action: getBestPlacement(state) })
    const ai = new MinimaxAI(6)
    ai.timeLimit = THINK_MS
    self.postMessage({ action: ai.getBestMove(state) })
  } catch (error) {
    self.postMessage({ error: String(error) })
  }
}
