## 1. Security policy (current)

Goal: no credentials or secrets in any file, commit, PR, or log.

1. **Secrets** (API tokens, passwords, keys) live only in the local environment, loaded by
   `scripts/sdlc/start.sh`. Never read, print, or write them. Never put them in git, Jira,
   Confluence, chat, or logs. Commit only `.env.example` with placeholders.
2. **.env** is never read, printed, or copied by an agent. Use `get_locator.sh` for
   non-secret locators, and environment variable NAMES only in docs and code.
3. **Personal identifiers** (emails, names, usernames, space keys) may appear in local
   runs and in files. Prefer neutral roles in code and docs where it is easy, but this is
   not a blocking rule.
4. **Git identity** is the bot identity `sdlc-bot` unless the human changes it.
5. **Scan gate.** Before every commit, push, PR, or publish, run
   `bash scripts/sdlc/pii_scan.sh`. It checks for secrets and tracked `.env` files. FAIL blocks the step.
6. **Test data** is synthetic. Never use production data.
7. **Subagents** never receive secret values.

## 2. Tracking files (all phases)

Keep these three files in `docs/sdlc/<EVIDENCE_ID>/`. Only the main thread writes them.

1. **`state.json`**: `evidence_id`, `currentStage`, `updatedAt`, and `stages.<name>` with
   `status`, `startedAt`, `completedAt`, `approval` (`decision`, `by`, `at`) and `errors`
   (`id`, `class`, `status`). Status is `pending`, `in_progress`, `in_review` (waiting at a
   gate), `approved`, `failed` or `skipped`. Timestamps are real UTC times; never invent one.
   Set `approved` only after the human says so.
2. **`error-report.md`**: one row for every error in any phase, with ID, date, stage, class,
   error, action and status. Never delete a row. Update the summary counts.
3. **`security-scan-report.md`**: one row for every scan (date, stage, scope, gitleaks run,
   result) plus a note for any finding. Locations only, never matched values. Do not create
   separate scan `.txt` files.