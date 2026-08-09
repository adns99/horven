import { test as setup, expect, devices, Browser } from '@playwright/test'
import * as loginPage from '../pages/login.page'
import { env } from '../utils/env'
import {
  AUTH_STATE_FILE,
  hasValidSession,
  recordLogin,
} from '../utils/authState'

/* How long a rejected session gets to bounce us off the dashboard. Measured at
   ~1.5s after load, so this is generous; it is also the cost of every reuse. */
const PROBE_TIMEOUT = 8000

/**
 * Loads the saved session and checks the app still accepts it. The expiry check
 * can't see a server-side logout, a password change or a de-trusted device, and
 * every one of those would otherwise surface as an unrelated failure later on.
 */
async function sessionWorks(browser: Browser) {
  /* Contexts made from the browser fixture get none of the project's `use`
     options, so baseURL has to be spelled out for the relative goto below. */
  const context = await browser.newContext({
    ...devices['Desktop Chrome'],
    baseURL: env.baseURL,
    storageState: AUTH_STATE_FILE,
  })

  try {
    const page = await context.newPage()
    await page.goto('/c')

    /* The app serves the dashboard shell before it validates the session, then
       bounces to sign-in a moment later, so reading the URL once after the load
       accepts a dead session. Wait for that bounce instead: no bounce inside
       the timeout is the only reliable signal that the session is live. */
    const bounced = await page
      .waitForURL((url) => !loginPage.isDashboardPath(url.pathname), {
        timeout: PROBE_TIMEOUT,
      })
      .then(() => true)
      .catch(() => false)

    if (bounced) {
      return false
    }

    // Keep any cookies the server rotated during this check
    await context.storageState({ path: AUTH_STATE_FILE })
    return true
  } catch {
    return false
  } finally {
    await context.close()
  }
}

setup('authenticate', async ({ page, browser }) => {
  // Device approval may need a human, same budget as the login test
  setup.setTimeout(5 * 60 * 1000)

  if (hasValidSession() && (await sessionWorks(browser))) {
    console.log('Reusing the saved session, skipping login')
    return
  }

  console.log('No usable session found, logging in')
  await page.goto('/')
  await loginPage.login(page, env.username, env.password)
  await loginPage.loginValidationFlow(page, { mfaSecret: env.mfaSecret })

  // Never save a half-authenticated state, it would fail every dependent test
  await expect(page).toHaveURL(`${env.baseURL}/c`, { timeout: 60000 })

  await page.context().storageState({ path: AUTH_STATE_FILE })
  recordLogin()
})
