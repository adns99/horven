import { expect, Page } from '@playwright/test'
import { env } from '../utils/env'

export async function checkPortfolioBalance(page: Page) {
  await expect(page.getByText('Portfolio value$')).toBeVisible()
  await expect(
    page.getByTestId('portfolio-value').getByRole('status')
  ).toHaveText(env.portfolioBalance)
}
