import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vitest config inside defineConfig so everything stays in ESM
export default defineConfig({
  base: '/ecg-billing-app/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.js'
  }
})

