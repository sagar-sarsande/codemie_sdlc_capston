---
name: sdlc-pr
description: Final phase - pushes the feature branch and opens a DRAFT pull request after review approval. Never merges, never marks the PR ready, never approves. Use after review approval or when the user says "raise PR", "draft PR", "open pull request".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Draft Pull Request

First load and follow `sdlc-common`. Requires approved `dev`, `test` and `review` phases in
`docs/sdlc/<EVIDENCE_ID>/state.json`.

## Preconditions (STOP if any fails)
1. The working tree is clean. Nothing from this run is left unstaged.
2. The current branch is `feature/<EVIDENCE_ID>-<slug>`, not main or the default branch.
3. `bash scripts/sdlc/pii_scan.sh` PASSES. Record the result in `security-scan-report.md`.
4. No file in the branch matches `.env*` except `.env.example`.
5. The evidence files exist: `test-report.md` and `review-findings.md`.

## Steps

### 1. Prepare the PR text
Write `docs/sdlc/<EVIDENCE_ID>/evidence/pr-body.md`:
- **Title:** `feat(<scope>): <KEY> <short summary>`. Omit `<KEY>` for `NO-JIRA-...`.
- **Body:**
  - Summary of the change.
  - Stories and their acceptance criteria, with the status of each.
  - How to run and how to test (run command and test command from `build-checklist.md`).
  - Test totals (unit and e2e) from `test-report.md`.
  - Review findings summary, with counts by severity and the open items.
  - The design page by **title and page ID only**.
  - Evidence folder path: `docs/sdlc/<EVIDENCE_ID>/`.
- **Never include:** a Confluence URL, the space key, emails, personal names, account IDs,
  tokens, or `.env` values.

Run the PII scan on the file and record the result in `security-scan-report.md`.

### 2. Gate A (before the push)
```
=== HITL GATE: pr-prepare ===
Branch   : feature/<EVIDENCE_ID>-<slug> -> <default branch>
Commits  : <list>
Title    : <PR title>
Body     : docs/sdlc/<EVIDENCE_ID>/evidence/pr-body.md (show the summary)
PII scan : PASS | FAIL
Decision : Approve push and draft PR / Request changes / Abort ?
```
Wait for approval.

### 3. Push
Run `git push -u origin feature/<EVIDENCE_ID>-<slug>`. The deny rules block the common forms
of force push and push to main, but they are pattern matches, not a guarantee. The push asks
for approval. Never push to main, and never force-push.

### 4. Create the DRAFT PR
1. Check first whether a PR for this branch already exists (`gh pr list --head <branch>`).
   If it exists, reuse it and do not create a duplicate.
2. Create it as a draft:
   `gh pr create --draft --base <default> --head <branch> --title "<title>" --body-file docs/sdlc/<EVIDENCE_ID>/evidence/pr-body.md`
3. Verify the state: `gh pr view <number> --json isDraft,state,url`. If `isDraft` is not true,
   STOP and tell the human to convert it in GitHub. Do not run `gh pr ready`.
4. If `gh` is not installed or fails, use the registered git assistant to create a draft PR.
   Check `isDraft` the same way.

### 5. Record the result
Write `docs/sdlc/<EVIDENCE_ID>/evidence/run-summary.md` with: the PR URL, the draft state,
the phases and their approvals, test totals, review totals, and open risks. Run the PII
scan. Commit it as `docs(evidence): <KEY> add run summary` and push once more, with approval.

### 6. Optional PR comments
Only if the human approves. Post the approved review findings as PR comments through the
registered code-review assistant. Scan each comment before posting.

## Error handling
| Class | Examples | Action |
|---|---|---|
| Transient | network error, HTTP 5xx, rate limit | Retry up to 3 times. Check first whether the branch or PR already exists. |
| Permission | 401/403, protected branch, no write access | Stop and tell the human. No retry. |
| Other | merge conflict, validation error, PR already merged | No retry. Show the error and ask. |

## Never do this
- Merge the PR, mark it ready for review, approve it, or enable auto-merge.
- Push to main, or force-push.
- Put the Confluence URL, space key, or personal data in the PR, a commit, or a comment.

## Final message to the human
```
PR is a DRAFT and not merged: <PR URL>
Review and merge are yours. Evidence: docs/sdlc/<EVIDENCE_ID>/
```