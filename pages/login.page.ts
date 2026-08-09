import { Page } from '@playwright/test'
import { generateMFACode } from '../utils/otpGenerator'

/** How long to check whether the "Approve this device" screen showed up at all. */
const APPROVAL_PROMPT_TIMEOUT = 15000

/** True only for the dashboard itself or a page under it, not /checkout etc. */
export const isDashboardPath = (pathname: string) =>
  pathname === '/c' || pathname.startsWith('/c/')

export async function login(page: Page, username: string, password: string) {
  await page.getByRole('link', { name: 'Log in' }).click()
  await page.getByRole('textbox', { name: 'Email or username' }).fill(username)
  await page.getByRole('textbox', { name: 'Password' }).fill(password)
  await page.getByRole('button', { name: 'Continue' }).click()
}

async function clickIfVisible(page: Page, name: string) {
  const button = page.getByRole('button', { name })

  try {
    await button.waitFor({ state: 'visible', timeout: 5000 })
    await button.click()
    return true
  } catch {
    console.log(`"${name}" didn't appear, continue`)
    return false
  }
}

async function mfaCodeFlow(page: Page, mfaSecret: string) {
  const enterButton = page.getByRole('button', { name: 'Enter' })

  try {
    await enterButton.waitFor({ state: 'visible', timeout: 5000 })
  } catch {
    console.log("2FA prompt didn't appear, continue")
    return
  }

  const mfaCode = await generateMFACode(mfaSecret)
  await page.getByRole('textbox', { name: '2FA code' }).fill(mfaCode)
  await enterButton.click()
}

async function deviceApprovalFlow(page: Page, timeout: number) {
  const approveDeviceHeading = page.getByText('Approve this device', {
    exact: true,
  })

  try {
    await approveDeviceHeading.waitFor({
      state: 'visible',
      timeout: APPROVAL_PROMPT_TIMEOUT,
    })
  } catch {
    // device approval not required, continue
    return
  }

  console.log(
    `Device approval required, open the email and click the link.\nWaiting up to ${timeout / 1000}s...\n`
  )

  const startUrl = page.url()
  const approvalPath = new URL(startUrl).pathname

  // Checks if there's a URL path change to determine if device was approved or not
  // This is due to a bug that sometimes doesn't redirect even after device is approved
  try {
    await page.waitForURL((url) => url.pathname !== approvalPath, { timeout })
  } catch {
    throw new Error(
      `Device was not approved within ${timeout}ms. Click the link in the approval email, then re-run.`
    )
  }

  console.log(`URL changed: ${startUrl} -> ${page.url()}`)
  await page.reload()
}

interface LoginValidationOptions {
  mfaSecret?: string
  passkeyEnabled?: boolean
  approvalTimeout?: number
}

export async function loginValidationFlow(
  page: Page,
  {
    mfaSecret,
    passkeyEnabled = false,
    approvalTimeout = 120000,
  }: LoginValidationOptions = {}
) {
  // Passkey takes priority
  // If its prompt never renders, fall back to MFA
  const usedPasskey =
    passkeyEnabled && (await clickIfVisible(page, 'Use passkey'))

  if (!usedPasskey && mfaSecret) {
    await mfaCodeFlow(page, mfaSecret)
  }

  await deviceApprovalFlow(page, approvalTimeout)
  await clickIfVisible(page, 'Maybe later')

  // Only redirect if the web changes url but doesn't redirect by itself
  try {
    await page.waitForURL((url) => isDashboardPath(url.pathname), {
      timeout: 15000,
    })
  } catch {
    await page.goto('/c')
  }
}
