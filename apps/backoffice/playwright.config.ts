import { defineConfig, devices } from '@playwright/test'

/**
 * Config E2E du back-office : Playwright démarre le serveur de dev (port 4173)
 * s'il ne tourne pas déjà. `pnpm e2e:backoffice` depuis la racine.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  /*
   * 15 s par assertion : les serveurs de dev compilent à la demande, et en CI
   * chaque exécution part à froid. Mesuré le 2026-10-18 : le premier passage
   * à froid dépassait les 5 s par défaut. Pas de relance : elle masquerait une
   * vraie course.
   */
  expect: { timeout: 15_000 },
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command: 'pnpm --filter @saas-blueprint/backoffice dev',
      url: 'http://localhost:4173',
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
})
