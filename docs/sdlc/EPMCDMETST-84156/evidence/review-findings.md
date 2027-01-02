# Review findings: EPMCDMETST-84156

Date: 2026-12-31. Diff: `feature/codemi_todo_app...HEAD` (identical to `main`), 48 files.
Lenses: security (S), quality (Q), tests-maintainability (T).

Blocker 0 | Major 6 | Minor 16. No major is in the application code.

## Major

| id | location | finding | suggested fix |
| --- | --- | --- | --- |
| M1 (S) | scripts/sdlc/pii_scan.sh:12-13 | With a single file argument grep omits the filename, so the "file:line only" output prints line content | Add `-H`; refuse `.env*` paths except `.env.example` |
| M2 (S) | scripts/sdlc/pii_scan.sh:27-31 | Without gitleaks no secret check runs, but the result is still PASS | Fail when gitleaks is missing |
| M3 (S) | scripts/sdlc/pii_scan.sh:28 | gitleaks checks commit history only, so uncommitted secrets pass the pre-commit gate | Also scan the given paths |
| M4 (S) | .claude/settings.json:3-8 | `.env` protection is narrow: Bash rules only, `.codemie/`, key files and other `.env.*` names not denied | Extend Read/Edit/Write denies and add PowerShell rules |
| M5 (S) | .claude/skills/sdlc-pr/SKILL.md:51 | Says force push and push to main are denied; settings.json has no such rule. `gh pr ready` and `gh pr review` also not denied | Add the deny rules |
| M6 (T, Q) | README.md:22-29, playwright.config.ts | The test instructions do not say the app must be running; following them gives connection refused | Add `webServer` with `reuseExistingServer`, or document `npm start` |

## Minor

| id | location | finding | suggested fix |
| --- | --- | --- | --- |
| N1 (S) | .claude/skills/*/SKILL.md:4 | Skills list unrestricted `Bash` in `allowed-tools`, which may pre-approve commands (not verified) | Remove or scope it |
| N2 (S) | scripts/sdlc/pii_scan.sh:12 | A missing path, or an excluded folder named without a slash, reports PASS | Check paths; do not exclude explicit paths |
| N3 (S) | scripts/sdlc/pii_scan.sh:8,13 | The allow list drops the whole line, hiding other values on it | Strip allowed tokens only |
| N4 (S) | .env.example:3 | The unquoted angle-bracket placeholder is a shell syntax error, so a copied `.env` breaks start.sh | Quote or empty it; drop unused names |
| N5 (S) | scripts/sdlc/start.sh:4 | All tokens are exported to every child process | Pass them only where needed |
| N6 (S) | package.json:6, README.md:17 | http-server listens on all interfaces | Add `-a 127.0.0.1` |
| N7 (S) | package.json:10-11, .mcp.json:6 | Unpinned ranges and transitive dependencies | Use `npm ci`; constrain `uvx` |
| N8 (S) | .claude/skills/sdlc-common/SKILL.md:10-12 | Personal data policy is non-blocking here but mandatory in agent files | Align the policy |
| N9 (Q) | frontend/index.js:25-26 | Keyboard focus is lost after delete (listed as a known limit) | Move focus to the next button or the input |
| N10 (Q) | frontend/index.html:17 | Add and delete are not announced to screen readers | Add a live region (design does not ask) |
| N11 (T) | tests/e2e/delete-task.spec.ts:26 | No test deletes twice in a row, so stale positions would pass | Add the scenario |
| N12 (T) | tests/e2e/add-task.spec.ts:96 | "No message" checks miss a native validation bubble | Assert the input has no `required` |
| N13 (T) | tests/e2e/add-task.spec.ts:41 | Input clearing is not checked after Enter | Add the assertion and Gherkin step |
| N14 (T) | tests/e2e/delete-task.spec.ts:14 | Accessible name of Delete is not tested | Assert it on one button |
| N15 (T, Q) | README.md:24 | Says tests will be added later; they exist | Update the text |
| N16 (T) | README.md:60 | Project layout omits `tests/` and the config files | Add them |

## Human decision and outcome

- Approved for fixing: M1-M6, N4, N6, N11-N16. All applied.
- Left open (not in the approved set): N1, N2, N3, N5, N7, N8, N9, N10.
- After the fixes: 15 of 15 end-to-end tests passed.
- M4 and M5 rules are pattern matches, not a guarantee. Branch protection on the server is still advisable.

## Acceptance criteria check

| Criterion | Code (quality) | Test (tests-maintainability) |
| --- | --- | --- |
| AC1.1 | Met | Covered |
| AC1.2 | Met | Covered |
| AC1.3 | Met | Covered, button path only (N13) |
| AC1.4 | Met | Covered (N12) |
| AC1.5 | Met | Covered |
| AC1.6 | Met | Covered |
| AC2.1 | Met | Covered (N11) |
