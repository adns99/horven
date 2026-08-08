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
```

Tests run headless by default. Useful variants — note the `--`, which forwards the
argument through npm to Playwright:

```bash
npm test -- tests/login.spec.ts   # a single spec
npm run test:linux -- tests/login.spec.ts # Emulates to run login spec vs Linux
npm test -- --headed              # watch it run
npm test -- --debug               # step through with the Inspector
npx playwright show-report        # open the last HTML report
```

Prefer the npm scripts over a bare `npx playwright test`: the scripts pin
`--project`, while an unpinned run executes **both** the `chromium` and
`chromium-linux` projects in parallel against the same account.

`test:linux` runs the `chromium-linux` project, which emulates Linux at the HTTP
level only (user agent plus `Sec-CH-UA-Platform`). The browser still runs on the
host OS, so `navigator.platform` continues to report it.

## Layout

| Path     | Contents                                          |
| -------- | ------------------------------------------------- |
| `tests/` | Specs — `login.spec.ts`, `portfolio.spec.ts`      |
| `pages/` | Page objects and reusable flows                   |
| `utils/` | `env.ts` (config), `otpGenerator.ts` (TOTP codes) |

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
