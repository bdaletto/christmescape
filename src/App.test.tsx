import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App.tsx'

test('App renders without error', () => {
  const { container } = render(<App />)
  expect(container).toBeTruthy()
})
