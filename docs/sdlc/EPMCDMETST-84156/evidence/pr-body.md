## Summary

Adds a client-side TODO app (static HTML and JavaScript) where you can add and delete tasks. Tasks are kept in memory and cleared on page refresh. The branch also adds Playwright end-to-end tests, the SDLC pipeline setup files and the evidence for this run.

## Stories and acceptance criteria

| Criterion | Description | Status |
| --- | --- | --- |
| AC1.1 | "Add Task" button appends the task to the bottom of the list | Met, tested |
| AC1.2 | Enter appends the task to the bottom of the list | Met, tested |
| AC1.3 | Input is cleared after a task is added | Met, tested |
| AC1.4 | Empty or whitespace-only input adds nothing | Met, tested |
| AC1.5 | Input is trimmed before it is stored | Met, tested |
| AC1.6 | Duplicate task names are allowed | Met, tested |
| AC2.1 | "Delete" removes that task immediately | Met, tested |

## How to run

```
npm ci
npx http-server -a 127.0.0.1 -p 8080 frontend/
```

Then open http://127.0.0.1:8080.

## How to test

```
npx playwright test
```

Playwright starts the app itself, or reuses one that is already running.

## Test results

- End-to-end: 15 passed, 0 failed, 0 skipped (Chromium only)
- Unit: none (Playwright only)

## Review findings

| Severity | Found | Fixed | Open |
| --- | --- | --- | --- |
| Blocker | 0 | 0 | 0 |
| Major | 6 | 6 | 0 |
| Minor | 16 | 8 | 8 |

Open minor items (details in `evidence/review-findings.md`):

- N1: skills list unrestricted `Bash` in `allowed-tools`
- N2: scan script reports PASS for a missing path
- N3: scan allow list drops the whole line
- N5: all tokens are exported to every child process
- N7: unpinned dependency ranges
- N8: personal data policy differs between skill and agent files
- N9: keyboard focus is lost after delete
- N10: add and delete are not announced to screen readers

## Before merging

- Manual UI review of add, delete and input clearing is not done.
- The deny rules are pattern matches. Branch protection on the server is still advisable.

## References

- Design page: "TODO App - Design and Implementation Plan" (page ID 3055288764)
- Evidence: `docs/sdlc/EPMCDMETST-84156/`
