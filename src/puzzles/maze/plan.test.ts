import { expect, test } from 'vitest'
import { plan, type Junction, type Letter } from './plan.ts'

type Plan = typeof plan
const letters = Object.keys(plan.links) as Letter[]
const xy = (j: Junction) => j.split(',').map(Number)
const isRoof = (pipe: number) => plan.pipes[pipe].includes('roof')
const length = ([a, b]: [Junction, Junction]) => {
  const [c1, r1] = xy(a), [c2, r2] = xy(b)
  return Math.abs(c1 - c2) + Math.abs(r1 - r2)
}

/**
 * Every way to join the given links at once: no pipe and no junction shared (a bridge is not a junction).
 * Each solution: the pipe indexes of each link, from valve to exit. Stops after `limit` solutions.
 */
function solve(p: Plan, links: Letter[], limit: number): Record<string, number[]>[] {
  const next = new Map<Junction, [Junction, number][]>()
  p.pipes.forEach(([a, b], i) => {
    next.set(a, [...(next.get(a) ?? []), [b, i]])
    next.set(b, [...(next.get(b) ?? []), [a, i]])
  })
  const ends = new Set(letters.flatMap(l => p.links[l])) // a valve or an exit of another link is never crossed
  const used = new Set<Junction>()
  const found: Record<string, number[]>[] = []
  const current: Record<string, number[]> = {}
  const link = (k: number) => {
    if (found.length >= limit) return
    if (k === links.length) return void found.push({ ...current })
    const [from, to] = p.links[links[k]]
    const pipes: number[] = []
    const walk = (j: Junction) => {
      if (found.length >= limit) return
      if (j === to) {
        current[links[k]] = [...pipes]
        return link(k + 1)
      }
      for (const [n, pipe] of next.get(j) ?? []) {
        if (used.has(n) || (ends.has(n) && n !== to)) continue
        used.add(n)
        pipes.push(pipe)
        walk(n)
        pipes.pop()
        used.delete(n)
      }
    }
    used.add(from)
    walk(from)
    used.delete(from)
  }
  link(0)
  return found
}

test('the pipes are drawable: inside the grid, straight, one or two cells long', () => {
  for (const pipe of plan.pipes) {
    if (pipe.includes('roof')) continue
    const [[c1, r1], [c2, r2]] = pipe.map(xy)
    for (const [c, r] of [[c1, r1], [c2, r2]]) expect(c >= 0 && c < plan.cols && r >= 0 && r < plan.rows).toBe(true)
    expect(c1 === c2 || r1 === r2).toBe(true)
    expect([1, 2]).toContain(length(pipe))
  }
})

test('at least 8 bridges, each crossing exactly one other pipe, with nothing joining it there', () => {
  const middles = plan.pipes.filter(p => !p.includes('roof') && length(p) === 2).map(p => {
    const [[c1, r1], [c2, r2]] = p.map(xy)
    return `${(c1 + c2) / 2},${(r1 + r2) / 2}`
  })
  const counts = new Map<string, number>()
  for (const m of middles) counts.set(m, (counts.get(m) ?? 0) + 1)
  expect(counts.size).toBeGreaterThanOrEqual(8)
  for (const n of counts.values()) expect(n).toBe(2)
  const junctions = new Set(plan.pipes.flat())
  for (const m of counts.keys()) expect(junctions.has(m)).toBe(false)
})

test('exactly one solution, and exactly one of its links goes over the roof', () => {
  const solutions = solve(plan, letters, 2)
  expect(solutions).toHaveLength(1)
  const overRoof = letters.filter(l => solutions[0][l].some(isRoof))
  expect(overRoof).toHaveLength(1)
})

test('without the roof, no solution', () => {
  const noRoof = { ...plan, pipes: plan.pipes.filter(p => !p.includes('roof')) }
  expect(solve(noRoof, letters, 1)).toHaveLength(0)
})

test('no link is forced at the start: each one alone has at least 10 ways, over the roof and not', () => {
  for (const l of letters) {
    const ways = solve(plan, [l], 1000).map(s => s[l])
    expect(ways.length).toBeGreaterThanOrEqual(10)
    expect(ways.some(w => w.some(isRoof))).toBe(true)
    expect(ways.some(w => !w.some(isRoof))).toBe(true)
  }
})

test('in the solution, every link takes a bridge, and links cross at 4 bridges at least', () => {
  const [solution] = solve(plan, letters, 1)
  const owner = new Map<number, Letter>()
  for (const l of letters) for (const pipe of solution[l]) owner.set(pipe, l)
  // the colours on each bridge's middle point
  const atMiddle = new Map<string, Letter[]>()
  plan.pipes.forEach((p, i) => {
    const l = owner.get(i)
    if (p.includes('roof') || length(p) !== 2 || !l) return
    const [[c1, r1], [c2, r2]] = p.map(xy)
    const m = `${(c1 + c2) / 2},${(r1 + r2) / 2}`
    atMiddle.set(m, [...(atMiddle.get(m) ?? []), l])
  })
  expect(new Set([...atMiddle.values()].flat()).size).toBe(letters.length)
  expect([...atMiddle.values()].filter(ls => new Set(ls).size === 2).length).toBeGreaterThanOrEqual(4)
})

test('in the solution, each link takes detours: at least 6 pipes more than its shortest way', () => {
  const [solution] = solve(plan, letters, 1)
  const ends = new Set(letters.flatMap(l => plan.links[l]))
  for (const l of letters) {
    const [from, to] = plan.links[l]
    // breadth-first: the fewest pipes from valve to exit, other ends blocked
    const dist = new Map<Junction, number>([[from, 0]])
    const queue = [from]
    while (queue.length && !dist.has(to)) {
      const j = queue.shift()!
      for (const [a, b] of plan.pipes) {
        const n = a === j ? b : b === j ? a : undefined
        if (n === undefined || dist.has(n) || (ends.has(n) && n !== to)) continue
        dist.set(n, dist.get(j)! + 1)
        queue.push(n)
      }
    }
    expect(solution[l].length).toBeGreaterThanOrEqual(dist.get(to)! + 6)
  }
})
