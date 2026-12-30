import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { publicPages } from './scripts/public-pages'

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react(), publicPages()],
  build: {
    // Keep modulePreload disabled: cubing.js dynamically imports inside a module
    // Web Worker, and Vite's preload-helper references `document` which crashes workers.
    modulePreload: false,
  },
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
