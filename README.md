# codemie_sdlc_capston

A todo application built through an AI-driven SDLC pipeline using Claude Code and CodeMie.

You can add and delete tasks. It is a static HTML and JavaScript page with no backend or database.

## Data flow

The app runs entirely in the browser. Nothing is sent to a server or saved.

```mermaid
flowchart LR
    U([User]) -->|types a name, clicks Add Task or presses Enter| F[Form submit]
    F --> T{Empty after trim?}
    T -->|yes| N[Nothing happens]
    T -->|no| A[(tasks array in memory)]
    A --> R["render()"]
    R --> L[Task list on the page]
    L -->|clicks Delete| D[Remove by position]
    D --> A
```

## Prerequisites

- Git, including Git Bash on Windows
- Node.js
- For the pipeline only: Claude Code, the CodeMie CLI, `uv` (runs the Atlassian MCP server) and
  `gitleaks` on `PATH` (the scan fails without it)

## Run the app

```bash
npm install
npm start
```

Open `http://127.0.0.1:8080` in a browser. The server accepts connections from this machine only.

## Test

The Playwright tests are in `tests/e2e/`, with Gherkin scenarios in `tests/features/`.

```bash
npx playwright install chromium
npm test
```

The tests start the app themselves, or reuse one already running on port 8080. With `BASE_URL`
set, they use that address and start nothing.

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

### Pipeline data flow

```mermaid
flowchart TD
    C[Confluence design page] --> I[Intake]
    I -->|build-checklist.md| D[Development]
    D -->|api-contract.md, frontend/| T[Test]
    T -->|tests/, test-report.md| R[Review]
    R -->|review-findings.md, fixes| P[Pull request]
    P --> G[GitHub draft PR]
    I & D & T & R & P -.-> S[state.json, error-report.md, security-scan-report.md]
```

A human approval gate follows every phase.

### Agent and subagent flow

Skills (`.claude/skills/`) run in the main session, which talks to the human and commits.
Subagents (`.claude/agents/`) do one delegated job each and cannot ask questions or start other
subagents. Run `/agents` in Claude Code to list them.

```mermaid
flowchart TD
    H([Human]) <--> M[Main session: sdlc-orchestrator skill]
    M --> I[sdlc-intake] --> RS[[sdlc-researcher]]
    M --> D[sdlc-dev]
    D --> FE[[sdlc-frontend-dev]]
    D --> BE[[sdlc-backend-dev]]
    D --> DB[[sdlc-db-dev]]
    M --> T[sdlc-test] --> TS[["sdlc-tester, one per feature file"]]
    M --> R[sdlc-review] --> RV[["sdlc-reviewer x3: security, quality, tests"]]
    M --> P[sdlc-pr]
    M --> DC[sdlc-docs] --> DW[["sdlc-doc-writer, one per document"]]
    H -.->|asks for status| ST[[sdlc-status]]
```

| Subagent | Phase | Runs in parallel with | Used for `EPMCDMETST-84156` |
|---|---|---|---|
| `sdlc-researcher` | Intake | The main session reading the design page | Yes |
| `sdlc-frontend-dev` | Development | Backend and database subagents | Yes |
| `sdlc-backend-dev` | Development | Frontend and database subagents | No: the app has no backend |
| `sdlc-db-dev` | Development | Frontend and backend subagents | No: the app has no database |
| `sdlc-tester` | Test | Other testers | Yes, two |
| `sdlc-reviewer` | Review | Other reviewers | Yes, three |
| `sdlc-doc-writer` | Docs (optional) | Other doc writers | No: phase not run |
| `sdlc-status` | Any time | Read-only, on request | Added after the run |

## Status and tracking

Ask `use the sdlc-status agent` to see which stages are approved, in review or pending. Each run
keeps these files in `docs/sdlc/<EVIDENCE_ID>/`:

| File | Content |
|---|---|
| `state.json` | Status, timestamps, approval and error IDs for each stage |
| `error-report.md` | Every error, its class, the action taken and its status |
| `security-scan-report.md` | Every secret and personal-data scan |
| `run-log.md` | Dated history of the run |
| `test-report.md` | Test totals and coverage |
| `evidence/` | Intake decisions, review findings, PR text and run summary |

## Project layout

```
.claude/              Pipeline skills, subagents and permission settings
docs/sdlc/            Pipeline state, checklist, contract and evidence
frontend/             The application: index.html and index.js
scripts/sdlc/         PII scan and session start scripts
tests/                Gherkin features and Playwright specs
package.json          Start and test commands, dev dependencies
playwright.config.ts  Test configuration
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
