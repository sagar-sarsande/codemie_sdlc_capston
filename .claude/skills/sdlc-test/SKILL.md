---
name: sdlc-test
description: QA phase - generates Gherkin test cases from the approved acceptance criteria and the design page's test plan, generates automated tests in parallel, runs unit and end-to-end tests against the app started from source, and stores the report in the repo. Runs after development and before code review. Use when the user says "test", "generate test cases", "run Playwright", "run tests".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task 
---

# Testing (QA)

First load and follow `sdlc-common`. Requires an approved dev phase.

## Inputs
- `docs/sdlc/build-checklist.md`: stories with acceptance criteria, technology decisions
  (including the unit and e2e test tools), the run command, the Test plan section copied
  from the design page, and env var names.
- The committed code from `sdlc-dev`.

If `build-checklist.md` has no Test plan or no run command, STOP and list what is missing.
Do not guess the tools or the run command.

## Steps

### 1. Gherkin test cases
Create `tests/features/<story-slug>.feature`, one file per story (at most 2).
- Cover every acceptance criterion with at least one scenario.
- Use the scenario titles from the design page's Test plan as the scenario names, so the
  tests trace back to the design.
- Add one negative case per criterion where it makes sense (empty input, invalid data,
  missing storage).
- Tag one or two of the most important scenarios with `@smoke`.
- Test data is synthetic and generated at runtime. Emails, if needed, use the reserved
  domain `@example.test`. No real names, phones, or addresses.
- You may ask a registered test-case assistant (`@...`) for suggestions. Never send
  secrets or personal data to it.

**Mini gate A:** show the feature files. Wait for approval before automating.

### 2. Automation in parallel
Launch one `sdlc-tester` subagent per feature file, in ONE message.
- Each writes end-to-end specs in `tests/e2e/<story-slug>.spec.*` using the e2e tool from
  the checklist (Playwright by default). One test per scenario, named after the scenario.
- Use `data-testid` selectors.
- `baseURL` comes from an environment variable.
- Traces only on failure. Screenshots only on failure, with synthetic data.
- Unit tests that `sdlc-dev` already wrote are kept. Add missing ones only if an
  acceptance criterion has no coverage.

### 3. Start the app from source
Ask for approval first: starting services always needs it.
1. Check the required env vars **by name only** (`[ -n "${VAR:-}" ]`). Never print values and
   never read `.env`. If one is missing, tell the user to set it locally and restart via
   `scripts/sdlc/start.sh`. Do not ask them to paste a value.
2. Check that the port is free. If it is occupied, stop and ask. Do not kill processes you
   did not start.
3. Start the app with the run command from `build-checklist.md`, in the background.
4. Wait for the health check. "Connection refused" in the first 30 seconds is a
   Transient error: retry up to 3 times with backoff (2s, 4s, 8s).

### 4. Execute
1. Run the unit tests, then the end-to-end tests.
2. Produce:
   - `test-results/` and `playwright-report/` (raw output, git-ignored)
   - `docs/sdlc/test-report.md`: totals, per-scenario pass/fail, failure summaries,
     requirement-to-test mapping (acceptance criterion -> scenario -> test), environment.
3. Stop the app you started.

### 5. Failure handling
| Class | Examples | Action |
|---|---|---|
| Transient (infrastructure only) | browser or driver launch timeout, connection refused while the app starts, dependency download timeout | Retry that step up to **3** times |
| Permission | cannot bind the port, browser sandbox denied, EACCES | Stop and ask the human. No retry. |
| Other | assertion failures, selector mismatches, compile errors | **Never retried.** Classify as product bug or test bug and report at the gate. |

- A failing test is never "fixed" by re-running it.
- Never use `|| true` to hide a failure.
- If the failure is a product bug, ask at the gate whether to fix it. With approval, apply
  the fix using `sdlc-dev` rules, commit as `fix(<scope>): ...`, and re-run the affected
  tests **once**.

### 6. Safety and commit
1. Run `bash scripts/sdlc/pii_scan.sh tests/ docs/ test-results/ playwright-report/`.
   Screenshots and traces can reveal data, so the scan covers them. FAIL blocks the commit.
   after the scan, save the output to docs/sdlc/<EVIDENCE_ID>/evidence/pii-scan-<phase>.txt
2. Confirm `test-results/`, `playwright-report/` and `.env` are git-ignored and not staged.
3. Stage specific paths only and commit:
   - `test(e2e): <KEY> add gherkin features and automated tests. Add that raw/ content is never staged.`
   - `docs(test): add test report`
4. Do not push. The push happens in `sdlc-pr`.
5. The report refers to the design page by **title and page ID only**. It contains no
   Confluence URL, space key, email, or personal name.

## Optional publishing (only if the human asks at the gate)
- Jira: if the requirement came from a Jira issue, add a comment with the pass/fail counts
  through the `atlassian` MCP tools. Check first for an existing comment from this run.
- Confluence: add or update a test-report page under the design page, using its page ID.
  Search for an existing page with the same title first.
- Scan the text before posting. Retry only Transient errors, up to 3 times. On a Permission
  error (401/403), stop and ask.

## Gate
=== HITL GATE: test ===
Produced : feature files, test files, docs/sdlc/test-report.md
Checks : PII scan <PASS|FAIL> | unit <n passed / n failed> | e2e <n passed / n failed>
Coverage : <n of n acceptance criteria have a passing scenario>
Defects : <product bugs / test bugs found>
Risks : <known issues, flaky areas, assumptions>
Decision : Approve / Request changes / Abort ?
Also state whether the human wants the optional Jira or Confluence publishing.