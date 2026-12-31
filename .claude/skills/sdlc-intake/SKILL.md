---
name: sdlc-intake
description: Reads the approved design and implementation plan from the Confluence page created by Workflow 1 (page ID given by the user), resolves the evidence folder from the Jira ticket key, validates the page, and produces the build checklist. Use at the start of the pipeline or when the user says "intake", "read the design", "read confluence".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# Intake

First load and follow `sdlc-common`.

## Steps
1. **Get the page ID** from the user's request. It must be digits only. If missing, ask.
2. **Gather in parallel** (one message):
   - Subagent `sdlc-researcher`: scan the repo (structure, stack, tests, run commands). Read-only.
   - Main thread: read the Confluence page by ID through the `atlassian` MCP tools.
   Errors: transient retry up to 3. Permission (401/403) stops and names the access to
   check. Not found (404) is an "Other" error: stop and ask for the correct ID.
3. **Resolve EVIDENCE_ID** using the order in `sdlc-common` section 5:
   page line `Jira key:` -> key in the user's request -> key in the branch name ->
   `NO-JIRA-<slug>`.
   - Validate a key with `^[A-Z][A-Z0-9]+-[0-9]+$`. Reject anything else.
   - If two different keys appear, STOP and ask which one to use.
   - If the folder `docs/sdlc/<EVIDENCE_ID>/` already exists with approved phases, do not
     overwrite: ask whether to resume or start a new run.
4. **Validate the page.** These headings must exist: Requirement and decisions, Architecture,
   High Level Design, Low Level Design, Implementation tasks, Test plan, Definition of done,
   Environment variable names. If any is missing, STOP and list the missing headings only.
5. **Scope check.** More than 2 user stories: STOP and ask which 1-2 to keep.
6. **Create the branch** `feature/<EVIDENCE_ID>-<slug>` (never on main), then create
   `docs/sdlc/<EVIDENCE_ID>/` with `evidence/` and write:
   - `state.json`, `error-report.md` and `security-scan-report.md` (`sdlc-common` section 2).
   - `build-checklist.md`: stories with acceptance criteria, final technology decisions,
     ordered implementation tasks (database, backend, frontend, tests, with file
     ownership), the Test plan section, the run command, env var names, open questions.
     Record the design page by title and page ID only.
7. Run `bash scripts/sdlc/pii_scan.sh docs/`. Record the result in
   `docs/sdlc/<EVIDENCE_ID>/security-scan-report.md`. Commit
   `docs(intake): <KEY> add build checklist`.

## Gate
Show: the evidence folder path, the key and where it came from, story count, technology
decisions, and open questions. For `NO-JIRA-...`, ask the human to confirm the folder name.