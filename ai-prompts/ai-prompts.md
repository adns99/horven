# AI Prompts

A record of the AI prompts used in this project, kept for reuse, review, and consistency across future QA work.

| Field | Detail |
|---|---|
| **Purpose** | Document the prompts used to generate QA artifacts in this repository |
| **Sections** | Manual · Automation · Additional |
| **Last updated** | 2026-08-08 |

> **Tip:** Each prompt is stored in a fenced code block. Hover over a block on GitHub and use the copy button in the top-right corner to copy the full prompt.

---

## Manual

Prompts used to produce manual and exploratory testing documentation.

### 1. Test Case Creation — Prompt Builder

| Field | Detail |
|---|---|
| **Task** | Create a simple README |
| **Mode** | Selected as a plan |
| **Purpose** | A first-pass prompt whose job is to generate a refined, reusable prompt |
| **Output artifact** | `manualTestCases/manual-qa-exploratory-testing.md` |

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

| Field | Detail |
|---|---|
| **Task** | Add Chromium on Linux support to the test run configuration |
| **Output artifact** | `playwright.config.ts` |

```text
Test Linux behaviour

* Add support to run vs a Chromium in Linux
* The level of Linux should be at chromium-linux project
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

| Field | Detail |
|---|---|
| **Task** | Document the AI prompts used in this project |
| **Output artifact** | `ai-prompts/ai-prompts.md` |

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
