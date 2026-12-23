import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.tsx'
import { t } from './content/texts.ts'

// a made-up rescue code for the test, never the real one: node tools/hash-answer.mjs rescue "secours-de-test"; it also solves riddles 1 and 2, whose answers stay out of the repo
vi.mock('./content/steps.ts', async importOriginal => ({
  ...(await importOriginal<typeof import('./content/steps.ts')>()),
  rescueHash: 'd66f13867a1cc2a2f32301849a6826d5763c255a406c8899bcbb776dc71e6ef4',
}))

// no arrival in the room (game-engine-10) and no wait for The Devil's run: their timing has its own test,
// src/screens/arrival.test.tsx; real timers here made the whole suite time out under load
vi.mock('./screens/arrival.ts', () => ({ LOOK_MS: 0, TITLE_MS: 0, FLIGHT_MS: 0 }))

// images a test makes missing from design/assets/ (emptied after each test); all the others as in the repo
const missing = vi.hoisted(() => new Set<string>())
vi.mock('./game/assets.ts', async importOriginal => {
  const assets = await importOriginal<typeof import('./game/assets.ts')>()
  return { ...assets, assetUrl: (name: string) => (missing.has(name) ? undefined : assets.assetUrl(name)) }
})

// reduced motion: the dialogues show their lines whole, no typing to wait for
const media = window.matchMedia
beforeEach(() => {
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...media(q), matches: q.includes('prefers-reduced-motion') }))
})

// no vitest globals: Testing Library does not clean up by itself
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  missing.clear()
})

const KEY = 'christmescape.progress'
const saved = (done: number) => localStorage.setItem(KEY, JSON.stringify({ v: 1, done, hints: {} }))

// a first visit: Sauver Doudou, then The Devil's note, then the first puzzle
const enter = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  fireEvent.click(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
}

// a puzzle without an answer field: "J'ai un code", then the code
const rescue = async (code: string) => {
  fireEvent.click(screen.getByRole('button', { name: t('ui.rescue-open') }))
  fireEvent.change(screen.getByRole('textbox', { name: t('ui.rescue-placeholder') }), { target: { value: code } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
}

const answer = async (text: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Ta réponse' }), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
}

// step 3: 3 against 3, then 1 against 1 between two candidates; ties go to the left plate (Math.random 0)
const proveOnTheBalance = async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const put = (plate: string, ...wheels: number[]) =>
    wheels.forEach(n => {
      fireEvent.click(screen.getByRole('button', { name: `Meule ${n}` }))
      fireEvent.click(screen.getByRole('button', { name: `Plateau de ${plate}` }))
    })
  put('gauche', 1, 2, 3)
  put('droite', 4, 5, 6)
  fireEvent.click(screen.getByRole('button', { name: 'Peser' }))
  for (const n of [1, 2, 3, 4, 5, 6]) for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole('button', { name: `Meule ${n}` }))
  put('gauche', 1)
  put('droite', 2)
  fireEvent.click(screen.getByRole('button', { name: 'Peser' }))
  fireEvent.click(screen.getByRole('button', { name: 'Meule 1' }))
  fireEvent.click(screen.getByRole('button', { name: t('ui.balance-choose') }))
}

/** The maze: tries the letters until one opens Doudou's dialogue (the test does not know which is right). */
const answerMaze = async () => {
  for (const letter of ['A', 'B', 'C']) {
    fireEvent.click(screen.getByRole('button', { name: letter }))
    await waitFor(() => expect(document.querySelector('.vn') ?? screen.queryByRole('alert')).not.toBeNull())
    if (document.querySelector('.vn')) return
  }
}

/** "<name>: <text>" of a line, as the game shows it; a stage direction has no name. */
const line = (who: string | undefined, id: string) => `${who ? t(`name.${who}`) : 'narration'}: ${t(id)}`

/** Taps through the open dialogue, line by line, then "Continuer"; returns the lines heard. */
const readDialogue = async () => {
  await waitFor(() => expect(document.querySelector('.vn')).not.toBeNull())
  const heard: string[] = []
  for (;;) {
    heard.push(`${document.querySelector('.vn-name')?.textContent ?? 'narration'}: ${document.querySelector('.vn .sr-only')?.textContent}`)
    const next = screen.queryByRole('button', { name: 'Continuer' })
    if (next) {
      fireEvent.click(next)
      return heard
    }
    fireEvent.click(document.querySelector('.vn')!)
  }
}

test('App renders without error', () => {
  const { container } = render(<App />)
  expect(container).toBeTruthy()
})

