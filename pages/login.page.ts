import { Page } from '@playwright/test'
import { generateMFACode } from '../utils/otpGenerator'

export async function login(page: Page, username: string, password: string) {
  await page.getByRole('link', { name: 'Log in' }).click()
  await page.getByRole('textbox', { name: 'Email or username' }).fill(username)
  await page.getByRole('textbox', { name: 'Password' }).fill(password)
  await page.getByRole('button', { name: 'Continue' }).click()
}

export async function passkeyValidation(page: Page) {
  const passkeyButton = page.getByRole('button', { name: 'Use passkey' })

  try {
    await passkeyButton.waitFor({ state: 'visible', timeout: 5000 })
    await passkeyButton.click()
  } catch {
    // passkey prompt didn't appear, continue
  }
}

export async function mfaCodeFlow(page: Page, mfaSecret: string) {
  const twoFactorEnterButton = page.getByRole('button', { name: 'Enter' })

  try {
    await twoFactorEnterButton.waitFor({ state: 'visible', timeout: 5000 })
    const mfaCode = await generateMFACode(mfaSecret)
    await page.getByRole('textbox', { name: '2FA code' }).fill(mfaCode)
    await twoFactorEnterButton.click()
  } catch {
    console.log("2FA prompt didn't appear or failed, continue")
  }
}

export async function maybeLaterButton(page: Page) {
  const maybeLaterButton = page.getByRole('button', { name: 'Maybe later' })

  try {
    await maybeLaterButton.waitFor({ state: 'visible', timeout: 5000 })
    await maybeLaterButton.click()
  } catch {
    console.log("Maybe later prompt didn't appear, continue")
  }
}

export async function waitForUrlChange(page: Page, timeout: number = 90000) {
  const startUrl = page.url()

  try {
    await page.waitForURL((url) => url.href !== startUrl, { timeout })
    console.log(`URL changed: ${startUrl} -> ${page.url()}`)
    await page.goto('/c')
  } catch {
    console.log('No URL Change, Continue')
  }
}
