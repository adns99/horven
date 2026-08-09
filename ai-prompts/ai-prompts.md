# AI Prompts

A record of the AI prompts used in this project, kept for reuse, review, and consistency across future QA work.

| Field            | Detail                                                                |
| ---------------- | --------------------------------------------------------------------- |
| **Purpose**      | Document the prompts used to generate QA artifacts in this repository |
| **Sections**     | Manual · Automation · Additional                                      |
| **Last updated** | 2026-08-08                                                            |

> **Tip:** Each prompt is stored in a fenced code block. Hover over a block on GitHub and use the copy button in the top-right corner to copy the full prompt.

---

## Manual

Prompts used to produce manual and exploratory testing documentation.

### 1. Test Case Creation — Prompt Builder

| Field               | Detail                                                                  |
| ------------------- | ----------------------------------------------------------------------- |
| **Task**            | Create a simple README                                                  |
| **Mode**            | Selected as a plan                                                      |
| **Purpose**         | A first-pass prompt whose job is to generate a refined, reusable prompt |
| **Output artifact** | `manualTestCases/manual-qa-exploratory-testing.md`                      |

```text
Create a prompt to create test cases with the info provided

1. Consider the role of senior QA with knowledge in Test Cases Creation
2. This should be created as a plan
3. Test Cases should be displayed in a table-like format
4. They should include test case number, scenario, steps, expected and actual
   results and additional notes if there's any.
5. Cover the login and portfolio-value flow provided in the documentation
6. Test cases should also indicate pre-requisites if available or considered
7. Fix grammar or format
8. Add minor improvements to the text or wording if required, but make it
   simple to read and to follow.
9. After the test cases include a section for Exploratory notes that contain:
   1. Any Issues Found
   2. Potential Risks
   3. Edge Cases worth mentioning
   4. Questions to Product or Engineering
10. Also, add a section for Mobile Exploration check with findings
   1. Include device name
   2. What was checked
   3. Findings
11. Make sure to create them in a readme.md format for github.com
12. Design should comply with github.com markdown format

Additional Steps:

* Show the design first before uploading any code
* Make sure to create a folder within the root of the repo named
  "manualTestCases"
* The file should be uploaded to that folder with the name
  "Manual QA - Exploratory Testing" in .md format. You can improve that name
  if desired by following best practices for naming conventions
```

### 2. Test Case Creation — Refined Prompt (Output)

The prompt produced by the prompt builder above. This is the reusable version.

```text
Prompt: Manual QA — Login & Portfolio Value Test Cases

You are a Senior QA Engineer with deep expertise in manual and exploratory
test case design. Your task is to create a test plan for the login and
portfolio-value flow of the application.

Before writing any files, first present the design/plan of the document
(structure, sections, and a sample of the table format) for review. Do not
create or upload any files until the design is approved.

## Requirements

1. Write from the perspective of a Senior QA professional — clear,
   structured, and precise language.
2. Present test cases in a Markdown table with the following columns:
   - Test Case #
   - Scenario
   - Pre-requisites (if any / considered)
   - Steps
   - Expected Result
   - Actual Result
   - Notes (if applicable)
3. Cover at minimum these scenarios for the login and portfolio-value flow
   from the documentation provided
4. Use correct grammar, consistent formatting, and simple, easy-to-follow
   wording. Apply light improvements to clarity where useful, without
   changing the intent of each test case.
5. After the test case table, add an "Exploratory Notes" section with:
   - Issues Found
   - Potential Risks
   - Edge Cases Worth Mentioning
   - Questions for Product / Engineering
6. Add a "Mobile Exploration Check" section documenting:
   - Device
   - Findings
7. Format the entire document as a GitHub-flavored Markdown README, valid
   for rendering on github.com (proper headers, tables, and spacing).

## File Output Instructions

- Create a folder at the root of the repository named: manualTestCases
- Save the file inside that folder as a .md file
- Suggested filename (kebab-case, following best practice):
  manual-qa-exploratory-testing.md
- Do not create or write the file until the design has been shown and
  approved.
```

---

## Automation

Prompts used to produce or maintain the Playwright automation framework.

### 1. Test Linux Behaviour

| Field               | Detail                                                      |
| ------------------- | ----------------------------------------------------------- |
| **Task**            | Add Chromium on Linux support to the test run configuration |
| **Output artifact** | `playwright.config.ts`                                      |

```text
Test Linux behaviour

* Add support to run vs a Chromium in Linux
* The level of Linux should be at chromium-linux project
```

### 2. Session Reuse — Auth Setup Project

