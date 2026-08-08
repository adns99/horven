import { test, expect } from '@playwright/test'
import { checkPortfolioBalance } from '../pages/portfolio.page'

test('Check Portfolio Balance', async ({ page }) => {
  await page.goto('/c/portfolio')
  await expect(page, 'expected to be logged in').toHaveURL('/c/portfolio', {
    timeout: 60000,
  })
  await checkPortfolioBalance(page)
})
