import { expect, test } from 'vitest'
import { lineStyle } from './dialogues.ts'
import texts from './texts.json'

const steps = [1, 2, 3, 4, 5]
// every line the game speaks; `hint` has no text of its own (the hint comes from the step)
const lines = [
  ...steps.map(n => `step${n}.success`),
  ...steps.map(n => `step${n}.pipoune`),
  'step5.intro',
  'step5.devil',
  'devil.defeat',
  'devil.win',
  'final.text',
  'final.doudou',
  'final.pipoune',
  'hint',
]

test('step1.success: Doudou, sheepish, in front of Pipoune, amused', () => {
  expect(lineStyle('step1.success')).toEqual({ speaker: 'doudou', emotion: 'penaud', listener: 'pipoune', listenerEmotion: 'amusee' })
})

test('every line of the game has a text and a style', () => {
  for (const id of lines) {
    if (id !== 'hint') expect(texts, id).toHaveProperty([id])
    expect(() => lineStyle(id), id).not.toThrow()
  }
})

test('a stage direction is told by no one', () => {
  expect(lineStyle('step5.intro')).toEqual({ speaker: 'narration' })
  expect(lineStyle('final.text')).toEqual({ speaker: 'narration' })
  expect(lineStyle('step5.devil')).toMatchObject({ speaker: 'devil', listener: 'pipoune' })
})

test('a line without a style throws', () => {
  expect(() => lineStyle('nope')).toThrow('no dialogue style for nope')
})

test('the new interface texts are in the scenario', () => {
  for (const id of ['name.doudou', 'name.pipoune', 'name.mimoune', 'name.devil', 'ui.hint-again', 'ui.hint-none']) {
    expect(texts, id).toHaveProperty([id])
  }
})
