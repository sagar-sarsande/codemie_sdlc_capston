---
name: sdlc-docs
description: Documentation phase - updates the README and generates/updates FRD, architecture, design and test documentation in parallel, then publishes to Confluence after approval and links them in Jira. Use at the end of the pipeline or when the user says "update docs", "publish documentation", "Confluence".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# Documentation (Tech Writer)

First load and follow `sdlc-common`.

## Steps
1. **Collect sources:** `handoff.md`, `build-checklist.md`, `api-contract.md`,
   `review-findings.md`, `test-report.md`, `deployment.md`, and the real code.
   Documentation must describe what was built, not what was planned.
2. **Parallel writing:** launch `sdlc-doc-writer` subagents in ONE message:
   - README (in repo): overview, prerequisites, setup, env var names, run, test, structure.
   - FRD: functional requirements per story and acceptance criteria.
   - Architecture and design: components, data model, API summary, deployment, decisions.
   Each writes a Markdown file under `docs/` (`docs/frd.md`, `docs/architecture.md`,
   `docs/design.md`). Use Mermaid for diagrams. Roles instead of names. No PII, no secrets.
3. **PII scan:** `bash scripts/sdlc/pii_scan.sh docs/ README.md`. Must PASS.
   - after the scan, save the output to docs/sdlc/<EVIDENCE_ID>/evidence/pii-scan-<phase>.txt
4. **Gate A (before publishing):** show the files and the intended Confluence page titles
   and space. Wait for approval.
5. **Publish** via the registered Confluence assistant: update existing pages from Workflow 1
   (find by URL in handoff.md) or create new ones. Check for existing pages first
   (idempotency). Then add the page links as a comment in the Jira stories.
   - Transient: retry up to 3. Permission (403, no space rights): stop, ask the human.
4. Commit docs: `docs: update readme, frd, architecture and design`.

## Final gate (sign-off)
Show: repo docs, Confluence links, Jira links, scan results. After approval, the
orchestrator writes `docs/sdlc/<EVIDENCE_ID>/evidence/summary.md`.