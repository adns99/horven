# Horven Project

Horven Meaning: Scandinavian & Icelandic Mythological Sea Monster

End-to-end UI tests written with [Playwright](https://playwright.dev).

## Requirements

- Node.js 20 or newer
- npm

## Install

```bash
npm install
npx playwright install --with-deps chromium
```

`--with-deps` installs the OS packages Chromium needs, which matters on Linux and
in CI.

## Configure

Copy the example file and fill in real values:

```bash
cp .env.example .env
```

`TEST_ENV` picks which set of variables is used:

| `TEST_ENV` | Variables used                                             |
| ---------- | ---------------------------------------------------------- |
| `staging`  | `STAGING_BASE_URL`, `STAGING_USERNAME`, `STAGING_PASSWORD` |
| `dev`      | `DEV_BASE_URL`, `DEV_USERNAME`, `DEV_PASSWORD`             |

Variables without a prefix (`MFA_SECRET`, `PORTFOLIO_BALANCE`) are shared by both.
`MFA_SECRET` is the TOTP secret used to generate 2FA codes.

`SESSION_TIMEOUT_HOURS` is optional and defaults to 8, matching the app's default
session timeout. Set it if the account uses a different timeout in profile settings.

`.env` is gitignored — don't commit real credentials.

### IMPORTANT!

You need to enable 2FA with Authenticator App and the `MFA_SECRET`

You can add the MFA_SECRET by viewing the setup key in the configuration:
![alt text](image.png)

## Run

```bash
npm test              # the everyday run, uses TEST_ENV from .env
npm run test:staging  # same, forcing TEST_ENV=staging
npm run test:dev      # same, forcing TEST_ENV=dev
npm run test:login    # the login flow test on its own, see below
```

`npm test` is unattended: it reuses a saved session, so it does not log in, and
takes about 15 seconds. `npm run test:login` deliberately logs in for real and
needs you at the keyboard for the device-approval email.

Tests run headless by default. Useful variants — note the `--`, which forwards the
argument through npm to Playwright:

```bash
npm test -- tests/portfolio.spec.ts   # a single spec
npm test -- --headed                  # watch it run
npm test -- --debug                   # step through with the Inspector
npx playwright show-report            # open the last HTML report
```

Prefer the npm scripts over a bare `npx playwright test`: the scripts pin
`--project`, while an unpinned run also executes `auth-flow`, so two real logins
race on the same account and the same 2FA code.

## Session reuse

`npm test` runs a `setup` project first. It logs in once, saves the session to
`playwright/.auth/user.json` (gitignored), and every later run reuses it — no
login, no 2FA, no device approval.

It logs in again only when the saved session is missing, past
`SESSION_TIMEOUT_HOURS`, or no longer accepted by the app. That last check is a
real one: the setup loads the dashboard with the saved session and waits to see
whether the app bounces it to sign-in, because the saved cookie expiry alone
cannot see a server-side logout, a password change, or a de-trusted device.

A re-login — including the very first run — may ask you to approve the device by
clicking a link in an email, and waits up to 120s for it. Delete
`playwright/.auth/` to force one.

| Project     | Runs                           | Session                          |
| ----------- | ------------------------------ | -------------------------------- |
| `setup`     | `auth.setup.ts`                | logs in, or reuses the saved one |
| `chromium`  | everything but `login.spec.ts` | the saved session                |
| `auth-flow` | `login.spec.ts` only           | always a real login              |

`login.spec.ts` tests the login flow itself, so it runs in `auth-flow`: it never
reuses the saved session and never triggers the setup. That also means **it is
not part of `npm test`** — run it with `npm run test:login`.

## CI

CI runs only when you dispatch it, and **never holds the account credentials** —
no password and no TOTP seed are stored in GitHub. A runner is a new device every
time, so it would be stopped at device approval it cannot answer. It reuses a
session you minted locally instead:

```bash
npm run ci:dispatch            # staging
npm run ci:dispatch dev
```

The script logs in locally if needed, uploads the saved session as a masked
secret, dispatches the workflow, waits for it, then deletes the secret again —
including if the run fails.

One-time setup, as repository secrets: `STAGING_BASE_URL`, `DEV_BASE_URL` and
`PORTFOLIO_BALANCE`. The balance is a secret rather than a variable because it is
the account's value. The workflow's `production` option has no `PRODUCTION_*`
variables defined yet.

Two things to be aware of:

- While it exists, the session secret is live access to the account. It is
  time-limited (at most `SESSION_TIMEOUT_HOURS`) and deleted after the run, but
  treat a dispatch as handing out a key.
- The uploaded report can contain traces, and traces carry the session cookies.
  Retention is 7 days; don't share the artifact.

Running the suite against a funded account is the real risk here. A dedicated
zero-balance test account would remove most of it.

## Layout

| Path       | Contents                                                              |
| ---------- | --------------------------------------------------------------------- |
| `tests/`   | Specs — `login.spec.ts`, `portfolio.spec.ts`, `auth.setup.ts`         |
| `pages/`   | Page objects and reusable flows                                       |
| `utils/`   | `env.ts` (config), `otpGenerator.ts` (TOTP), `authState.ts` (session) |
| `scripts/` | `dispatch-ci.sh` (the CI dispatch flow above)                         |

## Formatting

```bash
npm run format        # apply Prettier
npm run format:check  # verify only
```

## Additional Tools / Extensions

- OTPAuth (Reference: https://medium.com/@sajith-dilshan/how-to-automate-mfa-in-playwright-3e75f6b6301a)
- Playwright Test for VSCode Extension (https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright)
- Prettier Extension (https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Other Info / Documentation

- Playwright .env files documentation (https://playwright.dev/docs/test-parameterize#env-files)
- Playwright CLI (https://playwright.dev/docs/getting-started-cli)
