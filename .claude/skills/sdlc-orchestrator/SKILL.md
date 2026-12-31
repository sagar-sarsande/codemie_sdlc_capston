---
name: sdlc-orchestrator
description: Runs the AI-driven SDLC pipeline (intake from the Confluence design page, dev, test, review, draft PR) one phase at a time with a human approval gate after each. Use when the user says "run the SDLC pipeline", "start pipeline", "resume pipeline", or "next phase".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# SDLC Orchestrator

First load and follow `sdlc-common`.

## Phase order
1. `sdlc-intake` 2. `sdlc-dev` 3. `sdlc-test` 4. `sdlc-review` 5. `sdlc-pr`

Optional, only if the user asks after the draft PR: `sdlc-build`, `sdlc-deploy`, `sdlc-docs`.

## Step 0 - Preflight (report as a checklist)
- [ ] The user gave the Confluence design page ID (digits only). If not, ask for it.
- [ ] The `atlassian` MCP server responds (read only the page title).
- [ ] `scripts/sdlc/pii_scan.sh` exists and is executable.
- [ ] `.gitignore` covers `.env`, `.env.*` and keeps `!.env.example`.
- [ ] Git identity is the bot identity from `sdlc-common`.
- [ ] `.claude/settings.json` denies reading `.env` and denies `gh pr merge`.
- [ ] Current branch is not main/default.
- [ ] Create `state.json`, `run-log.md`, `error-report.md` and `security-scan-report.md` in
  `docs/sdlc/<EVIDENCE_ID>/` if missing (formats: `sdlc-common` section 2).
Show the checklist and ask: "Preflight OK. Start with intake?" (gate).

## Run phases
For each phase: set its status `in_progress`, run the phase skill fully, set `in_review`,
show its gate, and on approval set `approved`, log it, and continue. "Request changes" sets
`in_progress` and loops inside the phase. "Abort" sets `failed` and stops.

## Resume
Resume the first required phase that is not `approved`. Never re-run an approved phase unless
asked. To only report status, use the `sdlc-status` subagent.

## Finish
After the draft PR gate is approved, make sure `docs/sdlc/<EVIDENCE_ID>/evidence/run-summary.md` exists (phases,
test totals, draft PR number, design page ID, open risks). Run the PII scan. Remind the human that the
PR is a draft and that merging is their decision.

## Rules
- One phase at a time. No skipping, no auto-advance.
- A Permission error in any phase pauses the pipeline and goes to the human.