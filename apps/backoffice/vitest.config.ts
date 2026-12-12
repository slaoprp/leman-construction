import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// Tests composants/integration : jsdom + @vue/test-utils. On exclut les
// specs E2E Playwright (dossier e2e/), executees par un runner distinct.
export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.ts'],
    exclude: ['e2e/**', 'node_modules/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/main.ts', 'src/**/*.types.ts'],
    },
  },
})
