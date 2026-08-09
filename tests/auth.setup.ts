import {
  test as setup,
  expect,
  devices,
  errors,
  Browser,
  BrowserContext,
} from '@playwright/test'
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

/** Device approval may need a human, same budget as the login test. */
const LOGIN_TIMEOUT = 60000

/**
 * Loads the saved session and checks the app still accepts it. The expiry check
 * can't see a server-side logout, a password change or a de-trusted device, and
 * every one of those would otherwise surface as an unrelated failure later on.
 */
async function sessionWorks(browser: Browser) {
  let context: BrowserContext | undefined

  try {
    /* Contexts made from the browser fixture get none of the project's `use`
       options, so the profile and baseURL are spelled out here to match the
       chromium project, and for the relative goto below.
       Inside the try because a malformed state file throws here, and that has
       to fall back to a fresh login rather than fail the run. */
    context = await browser.newContext({
      ...devices['Desktop Chrome'],
      baseURL: env.baseURL,
      storageState: AUTH_STATE_FILE,
    })

    const page = await context.newPage()
    const response = await page.goto('/c')
    if (!response?.ok()) {
      return false
    }

    /* The app serves the dashboard shell before it validates the session, then
       bounces to sign-in a moment later, so reading the URL once after the load
       accepts a dead session. Wait for that bounce instead: staying put for the
       whole timeout is the only reliable signal that the session is live. */
    try {
      await page.waitForURL((url) => !loginPage.isDashboardPath(url.pathname), {
        timeout: PROBE_TIMEOUT,
      })
      return false
    } catch (error) {
      /* Only a timeout means "never bounced". Anything else — a closed page, a
         crash — says nothing about the session, so don't call it healthy. */
      if (!(error instanceof errors.TimeoutError)) {
        return false
      }
    }

    // Keep any cookies the server rotated during this check
    await context.storageState({ path: AUTH_STATE_FILE })
    return true
  } catch {
    return false
  } finally {
    await context?.close()
  }
}

setup('authenticate', async ({ page, browser }) => {
  setup.setTimeout(5 * 60 * 1000)

  if (hasValidSession() && (await sessionWorks(browser))) {
    console.log('Reusing the saved session, skipping login')
    return
  }

  /* Logging in here would stop at the device-approval email, which no runner
     can answer, and sit there for the full approval timeout before failing. */
  if (process.env.CI) {
    throw new Error(
      'No usable session, and CI cannot answer device approval. ' +
        'Run `npm run ci:dispatch` locally to supply a fresh one.'
    )
  }

  console.log('No usable session found, logging in')
  await page.goto('/')
  await loginPage.login(page, env.username, env.password)
  await loginPage.loginValidationFlow(page, { mfaSecret: env.mfaSecret })

  /* Never save a half-authenticated state, it would fail every dependent test.
     Checked with the same rule the login flow itself settles on, so landing
     under /c rather than exactly on it still counts. */
  await expect(page).toHaveURL(
    (url) => loginPage.isDashboardPath(url.pathname),
    {
      timeout: LOGIN_TIMEOUT,
    }
  )

  await page.context().storageState({ path: AUTH_STATE_FILE })
  recordLogin()
})
