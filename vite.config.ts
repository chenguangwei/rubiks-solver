import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { publicPages } from './scripts/public-pages'

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react(), publicPages()],
  optimizeDeps: {
    exclude: ['cubing'],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 15_000,
    setupFiles: ['./src/test-setup.ts'],
  },
})
