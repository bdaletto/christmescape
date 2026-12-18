import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Garland } from './Garland.tsx'

test('the garland has 5 bulbs, lit ones on, and its text', () => {
  const { container } = render(<Garland lit={2} done={2} total={5} />)
  expect(container.querySelectorAll('.garland g')).toHaveLength(5)
  expect(container.querySelectorAll('.garland .on')).toHaveLength(2)
  expect(container.querySelectorAll('.garland .off')).toHaveLength(3)
  expect(container.querySelector('.progress-text')?.textContent).toBe('Doudou libéré : 2 sur 5')
})

test('the garland can go without its text', () => {
  const { container } = render(<Garland lit={5} done={5} total={5} showText={false} />)
  expect(container.querySelectorAll('.garland .on')).toHaveLength(5)
  expect(container.querySelector('.progress-text')).toBeNull()
})
