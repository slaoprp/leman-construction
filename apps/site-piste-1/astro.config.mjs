import vue from '@astrojs/vue'
import { defineConfig } from 'astro/config'

/* Site statique : Astro rend les sections Vue en HTML, sans hydratation ;
   le moteur d'animations est le seul script envoyé au navigateur. */
export default defineConfig({
  integrations: [vue()],
  server: { port: 4321 },
  vite: { ssr: { noExternal: ['@saas-blueprint/site-kit'] } },
})
