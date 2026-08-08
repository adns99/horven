import { test, expect } from '@playwright/test'
import * as loginPage from '../pages/login.page'
import { env } from '../utils/env'

test('Login with valid credentials', async ({ page }) => {
  await page.goto('/')
  await loginPage.login(page, env.username, env.password)
  await loginPage.mfaCodeFlow(page, env.mfaSecret)
  //   await loginPage.waitForUrlChange(page)
  await loginPage.maybeLaterButton(page)
  await expect(page).toHaveURL(`${env.baseURL}/c`, { timeout: 60000 })
})
