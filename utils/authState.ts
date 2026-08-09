import fs from 'fs'
import path from 'path'
import { env, optionalEnvironmentVariable } from './env'

/** Saved browser session, reused so tests don't log in on every run. */
export const AUTH_STATE_FILE = path.resolve(
  __dirname,
  '..',
  'playwright',
  '.auth',
  'user.json'
)

/* When the last real login happened. Kept beside the state rather than inside
   it, so Playwright only ever sees the shape it expects. */
const SESSION_META_FILE = path.resolve(
  path.dirname(AUTH_STATE_FILE),
  'session-meta.json'
)

/** App default session lifetime, adjustable per account in profile settings. */
const DEFAULT_SESSION_TIMEOUT_HOURS = 8

/** Treat a session as dead this early, so it can't lapse mid-run. */
const SAFETY_MARGIN_MINUTES = 15

const HOUR_IN_MS = 60 * 60 * 1000
const MINUTE_IN_MS = 60 * 1000

interface SessionMeta {
  loginAt: number
  baseURL: string
}

/** Optional override, so accounts with a non-default timeout still work. */
function sessionTimeoutHours(): number {
  const configured = optionalEnvironmentVariable('SESSION_TIMEOUT_HOURS')
  if (configured === undefined) {
    return DEFAULT_SESSION_TIMEOUT_HOURS
  }

  const hours = Number(configured)
  if (!Number.isFinite(hours) || hours <= 0) {
    console.log(
      `SESSION_TIMEOUT_HOURS is "${configured}", using ${DEFAULT_SESSION_TIMEOUT_HOURS} instead`
    )
    return DEFAULT_SESSION_TIMEOUT_HOURS
  }
  return hours
}

function readJsonFile<T>(file: string): T | undefined {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T
  } catch {
    return undefined
  }
}

/** example.com from www.example.com, or from a leading-dot cookie domain. */
const registrableDomain = (host: string) =>
  host.replace(/^\./, '').split('.').slice(-2).join('.')

/* The session cookies live on a sibling subdomain of baseURL, not under it, so
   this compares the shared parent domain rather than the host itself. */
function matchesBaseUrl(domain: string): boolean {
  return (
    registrableDomain(domain) ===
    registrableDomain(new URL(env.baseURL).hostname)
  )
}

/** Called after a real login only, never after reusing a saved session. */
export function recordLogin() {
  const meta: SessionMeta = { loginAt: Date.now(), baseURL: env.baseURL }
  fs.mkdirSync(path.dirname(SESSION_META_FILE), { recursive: true })
  fs.writeFileSync(SESSION_META_FILE, JSON.stringify(meta))
}

/**
 * Cheap "is the saved session worth trying?" check: no browser, just the file.
 * The server is the real authority, so a true here still gets probed.
 */
export function hasValidSession(): boolean {
  /* One state file is shared by every environment, so a session saved against
     another one has to be rejected here: its cookies are on the same parent
     domain and would otherwise be sent to whichever app is under test. */
  const meta = readJsonFile<SessionMeta>(SESSION_META_FILE)
  if (!meta?.loginAt || meta.baseURL !== env.baseURL) {
    return false
  }

  const state = readJsonFile<{
    cookies?: { domain: string; expires: number }[]
    origins?: { localStorage?: unknown[] }[]
  }>(AUTH_STATE_FILE)
  if (!state) {
    return false
  }

  const cookies = (state.cookies ?? []).filter((cookie) =>
    matchesBaseUrl(cookie.domain)
  )
  const hasLocalStorage = (state.origins ?? []).some(
    (origin) => origin.localStorage?.length
  )
  if (!cookies.length && !hasLocalStorage) {
    return false
  }

  const deadlines = [meta.loginAt + sessionTimeoutHours() * HOUR_IN_MS]

  /* expires is in seconds, -1 meaning a session cookie with no expiry info.
     This app's session cookie is one of those, so this is only an outer bound:
     it rules out a state whose cookies have all lapsed, and leaves the real
     deadline to the timeout below. Take the latest, since a false positive
     only costs the probe while a false negative costs a full login. */
  const cookieExpiries = cookies
    .filter((cookie) => cookie.expires > 0)
    .map((cookie) => cookie.expires * 1000)
  if (cookieExpiries.length) {
    deadlines.push(Math.max(...cookieExpiries))
  }

  return (
    Math.min(...deadlines) - Date.now() > SAFETY_MARGIN_MINUTES * MINUTE_IN_MS
  )
}
