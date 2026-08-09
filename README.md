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

`--with-deps chromium` required in order to properly run for Linux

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
npm test              # uses TEST_ENV from .env (defaults to staging)
npm run test:staging
npm run test:dev
npm run test:linux    # Linux user-agent emulation, see below
npm run test:login    # the login flow itself, see below
```

Tests run headless by default. Useful variants — note the `--`, which forwards the
argument through npm to Playwright:

```bash
npm test -- tests/portfolio.spec.ts   # a single spec
npm run test:linux -- tests/portfolio.spec.ts # the same spec against Linux
npm test -- --headed                  # watch it run
npm test -- --debug                   # step through with the Inspector
npx playwright show-report            # open the last HTML report
```

Prefer the npm scripts over a bare `npx playwright test`: the scripts pin
`--project`, while an unpinned run executes **every** project against the same
account in parallel — including two real logins, one from `setup` and one from
`auth-flow`, which can race on the same TOTP code.

`test:linux` runs the `chromium-linux` project, which emulates Linux at the HTTP
level only (user agent plus `Sec-CH-UA-Platform`). The browser still runs on the
host OS, so `navigator.platform` continues to report it.

## Session reuse

`npm test` and `npm run test:linux` run a `setup` project first. It logs in once,
saves the session to `playwright/.auth/user.json` (gitignored), and every later
run reuses it — no login, no 2FA, no device approval. It logs in again only when
the saved session is missing, past `SESSION_TIMEOUT_HOURS`, or no longer accepted
by the app, which it checks by loading the dashboard before trusting it.

The first run after that — and any re-login — may ask you to approve the device
by clicking a link in an email, and waits up to 120s for it. Delete
`playwright/.auth/` to force a fresh login.

`npm run test:login` runs `login.spec.ts` in the separate `auth-flow` project. It
tests the login flow itself, so it always logs in for real, never reuses the saved
session, and does not run the setup first. It is not included in `npm test`.

## Layout

| Path     | Contents                                                              |
| -------- | --------------------------------------------------------------------- |
| `tests/` | Specs — `login.spec.ts`, `portfolio.spec.ts`, `auth.setup.ts`         |
| `pages/` | Page objects and reusable flows                                       |
| `utils/` | `env.ts` (config), `otpGenerator.ts` (TOTP), `authState.ts` (session) |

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
