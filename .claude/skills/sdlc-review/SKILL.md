---
name: sdlc-review
description: Review phase - runs parallel security, quality and tests-maintainability reviews on the feature branch diff, consolidates the findings, and applies human-approved fixes. Runs after testing and before the draft PR. Use when the user says "review code", "code review".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# Code Review

First load and follow `sdlc-common`. Requires an approved `test` phase in
`docs/sdlc/<EVIDENCE_ID>/state.json`.

## Steps

### 1. Diff
Compare the feature branch with the default branch. No PR exists yet, so do not push and
do not create a PR. Run `git diff <default>...<feature> --stat` to see the scope.

### 2. Parallel review
Launch three `sdlc-reviewer` subagents in ONE message, one per lens:
- `security`: injection, authorization, input validation, secrets, personal data in code,
  fixtures, and logs, `.env` handling, dependency risk.
- `quality`: each acceptance criterion and the design page's Low Level Design, error
  handling, structure, naming, dead code.
- `tests-maintainability`: coverage of every acceptance criterion, edge cases, README accuracy.

Give each reviewer: its lens, the base and feature branch names, the acceptance criteria
from `build-checklist.md`, and the EVIDENCE_ID path. Each returns findings in the format
`file:line | severity | lens | comment | suggested fix`.

Errors: a Transient error in a reviewer gets one retry of that reviewer. A Permission error
stops the review and goes to the human.

### 3. Consolidate
Write `docs/sdlc/<EVIDENCE_ID>/evidence/review-findings.md`:
- Deduplicate findings. Sort by severity: blocker, major, minor.
- Cite locations only. Never quote personal data or a secret. If a finding is a leaked value,
  record the file and line and the category only.
- Include the acceptance criteria check from the quality and tests reviewers.

Run the PII scan on this file, save the output to
`evidence/pii-scan-review.txt`, and commit nothing yet.

### 4. Gate 1 (findings)
Show the findings summary. The human approves, edits, or drops items. Only approved items
are fixed.

### 5. Fixes
1. Apply the approved blockers and majors using the `sdlc-dev` rules. Keep each change small.
2. Commit each fix as `fix(review): <KEY> <subject>`. Omit `<KEY>` for `NO-JIRA-...`.
3. Run the unit tests and the end-to-end tests once, to confirm nothing broke.
   - A failing assertion is not retried. Show it at the gate.
   - A Transient infrastructure error (browser launch, port refused) may be retried up to 3 times.
4. Run the PII scan again and save the output to `evidence/pii-scan-review.txt`.
5. Do not push. Pushing happens in `sdlc-pr`.

## Gate 2 (after fixes)
```
=== HITL GATE: review ===
Findings : blocker <n> | major <n> | minor <n>
Applied  : <list of fixes with commit IDs>
Dropped  : <list, with the reason from the human>
Tests    : unit <n/n> | e2e <n/n> after fixes
PII scan : PASS | FAIL
Open     : <items not fixed>
Decision : Approve / Request changes / Abort ?
```