| Field               | Detail                                                              |
| ------------------- | ------------------------------------------------------------------- |
| **Task**            | Log in once, save `storageState`, and reuse the session across runs |
| **Mode**            | Plan first — no code until the plan is approved                     |
| **Output artifact** | `utils/authState.ts`, `tests/auth.setup.ts`, `playwright.config.ts` |

```text
Task: Session reuse between an auth setup project and portfolio.spec.ts
Mode: Plan first — do not write code until the plan is approved.

## Context

Playwright + TypeScript project. Relevant existing files:

- tests/login.spec.ts — full login test, including 2FA and device approval
- tests/portfolio.spec.ts — needs an authenticated session; currently assumes one
- pages/login.page.ts — exports login() and loginValidationFlow()
- utils/env.ts — env loader; throws when a required variable is missing
- playwright.config.ts — two projects: chromium and chromium-linux
- .github/workflows/playwright.yml — manual workflow_dispatch only

## Goal

Add an auth.setup.ts setup project that logs in once, saves storageState to
playwright/.auth/user.json, and reuses it on later runs so portfolio.spec.ts
runs authenticated without logging in every time.

## Requirements

1. Reuse the existing helpers in pages/login.page.ts (login,
   loginValidationFlow). Do not duplicate the login steps in the setup file —
   keep it DRY.
2. Wire the setup project through `dependencies` in playwright.config.ts, and
   apply storageState to the projects that need it.
3. Both chromium and chromium-linux must work. Note that chromium-linux
   overrides the user agent and Sec-CH-UA-Platform; confirm whether a session
   captured under one profile is accepted under the other, and state the
   finding in the plan.
4. Skip the login when a valid storageState exists, and re-authenticate when it
   is missing or expired. The application's default session timeout is 8 hours,
   but it is adjustable per account in profile settings, so make the value
   overridable via an environment variable (e.g. SESSION_TIMEOUT_HOURS) with 8
   as the default. Prefer reading the actual cookie expiry from the saved state
   file over checking file age, since the server is the authority on when the
   session dies. Apply a safety margin so a session cannot expire mid-run, and
   put the default timeout and margin in named constants rather than inline
   numbers.
5. Keep tests/login.spec.ts logging in fresh, without the shared storageState.
   It is the test of the login flow itself, so it must not depend on a session
   the setup project created.
6. playwright/.auth/ is already in .gitignore — confirm it, don't re-add it.
7. Keep the change small, readable, and consistent with the existing code
   style (Prettier config is in the repo).

## Known constraint — address this in the plan

loginValidationFlow() includes a device approval step that waits for a human to
click a link in an email (120s default). A setup project that must pass through
that step is not unattended. Explain in the plan how the setup behaves when:

- a valid storageState exists (expected path — no login, no approval)
- no state exists and device approval is triggered

## Validation

Run the tests and show real output. Confirm that:

- `npm test` runs the setup once, then portfolio.spec.ts authenticated
- a second run reuses the saved state and does not log in again
- `npm run test:linux` also passes
- portfolio.spec.ts fails clearly when the state file is deleted or invalid,
  rather than hanging
- an expired state triggers a fresh login rather than a confusing failure
  (simulate by editing the cookie expiry in the saved state file)
- .env.example documents any new variable, following the existing format

## CI/CD assessment

Assess whether this change can support .github/workflows/playwright.yml, and
recommend whether it belongs in this PR or a follow-up. Cover at least:

- the workflow currently wires no secrets, while utils/env.ts throws when a
  required variable is missing
- whether device approval can be satisfied in CI at all
- whether playwright/.auth/user.json would be cached, regenerated, or supplied
  as a secret

Do not implement the CI change unless the assessment concludes it belongs here.

## Review and delivery

1. Code review your own changes before opening anything.
2. If the review passes, create a branch and open a PR following the
   conventions already used in this repo:
   - Branch: type/kebab-case-summary (e.g. feature/login-updates, docs/ai-prompts)
   - PR title: descriptive sentence case (e.g. "Changes to the Login Flow &
     Other Improvements")
3. Write the PR description in GitHub-flavored Markdown, covering what changed,
   why, how it was validated, and the CI/CD recommendation.
```

#### Follow-up: plan review

Feedback returned on the plan produced by the prompt above, before implementation.

