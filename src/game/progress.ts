import { steps } from '../content/steps.ts'
import { KEY, rulesSeen } from './rulesSeen.ts'
import type { StepId } from './types.ts'

/** What survives a reload: the steps done, the hints seen per step, and whether the solved screen was open. */
export interface Progress {
  v: 1
  done: number
  hints: Partial<Record<StepId, number>>
  solved?: true
  /** the duel's rules were closed once: they no longer open by themselves */
  rules?: true
}

const empty = (): Progress => ({ v: 1, done: 0, hints: {} })

/** The saved progress, or an empty one when there is none, it is unreadable, or storage is refused. */
export function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const p = JSON.parse(raw)
    if (p?.v !== 1 || !Number.isInteger(p.done) || p.done < 0 || p.done > steps.length) return empty()
    const hints = p.hints && typeof p.hints === 'object' ? p.hints : {}
    return p.solved === true && p.done > 0 ? { v: 1, done: p.done, hints, solved: true } : { v: 1, done: p.done, hints }
  } catch {
    return empty()
  }
}

// A refused storage (strict private browsing) only loses the resume: the game goes on.
export function save(p: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(rulesSeen() ? { ...p, rules: true } : p))
  } catch { /* no resume */ }
}

export function clear(): void {
  try {
    localStorage.removeItem(KEY)
  } catch { /* nothing to clear */ }
}

/** ?reset=1 in the address: the progress is cleared and the parameter dropped (to replay on a phone). */
export function resetFromUrl(): void {
  const url = new URL(location.href)
  if (url.searchParams.get('reset') !== '1') return
  clear()
  url.searchParams.delete('reset')
  history.replaceState(history.state, '', url)
}
