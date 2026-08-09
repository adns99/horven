import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(__dirname, '..', '.env') })

const prefix = (process.env.TEST_ENV || 'staging').toUpperCase()

/** Same prefixed lookup as below, for variables that have a default. */
export function optionalEnvironmentVariable(name: string): string | undefined {
  return process.env[`${prefix}_${name}`] || process.env[name]
}

function requireEnvironmentVariable(name: string): string {
  const value = optionalEnvironmentVariable(name)
  if (!value) {
    throw new Error(
      `Environment variable ${prefix}_${name} (or ${name}) is missing or wrong!`
    )
  }
  return value
}

/* The login credentials are getters so they are only demanded when a real
   login happens. A run that reuses a saved session needs none of them, which
   is what lets CI run without ever holding them. */
export const env = {
  baseURL: requireEnvironmentVariable('BASE_URL'),
  portfolioBalance: requireEnvironmentVariable('PORTFOLIO_BALANCE'),
  get username() {
    return requireEnvironmentVariable('USERNAME')
  },
  get password() {
    return requireEnvironmentVariable('PASSWORD')
  },
  get mfaSecret() {
    return requireEnvironmentVariable('MFA_SECRET')
  },
}
