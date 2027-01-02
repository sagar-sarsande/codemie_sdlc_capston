# UI contract: EPMCDMETST-84156

## API and database

None. No endpoints, error format, tables or `schema_version`, because nothing is stored.

## File ownership

| Path | Owner |
| --- | --- |
| `frontend/` | `sdlc-frontend-dev` |
| `package.json`, `README.md`, `.gitignore` | main thread |
| `db/`, `backend/` | not created |
| `tests/`, `playwright.config.ts` | not touched in this phase |

## Files

- `frontend/index.html` loads `frontend/index.js`. No framework, build step or external resource.

## Elements

| `data-testid` | Element | Notes |
| --- | --- | --- |
| `task-input` | Text input | Accessible name "Task name" |
| `add-task-button` | Button "Add Task" | Submits the same form as Enter |
| `task-list` | `ul` | Empty on load |
| `task-item` | `li`, one per task | In the order added |
| `task-name` | Text inside an item | Shows the trimmed name |
| `delete-task-button` | Button "Delete" inside an item | Accessible name "Delete <task name>" |

## Behaviour

- State: `tasks`, an in-memory array of trimmed strings, such as `["Task A", "Task B"]`.
- Add: trim the input. If the result is empty, do nothing and show no message; the input keeps its value. Otherwise append it, re-render and clear the input.
- Duplicates are kept as separate items.
- Delete: remove the item at that position, then re-render.
- Task names are written with `textContent`, never `innerHTML`.
- A page refresh empties the list.
