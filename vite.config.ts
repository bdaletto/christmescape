/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site under /christmescape/
  base: '/christmescape/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    // the whole game in App.test.tsx needs more than 5 s when every file runs at once on a slow machine
    testTimeout: 30_000,
  },
})