test('the whole game: the balance at step 3, the maze at step 4, each solved with Doudou and Pipoune talking, then the final title', async () => {
  const { container } = render(<App />)
  enter()
  for (let n = 1; n <= 4; n++) {
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t(`step${n}.title`))
    await (n === 3 ? proveOnTheBalance() : n === 4 ? answerMaze() : answer('secours-de-test'))
    expect(await readDialogue()).toEqual([line('doudou', `step${n}.success`), line('pipoune', `step${n}.pipoune`)])
  }
  // step 5: The Devil arrives, the duel shows its title only; after it, his defeat, then Doudou and Pipoune
  expect(await readDialogue()).toEqual([line(undefined, 'step5.intro'), line('devil', 'step5.devil')])
  // her first duel: the rules open once his lines are over, and she closes them
  fireEvent.click(screen.getByRole('button', { name: t('ui.wallgo-rules-close') }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step5.title'))
  expect(screen.queryByText(t('step5.intro'))).toBeNull()
  expect(document.querySelector('.wallgo-board')).not.toBeNull()
  await rescue('secours-de-test')
  expect(container.querySelector('.boots')?.classList.contains('is-hidden')).toBe(false)
  expect(await readDialogue()).toEqual([line('devil', 'devil.defeat')])
  // The Devil runs away (his image, hidden under reduced motion by its CSS), then Doudou's boots leave the flue
  expect(await readDialogue()).toEqual([line('doudou', 'step5.success'), line('pipoune', 'step5.pipoune')])
  expect(container.querySelector('.boots')?.classList.contains('is-hidden')).toBe(true)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t('final.title'))
  expect(container.querySelectorAll('.garland .on')).toHaveLength(5)
  expect(await readDialogue()).toEqual([line(undefined, 'final.text'), line('doudou', 'final.doudou')])
})

test('the duel: The Devil sits over the board, and a reload on its solved screen plays his defeat and his run again', async () => {
  saved(4)
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(container.querySelector('.duel-stage .duel-seat')).not.toBeNull() // already seated when Pipoune comes in
  await readDialogue()
  expect(container.querySelector('.duel-stage .duel-seat')).not.toBeNull() // seated across the table, in the room
  expect(container.querySelector('.panel .duel-seat, .panel .duel-devil')).toBeNull() // and no longer in the panel
  cleanup()
  localStorage.setItem(KEY, JSON.stringify({ v: 1, done: 5, hints: {}, solved: true }))
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(document.querySelector('.duel-stage .duel-seat')).not.toBeNull() // his defeat, said seated
  expect(await readDialogue()).toEqual([line('devil', 'devil.defeat')])
  expect(document.querySelector('.duel-stage .devil-flight')).not.toBeNull() // his run leaves from his chair
  expect(document.querySelector('.duel-seat')).toBeNull() // the chair is empty
  expect(document.querySelector('.boots')?.classList.contains('is-hidden')).toBe(false) // the boots wait for his run
  expect(document.querySelector('.scene')?.classList.contains('fire-out')).toBe(false) // and the fire too
  // The Devil gone, the fire goes out while Doudou still shouts from the flue (game-engine-17)
  // both in the wait: the scene's effects run after the render that shows Doudou's line
  await waitFor(() => {
    expect(document.querySelector('.vn-name')?.textContent).toBe(t('name.doudou'))
    expect(document.querySelector('.scene')?.classList.contains('fire-out')).toBe(true)
  })
  expect(document.querySelector('.doudou-slot svg')?.getAttribute('y')).toBe('330')
  expect(await readDialogue()).toEqual([line('doudou', 'step5.success'), line('pipoune', 'step5.pipoune')])
  expect(document.querySelector('.devil-flight')).toBeNull()
  expect(document.querySelector('.boots')?.classList.contains('is-hidden')).toBe(true)
  // "Continuer" after Pipoune's line: the final screen, Doudou in the hearth
  expect(document.querySelector('.doudou-slot svg')?.getAttribute('y')).toBe('530')
  expect(document.querySelector('.scene')?.classList.contains('fire-out')).toBe(true)
})

test('a reload on the final screen: Doudou already in the hearth, the fire out', () => {
  saved(5)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t('final.title'))
  expect(document.querySelector('.doudou-slot svg')?.getAttribute('y')).toBe('530')
  expect(document.querySelector('.doudou-slot .is-falling')).toBeNull()
  expect(document.querySelector('.scene')?.classList.contains('fire-out')).toBe(true)
})

