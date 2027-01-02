# Build checklist: EPMCDMETST-84156

- Design page: "TODO App - Design and Implementation Plan" (page ID 3055288764)
- Base branch and draft PR target: `feature/codemi_todo_app` (human decision; replaces the design page's branch spelling and `main` target)
- Run branch: `feature/EPMCDMETST-84156-todo-app`

## Stories and acceptance criteria

### Story 1: Add a task

- AC1.1 Typing a name and clicking "Add Task" appends the task to the bottom of the list.
- AC1.2 Typing a name and pressing Enter appends the task to the bottom of the list.
- AC1.3 The input is cleared after a task is added.
- AC1.4 Empty or whitespace-only input adds nothing, by button or Enter, with no message.
- AC1.5 Input is trimmed, and the trimmed value is stored (design decision 5).
- AC1.6 Duplicate task names are allowed (design decision 4).

### Story 2: Delete a task

- AC2.1 Clicking a task's "Delete" button removes that task immediately.

## Technology decisions

- Static HTML and JavaScript, client-side only. No backend, database or API.
- Tasks are held in an in-memory array and cleared on refresh.
- End-to-end tests: Playwright.
- Unit tests: none specified by the design.

## Implementation tasks

### Database and backend

None.

### Frontend (`frontend/`)

| id | file | What to build | Criteria |
| --- | --- | --- | --- |
| FE1 | frontend/index.html | Input, "Add Task" button, unstyled list | All |
| FE2 | frontend/index.js | Add by button or Enter, trim, block blank, clear input | AC1.1-AC1.6 |
| FE3 | frontend/index.js | Delete the selected task (by position, so duplicates work) and re-render | AC2.1 |

### Project files (main thread)

- `package.json` with `@playwright/test` and `http-server` as dev dependencies.
- `README.md` in UTF-8.

### Tests (`tests/`, test phase)

| id | file | What to build | Criteria |
| --- | --- | --- | --- |
| T1 | tests/features/, tests/e2e/, playwright.config.ts | One Gherkin file and one spec per story | All |

## Test plan

Tool: Playwright. Design command: `npx playwright test tests/todo.spec.ts`.

| Acceptance criterion | Gherkin scenario title |
| --- | --- |
| Add by button, append to list | Add Task appends to list via button |
| Add by Enter, append to list | Add Task appends to list via Enter key |
| Input cleared after add | Input box clears after successful add task |
| No add for empty/whitespace input | Cannot add blank or whitespace task |
| Delete removes task immediately | Clicking Delete removes correct task |

AC1.5 and AC1.6 have no scenario in the design; add one for each in the test phase.

## Definition of done

- All acceptance criteria work in the browser.
- All Playwright tests pass.
- Manual UI review of add, delete and input clearing.
- Code committed and a draft PR opened.

## Run command

`npx http-server -a 127.0.0.1 -p 8080 frontend/` (`-a` added in code review, so the app is reachable from this machine only)

## Environment variable names

- The app needs none.
- `BASE_URL`: optional, tests only, defaults to the local app on port 8080.

## Resolved questions (human decisions, 2026-12-31)

1. Test location: pipeline layout (`tests/features/`, `tests/e2e/`), run with `npx playwright test`. Replaces the design's `tests/todo.spec.ts`.
2. Setup files are checked for secrets and committed on the run branch.
3. `README.md` keeps its content and is saved as UTF-8.
4. Tests: Playwright only, no unit tests.
