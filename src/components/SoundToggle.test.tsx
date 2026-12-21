import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { t } from '../content/texts.ts'
import { SoundToggle } from './SoundToggle.tsx'

const sound = vi.hoisted(() => ({ muted: false }))
vi.mock('../game/sound.ts', () => ({
  isMuted: () => sound.muted,
  setMuted: vi.fn((off: boolean) => { sound.muted = off }),
}))

afterEach(() => {
  cleanup()
  sound.muted = false
})

test('the button turns the sound off, then on again', async () => {
  const { setMuted } = await import('../game/sound.ts')
  render(<SoundToggle />)
  fireEvent.click(screen.getByRole('button', { name: t('ui.sound-off') }))
  expect(setMuted).toHaveBeenLastCalledWith(true)
  fireEvent.click(screen.getByRole('button', { name: t('ui.sound-on') }))
  expect(setMuted).toHaveBeenLastCalledWith(false)
  expect(screen.getByRole('button', { name: t('ui.sound-off') })).toBeTruthy()
})

test('a sound left off shows the button to turn it on', () => {
  sound.muted = true
  render(<SoundToggle />)
  expect(screen.getByRole('button', { name: t('ui.sound-on') })).toBeTruthy()
})
