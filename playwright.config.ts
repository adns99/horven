import { defineConfig, devices } from '@playwright/test'
import { env } from './utils/env'
import { AUTH_STATE_FILE } from './utils/authState'

/* devices['Desktop Chrome'] ships a fixed Windows user agent. Swapping only the
   platform token keeps the Chromium version in sync on Playwright upgrades. */
const linuxUserAgent = devices['Desktop Chrome'].userAgent!.replace(
  /\([^)]*\)/,
  '(X11; Linux x86_64)'
)

/* Emulates Chromium on Linux at the HTTP level only. The browser still runs on
   the host OS, so navigator.platform and navigator.userAgentData keep reporting
   it. Run with: npm run test:linux */
const linuxOptions = {
  ...devices['Desktop Chrome'],
  userAgent: linuxUserAgent,
  extraHTTPHeaders: {
    'Sec-CH-UA-Platform': '"Linux"',
  },
}

/* login.spec.ts tests the login flow itself, so it runs in its own project:
   no saved session to reuse and no setup dependency that would log in first. */
const loginSpec = /login\.spec\.ts/

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: env.baseURL,
    // headless: true,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    /* Logs in once and saves the session for the projects below. Skips the
       login when the saved one still works. */
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'chromium',
      testIgnore: loginSpec,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: AUTH_STATE_FILE },
    },

    {
      name: 'chromium-linux',
      testIgnore: loginSpec,
      dependencies: ['setup'],
      use: { ...linuxOptions, storageState: AUTH_STATE_FILE },
    },

    /* Run with: npm run test:login */
    {
      name: 'auth-flow',
      testMatch: loginSpec,
      use: { ...devices['Desktop Chrome'] },
    },

    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
})
