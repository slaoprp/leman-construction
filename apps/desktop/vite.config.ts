import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Tauri attend que le dev server tourne sur ce port fixe (cf. tauri.conf.json).
export default defineConfig({
  plugins: [vue()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
  },
  envPrefix: ['VITE_', 'TAURI_'],
  build: {
    target: 'es2021',
    minify: process.env.TAURI_DEBUG ? false : 'esbuild',
    sourcemap: !!process.env.TAURI_DEBUG,
  },
})