test("The Devil's arrival plays once per opening, not after a wrong answer", async () => {
  saved(4)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.queryByRole('heading', { level: 2 })).toBeNull()
  await readDialogue()
  await rescue('raclette')
  await screen.findByRole('alert', {}, { timeout: 5000 })
  expect(document.querySelector('.vn')).toBeNull()
})

test('a hint seen is saved at once, and after a reload the button gives the next one', async () => {
  const { unmount } = render(<App />)
  enter()
  fireEvent.click(screen.getByRole('button', { name: 'Demander à Mimoune' }))
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 0, hints: { step1: 1 } })
  unmount()

  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step1.title'))
  expect(document.querySelector('.vn')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Demander à Mimoune' }))
  expect(await readDialogue()).toHaveLength(1) // only the new hint: the second one
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 0, hints: { step1: 2 } })
})

test('the rescue code typed as the answer solves the step, with the same dialogue', async () => {
  saved(1)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  await answer('secours-de-test')
  expect(await readDialogue()).toEqual([line('doudou', 'step2.success'), line('pipoune', 'step2.pipoune')])
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step3.title'))
})

test('a wrong answer opens no dialogue', async () => {
  render(<App />)
  enter()
  await answer('raclette')
  await screen.findByRole('alert', {}, { timeout: 5000 })
  expect(document.querySelector('.vn')).toBeNull()
})

test('a wrong answer shows the message, keeps the value, and a right one passes', async () => {
  const { container } = render(<App />)
  enter()
  await answer('raclette')
  // the first answer check of a run is slow (SHA-256 warming up): the default 1 s failed about one run alone in two
  expect((await screen.findByRole('alert', {}, { timeout: 5000 })).textContent).toBe(t('ui.wrong'))
  const field = screen.getByRole('textbox', { name: 'Ta réponse' })
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect((field as HTMLInputElement).value).toBe('raclette')
  await answer('Secours-De-Test')
  await waitFor(() => expect(document.querySelector('.vn')).not.toBeNull())
  expect(container.querySelector('.progress-text')?.textContent).toBe(t('ui.progress', { done: 1, total: 5 }))
  // the slot and the save follow in effects, which an async update may flush after the button shows
  await waitFor(() => expect(container.querySelector('.doudou-slot')?.getAttribute('aria-label')).toBe('Doudou — étape 1'))
  // Scene passes the opaque box of the image on (game-engine-11): not the whole 1024 px square
  expect(container.querySelector('.doudou-slot svg')?.getAttribute('viewBox')).toBe('214 71 535 883')
})

test('a solved step is saved at once', async () => {
  render(<App />)
  enter()
  await answer('secours-de-test')
  await waitFor(() => expect(document.querySelector('.vn')).not.toBeNull())
  await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 1, hints: {}, solved: true }))
})

test('a reload on the solved screen resumes on its dialogue, then the next puzzle', async () => {
  const { unmount } = render(<App />)
  enter()
  await answer('secours-de-test')
  const heard = await waitFor(() => {
    expect(document.querySelector('.vn')).not.toBeNull()
    return document.querySelector('.vn .sr-only')?.textContent
  })
  await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY)!).solved).toBe(true))
  unmount()

  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  await waitFor(() => expect(document.querySelector('.vn .sr-only')?.textContent).toBe(heard))
  await readDialogue()
  expect(screen.getByRole('textbox', { name: 'Ta réponse' })).toBeTruthy()
  await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 1, hints: {} }))
})

test('after one step and a reload, the home screen resumes at the next puzzle', () => {
  saved(1)
  const { container } = render(<App />)
  expect(container.querySelector('.glass p')?.textContent).toBe(t('ui.resume'))
  expect(container.querySelector('.progress-text')?.textContent).toBe(t('ui.progress', { done: 1, total: 5 }))
  expect(container.querySelector('.doudou-slot')).toBeNull()
  expect(container.querySelector('.depth.facade')?.classList.contains('is-hidden')).toBe(true) // the resume stays in the living room
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step2.title'))
})

test('a first visit has no resume and starts before the chalet, seen from afar', () => {
  const { container } = render(<App />)
  expect(container.querySelector('.depth.facade')?.classList.contains('is-hidden')).toBe(false)
  expect(screen.getByRole('button', { name: 'Sauver Doudou' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Reprendre la mission' })).toBeNull()
})

test('after the last step and a reload, the resume leads to the final screen', async () => {
  saved(5)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t('final.title'))
  expect(await readDialogue()).toEqual([line(undefined, 'final.text'), line('doudou', 'final.doudou')])
})

test('?reset=1 clears the progress and leaves the address', () => {
  saved(3)
  history.replaceState(null, '', '/christmescape/?reset=1')
  const { container } = render(<App />)
  expect(location.search).toBe('')
  expect(container.querySelector('.depth.facade')?.classList.contains('is-hidden')).toBe(false) // back before the chalet
  expect(screen.getByRole('button', { name: 'Sauver Doudou' })).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ v: 1, done: 0, hints: {} })
})

