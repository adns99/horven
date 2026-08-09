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

export const env = {
  baseURL: requireEnvironmentVariable('BASE_URL'),
  username: requireEnvironmentVariable('USERNAME'),
  password: requireEnvironmentVariable('PASSWORD'),
  portfolioBalance: requireEnvironmentVariable('PORTFOLIO_BALANCE'),
  mfaSecret: requireEnvironmentVariable('MFA_SECRET'),
}
