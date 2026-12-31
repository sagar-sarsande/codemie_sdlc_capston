---
name: sdlc-dev
description: Dev phase - writes the code from the approved build checklist. Contract first, then parallel subagents for database, backend and frontend, each owning its own folder. Saves the evidence and commits to the feature branch. Use after intake approval or when the user says "develop", "implement", "write code".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# Development (Dev)

First load and follow `sdlc-common`.

## Preconditions (STOP if any fails)
1. `docs/sdlc/<EVIDENCE_ID>/state.json` exists and the `intake` phase is `approved`.
   Read EVIDENCE_ID from there. Never build it from free text.
2. `docs/sdlc/<EVIDENCE_ID>/build-checklist.md` exists and has the run command and env var names.
3. The current branch is `feature/<EVIDENCE_ID>-<slug>`, not main or the default branch.
4. The working tree is clean, or it contains only files from this run.
5. `bash scripts/sdlc/pii_scan.sh` PASSES on `docs/sdlc/<EVIDENCE_ID>/`.

## Steps

### 1. Contract first (main thread)
Write `docs/sdlc/<EVIDENCE_ID>/api-contract.md` with:
- API endpoints, request and response shapes, and the error format.
- Database tables and columns, including a `schema_version` for the stored data.
- File ownership, one owner per folder:
  - `db/` -> `sdlc-db-dev`
  - `backend/` -> `sdlc-backend-dev`
  - `frontend/` -> `sdlc-frontend-dev`
  - `tests/` -> not touched in this phase
- `data-testid` names the frontend must add for the test phase.

Use synthetic examples only: roles and values such as `Task A`. No personal data.

**Mini gate A:** show the contract and the ownership map. Wait for approval.

### 2. Greenfield or existing app
- Empty repo: scaffold from scratch. Add the project layout, a `.gitignore` that includes
  `.env`, `.env.*`, `!.env.example`, `test-results/`, `playwright-report/` and
  `docs/sdlc/*/evidence/raw/`, a `.env.example` with placeholders only, a README skeleton,
  and the dependency file.
- Existing app: change only what the approved stories need. Keep the current style and stack.

### 3. Parallel implementation
Launch the subagents that have work in ONE message, so they run in parallel:
- `sdlc-db-dev`: schema and seed scripts under `db/`. Lightweight open-source DB (SQLite by
  default). Seed data is synthetic. The DB path comes from an env var name.
- `sdlc-backend-dev`: API, validation, and config from environment variables under `backend/`.
- `sdlc-frontend-dev`: UI under `frontend/`, using the contract and the `data-testid` names.

Give each subagent: the contract section it owns, its folder, the acceptance criteria it
serves, the EVIDENCE_ID path, and this rule: no personal data, no `.env`, no secrets, and
no Confluence URL or space key in any file.

Results come back as: files changed, commands run, test results, and errors labeled
Transient, Permission, or Other.

### 4. Integrate (main thread)
1. Merge the results. Resolve mismatches with the contract. Do not change a subagent's
   files yourself unless the fix is small and you say so at the gate.
2. Run the linters and unit tests. Fix only errors that come from this phase.
   - Transient (dependency download timeout): retry up to 3 times.
   - Permission (EACCES, registry 401/403): stop and ask the human.
   - Other (compile or test error): no retry. Show it at the gate.
3. Write the real `README.md`: setup, environment variable names (names only), run command,
   test command, project layout, and known limits.

### 5. Safety and commit
1. Run `bash scripts/sdlc/pii_scan.sh`. Save the output to
   `docs/sdlc/<EVIDENCE_ID>/evidence/pii-scan-dev.txt` with the date and PASS or FAIL.
   FAIL blocks the commit.
2. Confirm `.env` and `docs/sdlc/*/evidence/raw/` are not staged.
3. Stage specific paths only and make small commits, for example:
   - `feat(api): <KEY> add task endpoints`
   - `feat(ui): <KEY> add task list`
   - `feat(db): <KEY> add task schema`
   Omit `<KEY>` when EVIDENCE_ID is `NO-JIRA-...`.
4. Do not push. Pushing happens in `sdlc-pr`.

## Gate (code review by the human)
```
=== HITL GATE: dev ===
Branch   : feature/<EVIDENCE_ID>-<slug>
Commits  : <list>
Diff     : <git diff --stat summary>
How to run: <run command, env var names only>
Tests    : unit <n passed / n failed>
PII scan : PASS | FAIL (evidence/pii-scan-dev.txt)
Risks    : <known gaps, assumptions>
Decision : Approve / Request changes / Abort ?
```
Do not push until the human approves.