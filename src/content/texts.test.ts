import { expect, test, vi } from 'vitest'
import { t } from './texts.ts'

test('a plain text comes from docs/scenario.md', () => {
  expect(t('intro.title')).toBe('Par une froide nuit d\'hiver, le Père Noël Doudou s\'apprête à passer\u00a0!')
  expect(t('ui.start')).toBe('Sauver Doudou')
})

test('variables are replaced', () => {
  expect(t('ui.progress', { done: 1, total: 5 })).toBe('Doudou libéré\u00a0: 1 sur 5')
})

test('a variable without a value stays as is', () => {
  expect(t('ui.hint-label', {})).toBe('Mimoune te souffle (indice {n})')
  expect(t('ui.progress', { done: 1 })).toBe('Doudou libéré\u00a0: 1 sur {total}')
})

test('French non-breaking spaces inside « » and before ! ? : ;', () => {
  // spoken lines have no quotes of their own (game-engine-5 T6): Pipoune quotes The Devil's name
  const text = t('step4.pipoune')
  expect(text.startsWith('T\'inquiète pas, Doudou, je sais comment te libérer\u00a0!')).toBe(true)
  expect(text.endsWith('«\u00a0The Devil\u00a0»\u00a0!')).toBe(true)
  expect(text).not.toMatch(/ [!?:;»]|« /)
})

test('an unknown id returns the id and logs an error', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(t('nope.missing')).toBe('nope.missing')
  expect(error).toHaveBeenCalledWith('t: unknown text id nope.missing')
  error.mockRestore()
})
