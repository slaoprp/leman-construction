import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Back-office : Vite + Vue 3.
export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 4173,
  },
})