test('a storage that throws: the game plays without resume', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new DOMException('denied', 'SecurityError') })
  }
  render(<App />)
  enter()
  await answer('secours-de-test')
  await readDialogue()
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step2.title'))
})

test('a first visit enters the living room: the note, without the slot of Doudou nor the garland, then the first puzzle', () => {
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  expect(container.querySelector('.intro-arrival p')?.textContent).toBe(t('intro.text'))
  expect(container.querySelector('.doudou-slot')).toBeNull()
  expect(container.querySelector('.garland')).toBeNull()
  expect(container.querySelector('.coffee-table .envelope')).not.toBeNull()
  fireEvent.click(screen.getByRole('button', { name: "Ouvrir l'enveloppe" }))
  expect(container.querySelector('.note-sign')?.textContent).toBe('— The Devil')
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step1.title'))
  expect(container.querySelector('.doudou-slot')).not.toBeNull()
})

test('a reload on the note, before the first puzzle, plays the entry again', () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Sauver Doudou' }))
  cleanup()
  render(<App />)
  expect(screen.getByRole('button', { name: 'Sauver Doudou' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Reprendre la mission' })).toBeNull()
})

test('the first puzzle is played in the attic, not in the living room', () => {
  const { container } = render(<App />)
  const attic = () => container.querySelector('.depth.room[data-room="attic"]')!
  expect(attic().classList.contains('is-hidden')).toBe(true)
  enter()
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(t('step1.title'))
  expect(attic().classList.contains('is-hidden')).toBe(false)
})

test('a reload after step 2 resumes in the pantry', () => {
  saved(2)
  const { container } = render(<App />)
  const pantry = () => container.querySelector('.depth.room[data-room="pantry"]')!
  expect(pantry().classList.contains('is-hidden')).toBe(true) // the welcome back stays in the living room
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(pantry().classList.contains('is-hidden')).toBe(false)
})

test('a reload on the solved screen of step 1 resumes in the attic', () => {
  localStorage.setItem(KEY, JSON.stringify({ v: 1, done: 1, hints: {}, solved: true }))
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(container.querySelector('.depth.room[data-room="attic"]')!.classList.contains('is-hidden')).toBe(false)
  expect(container.querySelector('.depth.room[data-room="kitchen"]')!.classList.contains('is-hidden')).toBe(true)
})

test('the duel of step 5 is played in its own dark room, without Doudou (game-engine-13)', () => {
  saved(4)
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  const rooms = [...container.querySelectorAll('.depth.room')]
  expect(rooms).toHaveLength(5)
  expect(rooms.filter(el => !el.classList.contains('is-hidden')).map(el => (el as HTMLElement).dataset.room)).toEqual(['duel'])
  expect(container.querySelector('.doudou-slot')).toBeNull() // no flue in this room
})

test('Doudou\'s thumbnail heads a puzzle with his image of the step, and none sits beside The Devil at the duel', async () => {
  saved(1)
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(container.querySelector('.panel-head .panel-doudou img')?.getAttribute('src')).toContain('doudou-1')
  expect(container.querySelector('.panel-head h2')?.textContent).toBe(t('step2.title'))
  cleanup()
  saved(4)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  await readDialogue()
  expect(document.querySelector('.panel h2')).not.toBeNull()
  expect(document.querySelector('.panel-doudou')).toBeNull()
})

test('a step without its image of Doudou shows no thumbnail next to the title', () => {
  missing.add('doudou-1.webp')
  saved(1)
  const { container } = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
  expect(container.querySelector('.panel h2')?.textContent).toBe(t('step2.title'))
  expect(container.querySelector('.panel-doudou')).toBeNull()
})

test('a puzzle asks ahead for the next image of Doudou, and the duel for The Devil\'s two', () => {
  const asked: string[] = []
  vi.stubGlobal('Image', class { set src(url: string) { asked.push(url) } })
  try {
    saved(1)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
    expect(asked).toEqual([expect.stringContaining('doudou-2')])
    cleanup()
    asked.length = 0
    saved(4)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre la mission' }))
    expect(asked).toEqual([expect.stringContaining('doudou-5'), expect.stringContaining('devil-assis'), expect.stringContaining('devil-fuite')])
  } finally {
    vi.unstubAllGlobals()
  }
})