```text
Reviewed the plan. Three things to change before implementing, then go ahead.

## 1. Blocker — the setup will fail on goto('/'), no baseURL in the context

CONTEXT_OPTIONS = { ...devices['Desktop Chrome'] } carries no baseURL, and
contexts created from the `browser` fixture do not inherit `use` options.
In node_modules/playwright/lib/index.js:333, baseURL is applied inside the
*context* fixture, which browser.newContext() never goes through. So both
page.goto('/') in the login path and goto('/c') in sessionWorks() get a
relative URL with no base and throw.

Fix: use the `page` fixture for the login path (Playwright's canonical setup
pattern — it inherits baseURL, viewport, everything), and keep `browser` only
for the probe context, which needs explicit storageState anyway. Using
`browser` to avoid a throwaway context on the skip path saves ~200ms and costs
the whole `use` chain. If you keep `browser` for any reason, baseURL must be
added to CONTEXT_OPTIONS explicitly.

## 2. Bound B is self-defeating as specified

The probe re-saves state on success "so cookie rotation and mtime stay fresh",
but Bound B is mtimeMs + sessionTimeoutHours. Refreshing mtime on every
successful probe pushes Bound B ~8h into the future on every run, so it can
never fire — and SESSION_TIMEOUT_HOURS plus DEFAULT_SESSION_TIMEOUT_HOURS
become dead weight.

Whether this is wrong depends on something the plan doesn't state: is the app's
8-hour timeout sliding (renewed on activity — mtime refresh is correct and
Bound B works) or absolute (8h from login — mtime refresh is a lie)? Determine
this and state it. If absolute, persist the original login time instead of
relying on mtime. If you can't determine it, drop Bound B and rely on cookie
expiry plus the live probe — the probe is already the authority, and most of
authState.ts otherwise exists to serve a bound that never triggers.

## 3. login.spec.ts still runs the setup first

It lives in the chromium project, which now has dependencies: ['setup']. So
verification step 4 doesn't just do a fresh login — it does a setup login and
then a second fresh login, and on a cold cache that's potentially two device
approvals for one test. test.use({ storageState: undefined }) isolates the
session but does nothing about the dependency edge.

Preferred fix: give it its own project with no dependencies and no storageState:

  { name: 'auth-flow', testMatch: /login\.spec\.ts/, use: { ...devices['Desktop Chrome'] } }

That removes the need for the storageState: undefined trick and its defending
comment entirely. Note the trade-off: npm test (--project=chromium) would stop
running login.spec, so update the package.json scripts accordingly and say so
in the PR. If you'd rather keep the current shape, document explicitly that
running the login test also triggers a setup login.

## Confirmed correct — no change needed

The storageState: undefined claim checks out. index.js:322 reads
`if (storageState !== void 0) options.storageState = storageState`, and
test.use() overrides by key presence, so an explicit undefined resolves the
option to undefined, skips the assignment, and yields a genuinely fresh
context. Keep the defensive comment. (Only relevant if you keep the current
shape rather than the auth-flow project above.)

## Minor — fold in

- Cross-profile fallback cost: two setup projects means two independent logins,
  each able to trigger device approval. State this in the PR, since it turns a
  one-time attended cost into two.
- Traces may contain session cookies: trace: 'on-first-retry' with retries: 2
  on CI, and the workflow uploads playwright-report/ for 30 days. Not caused by
  this change, but add a line to the CI/CD section noting it.
- If you move to the `page` fixture, the manual CONTEXT_OPTIONS const should
  disappear along with the drift risk against the setup project's `use`.

Everything else in the plan is sound — the testMatch reasoning, the cookie
domain check, and the CI assessment are all good. Implement with the above
folded in.
```

<!--
Suggested format for each entry:

### N. <Short prompt name>

| Field | Detail |
|---|---|
| **Task** | <what it was for> |
| **Mode** | <plan / direct> |
| **Output artifact** | <file path> |

```text
<the prompt, unaltered>
```
-->

---

## Additional

Prompts that support the project but do not belong to a specific testing discipline.

### 1. AI Prompt Documentation

| Field               | Detail                                       |
| ------------------- | -------------------------------------------- |
| **Task**            | Document the AI prompts used in this project |
| **Output artifact** | `ai-prompts/ai-prompts.md`                   |

```text
Create a "ai-prompts.md" file with the ai prompts used within these project

1. File should be added to the ai-prompts folder
2. Use proper markdown format for github.com
3. Fix Grammar but don't alter the prompts wording
4. Classify it by sections:
   1. Manual
   2. Automation
5. Create code or prompt block with copy functionality for easy copy and paste

Additional rules:

1. Show a preview before adding it
2. Add this prompt as well, it can be created in a separated section, consider
   a proper section name like misc or additional for example.
```
