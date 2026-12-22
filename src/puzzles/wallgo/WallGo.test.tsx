import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { t } from '../../content/texts.ts'
import { makeInitialState, type GameSnapshot, type PlayerAction } from './rules.ts'
import { getLegalActions } from './vendor/utils/ai.ts'
import { WallGo, type Opponent } from './WallGo.tsx'
import { WallGoType } from './wallGoType.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** A computer that plays its first legal action: the first free cell, then its first stone's first move. */
const firstLegal = () => vi.fn<Opponent>(async (s: GameSnapshot): Promise<PlayerAction> => getLegalActions(s)[0])

const cellName = (x: number, y: number) => t('ui.wallgo-cell', { row: y + 1, col: x + 1 })
const cell = (x: number, y: number) => screen.getByRole('button', { name: n => n === cellName(x, y) || n.startsWith(`${cellName(x, y)},`) }) as HTMLButtonElement
const status = () => screen.getByRole('status').textContent

/** Pipoune places in (3,3) and (3,5); the computer takes (0,0) and (1,0) between them; then she plays first. */
async function toPlaying(opponent = firstLegal()) {
  render(<WallGo stepId="step5" config={{}} check={vi.fn()} opponent={opponent} />)
  expect(status()).toBe(t('ui.wallgo-place'))
  fireEvent.click(cell(3, 3))
  await screen.findByText(t('ui.wallgo-place'))
  expect(cell(0, 0).getAttribute('aria-label')).toBe(`${cellName(0, 0)}, ${t('ui.wallgo-theirs')}`)
  fireEvent.click(cell(3, 5))
  await screen.findByText(t('ui.wallgo-move'))
  return opponent
}

test('placing: a touch puts Pipoune\'s stone, the computer places its two, then she plays first', async () => {
  const opponent = await toPlaying()
  expect(cell(3, 3).getAttribute('aria-label')).toBe(`${cellName(3, 3)}, ${t('ui.wallgo-mine')}`)
  expect(cell(1, 0).querySelector('.is-theirs')).not.toBeNull()
  expect(opponent).toHaveBeenCalledTimes(2)
})

test('a stone moves, then its wall is built, then the computer plays', async () => {
  const opponent = await toPlaying()
  fireEvent.click(cell(1, 1))
  expect(cell(1, 1).getAttribute('aria-pressed')).toBe('true')
  expect(cell(1, 3).className).toContain('is-legal')
  expect(cell(1, 4).className).not.toContain('is-legal')
  fireEvent.click(cell(1, 3))
  expect(status()).toBe(t('ui.wallgo-wall'))
  expect(screen.getAllByRole('button', { name: /^Mur / })).toHaveLength(4)
  fireEvent.click(screen.getByRole('button', { name: t('ui.wallgo-wall-right') }))
  expect(document.querySelector('.wallgo-wall.is-mine')).not.toBeNull()
  await screen.findByText(t('ui.wallgo-move'))
  expect(opponent).toHaveBeenCalledTimes(3)
  expect(opponent.mock.lastCall?.[0].turn).toBe('B')
  expect(document.querySelector('.wallgo-wall.is-theirs')).not.toBeNull()
})

test('a wall without moving', async () => {
  await toPlaying()
  fireEvent.click(cell(5, 5))
  expect(status()).toBe(t('ui.wallgo-move'))
  fireEvent.click(screen.getByRole('button', { name: t('ui.wallgo-wall-top') }))
  expect(document.querySelector('.wallgo-wall.is-mine')).not.toBeNull()
})

test('while the computer thinks, the board is inert and a line says so', async () => {
  render(<WallGo stepId="step5" config={{}} check={vi.fn()} opponent={() => new Promise(() => {})} />)
  fireEvent.click(cell(3, 3))
  expect(status()).toBe(t('ui.wallgo-thinking'))
  expect(screen.getAllByRole('button', { name: /^Ligne / }).every(b => (b as HTMLButtonElement).disabled)).toBe(true)
})

test('keyboard: the 49 cells are buttons, the rules open from a button', () => {
  render(<WallGo stepId="step5" config={{}} check={vi.fn()} opponent={firstLegal()} />)
  expect(screen.getAllByRole('button', { name: /^Ligne / })).toHaveLength(49)
  expect(screen.getByText(t('ui.wallgo-credits'))).toBeTruthy()
  const rules = screen.getByRole('button', { name: t('ui.wallgo-rules') })
  fireEvent.click(rules)
  expect(rules.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByText(t('ui.wallgo-rules-2'))).toBeTruthy()
})

test('the config: loseLineId is a text id or nothing', () => {
  expect(WallGoType.parse(undefined)).toEqual({})
  expect(WallGoType.parse({ loseLineId: 'devil.lose' })).toEqual({ loseLineId: 'devil.lose' })
  expect(() => WallGoType.parse({ loseLineId: 3 })).toThrow()
})

/** A finished game as the starting position: the result decides, the board does not matter here. */
const finishedGame = (result: GameSnapshot['result']): GameSnapshot => ({ ...makeInitialState(), phase: 'finished', result })
// the message's text as typed: t() puts a no-break space before ! and :, which getByText would normalise
const endLine = () => document.querySelector('.wallgo-end')?.textContent

