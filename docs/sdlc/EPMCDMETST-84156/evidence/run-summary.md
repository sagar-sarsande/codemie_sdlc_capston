# Run summary: EPMCDMETST-84156

## Draft pull request

- URL: https://github.com/sagar-sarsande/codemie_sdlc_capston/pull/1
- State: open, draft, not merged
- Branch: `feature/EPMCDMETST-84156-todo-app` into `feature/codemi_todo_app`
- Design page ID: 3055288764

## Phases

| Phase | Result |
| --- | --- |
| Intake | Approved |
| Dev | Approved |
| Test | Approved |
| Review | Approved |
| Draft PR | Push and draft PR approved |

## Test totals

- End-to-end: 15 passed, 0 failed, 0 skipped (Chromium only)
- Unit: none

## Review totals

| Severity | Found | Fixed | Open |
| --- | --- | --- | --- |
| Blocker | 0 | 0 | 0 |
| Major | 6 | 6 | 0 |
| Minor | 16 | 8 | 8 |

## Open risks

- 8 minor review findings are open (`review-findings.md`).
- Manual UI review of add, delete and input clearing is not done.
- Deny rules are pattern matches; server-side branch protection is advisable.
- The Confluence test report page (ID 3055288986) shows 14 tests, not 15.
- The scan script fails when run with no arguments on a machine with a local `.env`, because its
  pattern checks also read git-ignored files. The PR scan passed on the files Git would commit
  and on the commit history.
