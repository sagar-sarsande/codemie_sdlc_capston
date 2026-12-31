# codemie_sdlc_capston

A todo application built through an AI-driven SDLC pipeline using Claude Code and CodeMie.

You can add and delete tasks. It is a static HTML and JavaScript page with no backend or database.

## Prerequisites

- Git, including Git Bash on Windows
- Node.js
- For the pipeline only: Claude Code, the CodeMie CLI and `uv` (runs the Atlassian MCP server)

## Run the app

```bash
npm install
npx http-server -p 8080 frontend/
```

Open port 8080 on localhost in a browser.

## Test

The end-to-end tests are Playwright tests. They are added under `tests/` in the test phase.

```bash
npx playwright install chromium
npx playwright test
```

## Configuration

The app needs no environment variables.

| Name | Used by |
|---|---|
| `BASE_URL` | Tests, optional. Defaults to the local app on port 8080. |
| `JIRA_URL`, `JIRA_USERNAME`, `JIRA_API_TOKEN`, `JIRA_PROJECT_KEY` | Pipeline |
| `CONFLUENCE_URL`, `CONFLUENCE_USERNAME`, `CONFLUENCE_API_TOKEN`, `CONFLUENCE_SPACE_KEY` | Pipeline |

Never commit `.env` files or secrets.

## Pipeline

Start a session with `bash scripts/sdlc/start.sh`, then ask to `run the SDLC pipeline` with a
Confluence design page ID. Each phase stops for human approval before the next one starts.

| Phase | Skill | Output |
|---|---|---|
| Intake | `sdlc-intake` | Build checklist |
| Development | `sdlc-dev` | UI or API contract and application code |
| Test | `sdlc-test` | Gherkin cases, Playwright tests and report |
| Review | `sdlc-review` | Review findings and approved fixes |
| Pull request | `sdlc-pr` | Draft pull request |

Optional phases: `sdlc-build`, `sdlc-deploy` and `sdlc-docs`.

## Project layout

```
.claude/        Pipeline skills, subagents and permission settings
docs/sdlc/      Pipeline state, checklist, contract and evidence
frontend/       The application: index.html and index.js
scripts/sdlc/   PII scan and session start scripts
```

## Known limits

- Tasks are held in memory and are lost on page refresh.
- Tasks cannot be edited, reordered or marked as done.
- The page is unstyled.
- After a delete, keyboard focus is not moved to another element.

## Contributing

- Work on a `feature/<story-key>-<slug>` branch, never on `main`.
- Use commit messages in the form `<type>(<scope>): <subject>`.
- Run the scan before every commit:
  ```bash
  bash scripts/sdlc/pii_scan.sh $(git ls-files -co --exclude-standard)
  ```
- Do not put personal data in code, tests, documents or commit messages.
