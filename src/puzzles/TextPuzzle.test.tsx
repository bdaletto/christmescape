import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { steps } from '../content/steps.ts'
import { TextPuzzle } from './TextPuzzle.tsx'
import { TextPuzzleType } from './textPuzzleType.ts'

afterEach(cleanup)

const setup = (check: (c: string) => Promise<boolean>) => {
  render(<TextPuzzle stepId="step1" config={{ prompt: 'Énoncé' }} check={check} />)
  return {
    field: screen.getByRole('textbox', { name: t('ui.answer-placeholder') }) as HTMLInputElement,
    submit: screen.getByRole('button', { name: t('ui.submit') }) as HTMLButtonElement,
  }
}

test('Valider is inactive while the answer is empty or only punctuation', () => {
  const { field, submit } = setup(vi.fn())
  expect(submit.disabled).toBe(true)
  fireEvent.change(field, { target: { value: ' !? ' } })
  expect(submit.disabled).toBe(true)
  fireEvent.change(field, { target: { value: 'a' } })
  expect(submit.disabled).toBe(false)
  expect(field.getAttribute('autocomplete')).toBe('off')
  expect(field.getAttribute('enterkeyhint')).toBe('done')
})

test('a wrong answer marks the field, keeps the value, and typing clears the error', async () => {
  const { field, submit } = setup(vi.fn().mockResolvedValue(false))
  fireEvent.change(field, { target: { value: 'raclette' } })
  fireEvent.click(submit)
  expect((await screen.findByRole('alert')).textContent).toBe(t('ui.wrong'))
  expect(field.className).toBe('field is-error')
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect(field.value).toBe('raclette')
  fireEvent.change(field, { target: { value: 'raclett' } })
  expect(screen.queryByRole('alert')).toBeNull()
  expect(field.className).toBe('field')
})

test('the help says why Valider is inactive, while the answer is empty', () => {
  const { field, submit } = setup(vi.fn())
  const help = screen.getByText(t('ui.answer-help'))
  expect(submit.getAttribute('aria-describedby')).toBe(help.id)
  fireEvent.change(field, { target: { value: 'a' } })
  expect(screen.queryByText(t('ui.answer-help'))).toBeNull()
  expect(submit.hasAttribute('aria-describedby')).toBe(false)
})

test('the same wrong answer sent again is said again', async () => {
  let resolve!: (ok: boolean) => void
  const { field, submit } = setup(vi.fn(() => new Promise<boolean>(r => { resolve = r })))
  fireEvent.change(field, { target: { value: 'raclette' } })
  fireEvent.click(submit)
  await act(async () => resolve(false))
  expect(screen.getByRole('alert').textContent).toBe(t('ui.wrong'))
  fireEvent.click(submit)
  expect(screen.queryByRole('alert')).toBeNull() // gone during the check: the field shakes and the alert is read again
  expect(field.className).toBe('field')
  await act(async () => resolve(false))
  expect(screen.getByRole('alert').textContent).toBe(t('ui.wrong'))
})

test('Enter submits, and a double submit checks once', async () => {
  let resolve!: (ok: boolean) => void
  const check = vi.fn(() => new Promise<boolean>(r => { resolve = r }))
  const { field, submit } = setup(check)
  fireEvent.change(field, { target: { value: 'test' } })
  fireEvent.keyDown(field, { key: 'Enter' })
  fireEvent.click(submit)
  fireEvent.keyDown(field, { key: 'Enter' })
  expect(check).toHaveBeenCalledOnce()
  expect(check).toHaveBeenCalledWith('test')
  expect(submit.disabled).toBe(true)
  await act(async () => resolve(false))
  expect(submit.disabled).toBe(false)
})

test('a check that throws counts as a wrong answer, and Valider works again', async () => {
  const check = vi.fn().mockRejectedValueOnce(new TypeError('crypto.subtle is undefined')).mockResolvedValue(false)
  const { field, submit } = setup(check)
  fireEvent.change(field, { target: { value: 'raclette' } })
  fireEvent.click(submit)
  expect((await screen.findByRole('alert')).textContent).toBe(t('ui.wrong'))
  expect(submit.disabled).toBe(false)
  fireEvent.click(submit)
  await act(async () => {})
  expect(check).toHaveBeenCalledTimes(2)
})

test('the drawing of step 1 is shown above the prompt, found by its role', () => {
  const config = TextPuzzleType.parse(steps[0].puzzle.config)
  render(<TextPuzzle stepId="step1" config={config} check={vi.fn()} />)
  const drawing = screen.getByRole('img', { name: /train/ })
  expect(drawing.closest('figure')?.getAttribute('data-probe')).toBe('interactive')
})

test('the final question stands on its own line under the prompt, and nothing shows without one', () => {
  render(<TextPuzzle stepId="step1" config={{ prompt: 'Énoncé.', question: 'Combien ?' }} check={vi.fn()} />)
  expect(document.querySelector('.puzzle-question')?.textContent).toBe('Combien ?')
  cleanup()
  setup(vi.fn())
  expect(document.querySelector('.puzzle-question')).toBeNull()
})

test('no drawing, no figure', () => {
  setup(vi.fn())
  expect(screen.queryByRole('img')).toBeNull()
})