test('a win is checked as won, and no replay is offered', () => {
  const check = vi.fn(async () => true)
  render(<WallGo stepId="step5" config={{}} check={check} opponent={firstLegal()} initial={finishedGame({ finished: true, winner: 'R', score: { R: 30, B: 19 } })} />)
  expect(check).toHaveBeenCalledExactlyOnceWith('won')
  expect(status()).toBe(t('ui.wallgo-score', { me: 30, them: 19 }))
  expect(screen.queryByRole('button', { name: t('ui.wallgo-replay') })).toBeNull()
})

test('a loss: the score, the message, and "Rejouer" starts a new game', () => {
  const check = vi.fn()
  render(<WallGo stepId="step5" config={{}} check={check} opponent={firstLegal()} initial={finishedGame({ finished: true, winner: 'B', score: { R: 12, B: 37 } })} />)
  expect(status()).toBe(t('ui.wallgo-score', { me: 12, them: 37 }))
  expect(endLine()).toBe(t('ui.wallgo-lost'))
  expect(check).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: t('ui.wallgo-replay') }))
  expect(status()).toBe(t('ui.wallgo-place'))
  expect(endLine()).toBeUndefined()
  expect(document.querySelectorAll('.wallgo-stone')).toHaveLength(4)
  expect(cell(3, 3).disabled).toBe(false)
})

test('a tie: its own message, and "Rejouer"', () => {
  render(<WallGo stepId="step5" config={{}} check={vi.fn()} opponent={firstLegal()} initial={finishedGame({ finished: true, tie: true, score: { R: 24, B: 24 } })} />)
  expect(endLine()).toBe(t('ui.wallgo-tie'))
  expect(screen.getByRole('button', { name: t('ui.wallgo-replay') })).toBeTruthy()
})

test('with loseLineId, a loss says that line instead of the message, then "Rejouer"', () => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ matches: q.includes('reduce'), media: q }) as MediaQueryList)
  render(<WallGo stepId="step5" config={{ loseLineId: 'step5.devil' }} check={vi.fn()} opponent={firstLegal()} initial={finishedGame({ finished: true, winner: 'B', score: { R: 12, B: 37 } })} />)
  expect(document.querySelector('.vn .sr-only')?.textContent).toBe(t('step5.devil'))
  expect(endLine()).toBeUndefined()
  expect(screen.queryByRole('button', { name: t('ui.wallgo-replay') })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: t('ui.next') }))
  expect(document.querySelector('.vn')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: t('ui.wallgo-replay') }))
  expect(status()).toBe(t('ui.wallgo-place'))
})

/** A worker whose first instance fails once, then answers nothing (dead); the next instances play the first legal action. */
class DyingWorker {
  static made = 0
  onmessage: ((e: { data: { action: PlayerAction } }) => void) | null = null
  onerror: ((e: { message: string }) => void) | null = null
  private readonly n = ++DyingWorker.made
  private failed = false
  postMessage(s: Omit<GameSnapshot, 'legal'> & { legal: string[] }) {
    setTimeout(() => {
      if (this.n > 1) return this.onmessage?.({ data: { action: getLegalActions({ ...s, legal: new Set(s.legal) })[0] } })
      if (!this.failed) this.onerror?.({ message: 'worker failed' })
      this.failed = true
    })
  }
  terminate() {}
}

test('a worker that fails is replaced: its next move is still played', async () => {
  DyingWorker.made = 0
  vi.stubGlobal('Worker', DyingWorker)
  try {
    render(<WallGo stepId="step5" config={{}} check={vi.fn()} />)
    // the computer places its two stones in a row: the first ask fails (a random free cell), the second goes to a new worker
    fireEvent.click(cell(3, 3))
    await screen.findByText(t('ui.wallgo-place'))
    expect(DyingWorker.made).toBe(2)
  } finally {
    vi.unstubAllGlobals()
  }
})

test('a win whose check fails leaves the screen usable: "Rejouer" is offered', async () => {
  const check = vi.fn(async (): Promise<boolean> => {
    throw new Error('no crypto')
  })
  render(<WallGo stepId="step5" config={{}} check={check} opponent={firstLegal()} initial={finishedGame({ finished: true, winner: 'R', score: { R: 30, B: 19 } })} />)
  expect(check).toHaveBeenCalledExactlyOnceWith('won')
  fireEvent.click(await screen.findByRole('button', { name: t('ui.wallgo-replay') }))
  expect(status()).toBe(t('ui.wallgo-place'))
})

test('the line above the status says Pipoune plays the red stones, her dot in their colour (design review, #7)', () => {
  const { container } = render(<WallGo stepId="step5" config={{}} check={vi.fn()} opponent={firstLegal()} />)
  const you = container.querySelector('.wallgo-you')!
  expect(you.textContent).toBe(`● ${t('ui.wallgo-you')}`)
  expect(you.nextElementSibling).toBe(screen.getByRole('status')) // just above the status, which keeps its own text
  expect(you.querySelector('.wallgo-dot')?.getAttribute('aria-hidden')).toBe('true')
  expect(status()).toBe(t('ui.wallgo-place'))
})
