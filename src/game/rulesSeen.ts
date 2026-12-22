// Apart from progress.ts, which imports the steps, hence the puzzles: the duel would close an import cycle.
export const KEY = 'christmescape.progress'

/** The duel's rules were closed once: they no longer open by themselves. In the save, kept by save(), gone with clear(). */
export function rulesSeen(): boolean {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')?.rules === true
  } catch {
    return false
  }
}

export function markRulesSeen(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY) ?? '{}'), rules: true }))
  } catch { /* they open again next time */ }
}
