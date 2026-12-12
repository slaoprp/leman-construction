import { test, expect } from '@playwright/test'

/*
 * Une violation de la politique de contenu ne casse rien de visible : la
 * ressource est simplement refusée (police de secours, image absente). Elle
 * ne se lit que dans la console — on la lit donc, sur chaque parcours.
 */
test.beforeEach(async ({ page }) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text())
  })
  ;(page as unknown as { cspViolations: string[] }).cspViolations = violations
})

test.afterEach(async ({ page }) => {
  const violations = (page as unknown as { cspViolations: string[] }).cspViolations
  expect(violations, 'ressource refusée par la politique de contenu').toEqual([])
})

test('le back-office démarre et affiche sa coquille', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('h1')).toHaveText('Administration')
})
