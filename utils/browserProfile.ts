import { devices } from '@playwright/test'

/**
 * The browser every project runs under. Shared so the session the setup saves
 * is always captured under the same profile that later replays it — a mismatch
 * would only show up as an unexplained logout.
 */
export const BROWSER_PROFILE = devices['Desktop Chrome']
