import { test, expect } from '@playwright/test'
import * as loginPage from '../pages/login.page'
import { env } from '../utils/env'

test('Login with valid credentials', async ({ page }) => {
  // override the default timeout for this test to 5 minutes, as device approval may take a while
  test.setTimeout(5 * 60 * 1000)

  await page.goto('/')
  await loginPage.login(page, env.username, env.password)
  await loginPage.loginValidationFlow(page, { mfaSecret: env.mfaSecret })

  await expect(page).toHaveURL(`${env.baseURL}/c`, { timeout: 60000 })
})
